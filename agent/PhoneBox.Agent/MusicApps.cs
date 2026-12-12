using System.Collections.Concurrent;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace PhoneBox.Agent;

/// <summary>
/// The Now playing widget's Car screen: starting Spotify or Apple Music from its icon with the other one paused, and
/// their playlists (macOS, through the apps' own AppleScript). Music lists its own playlists; Spotify tells no other app
/// about them, so its playlists are the links in the widget's settings, named and pictured by Spotify's public oEmbed
/// service, and their songs are read from Spotify's public embed page. The phone names an app from a fixed pair and a
/// playlist or song by id; ids are checked before they reach a script.
/// </summary>
public sealed partial class MusicApps(ConfigStore config)
{
    public sealed record Playlist(string Id, string Name, string? Image);
    public sealed record Track(string Id, string Title, string Artist);
    internal const int MaxLinks = 50, MaxTracks = 500;
    internal static readonly string[] Apps = ["Spotify", "Music"];

    private static readonly HttpClient Http = new(new HttpClientHandler { AllowAutoRedirect = false })
    { Timeout = TimeSpan.FromSeconds(5), MaxResponseContentBufferSize = 2 * 1024 * 1024 };
    private readonly ConcurrentDictionary<string, Playlist> _looked = new(); // a playlist's name and cover, until the agent restarts

    /// <summary>Runs an AppleScript: its output, or null when it failed. Replaced in tests.</summary>
    internal Func<string, string?> Script { get; init; } = RunScript;
    /// <summary>Reads an address as text, or null. Replaced in tests.</summary>
    internal Func<string, CancellationToken, Task<string?>> Fetch { get; init; } = async (url, ct) =>
    {
        using var res = await Http.GetAsync(url, ct);
        return res.IsSuccessStatusCode ? await res.Content.ReadAsStringAsync(ct) : null;
    };

    private static string? RunScript(string script)
    {
#if WINDOWS
        return null;
#else
        // starting Spotify takes several seconds
        return OperatingSystem.IsMacOS() ? Sh.RunWithTimeout(15_000, "osascript", "-e", script) : null;
#endif
    }

    /// <summary>Plays an app, one of its playlists, or a playlist from one of its songs on, after pausing the other one. False when it didn't work.</summary>
    public bool Play(string app, string? list, string? track = null)
    {
        if (!Apps.Contains(app) || !string.IsNullOrEmpty(track) && string.IsNullOrEmpty(list)) return false;
        var play = "play";
        if (!string.IsNullOrEmpty(list))
        {
            if (app == "Spotify")
            {
                if (!Links().Any(l => l.Id == list)) return false; // only a playlist from the widget's settings
                if (!string.IsNullOrEmpty(track) && !SpotifyId().IsMatch(track)) return false;
                play = string.IsNullOrEmpty(track) ? $"play track \"spotify:playlist:{list}\"" : $"play track \"spotify:track:{track}\" in context \"spotify:playlist:{list}\"";
            }
            else
            {
                if (!MusicId().IsMatch(list) || !string.IsNullOrEmpty(track) && !MusicId().IsMatch(track)) return false;
                play = $"(first playlist whose persistent ID is \"{list}\")";
                play = string.IsNullOrEmpty(track) ? "play " + play : SkipTo(play, track);
            }
        }
        var other = Apps.First(a => a != app);
        // an app that is still starting ignores "play", so it gets a moment first
        return Script($"""
            if application "{other}" is running then tell application "{other}" to pause
            if application "{app}" is not running then
              launch application "{app}"
              delay 3
            end if
            tell application "{app}"
            {play}
            end tell
            """) is not null;
    }

    /// <summary>
    /// Music leaves a playlist after a song that was started by itself ("play track 3 of playlist"). So the playlist starts
    /// with the sound at 0 and skips to the song, one confirmed step at a time (about 0.4 s each; faster skips get lost).
    /// ponytail: past song 20, or after 8 s, the song starts by itself and Music picks what follows; Music has no better way.
    /// </summary>
    private static string SkipTo(string list, string track) => $"""
        set p to {list}
        set goal to "{track}"
        set c to ""
        set mixed to shuffle enabled
        set v to sound volume
        if goal is in (persistent ID of tracks of p) and (index of first track of p whose persistent ID is goal) is less than or equal to 20 then
          try
            set sound volume to 0
            if mixed then set shuffle enabled to false
            play p
            set seen to ""
            set began to current date
            repeat while c is not goal and (current date) - began < 8
              try
                set c to persistent ID of current track
                if c is not goal and c is not seen then
                  set seen to c
                  next track
                end if
              end try
              delay 0.02
            end repeat
          end try
          if mixed then set shuffle enabled to true
        end if
        if c is not goal then play (first track of p whose persistent ID is goal)
        set sound volume to v
        """;

    /// <summary>The app's playlists, or null when they can't be read.</summary>
    public async Task<IReadOnlyList<Playlist>?> PlaylistsAsync(string app, CancellationToken ct)
    {
        if (app == "Spotify") return await Task.WhenAll(Links().Select(l => Look(l.Id, l.Name, ct)));
        if (app != "Music") return null;
        // only the user's own lists: the library, its "Music" part and folders have a special kind
        var text = await Task.Run(() => Script("""
            tell application "Music"
              set out to ""
              set ids to persistent ID of playlists
              set titles to name of playlists
              set kinds to special kind of playlists
              repeat with i from 1 to count of ids
                if item i of kinds is none then set out to out & item i of ids & tab & item i of titles & linefeed
              end repeat
              return out
            end tell
            """), ct);
        return text is null ? null : ParseMusic(text);
    }

    internal static IReadOnlyList<Playlist> ParseMusic(string text) => [.. text.Split('\n')
        .Select(line => line.Split('\t', 2))
        .Where(p => p.Length == 2 && MusicId().IsMatch(p[0]) && p[1].Trim().Length > 0)
        .Select(p => new Playlist(p[0], p[1].Trim(), null))];

    /// <summary>The songs of a playlist, or null when they can't be read.</summary>
    public async Task<IReadOnlyList<Track>?> TracksAsync(string app, string list, CancellationToken ct)
    {
        if (app == "Spotify")
        {
            if (!Links().Any(l => l.Id == list)) return null;
            // ponytail: Spotify's embed page holds only the first songs of a long playlist (50 to 100) and is no documented API;
            // all of them would need the user's own Spotify developer app
            try { return await Fetch("https://open.spotify.com/embed/playlist/" + list, ct) is { } html ? ParseEmbed(html) : null; }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
            catch (Exception ex) when (ex is HttpRequestException or JsonException or InvalidOperationException or KeyNotFoundException or OperationCanceledException) { return null; }
        }
        if (app != "Music" || !MusicId().IsMatch(list)) return null;
        // "artists" would be Music's own word, which a script can't set
        var text = await Task.Run(() => Script($"""
            tell application "Music"
              set p to first playlist whose persistent ID is "{list}"
              set n to count of tracks of p
              if n is 0 then return ""
              if n > {MaxTracks} then set n to {MaxTracks}
              set ids to persistent ID of tracks 1 thru n of p
              set titles to name of tracks 1 thru n of p
              set singers to artist of tracks 1 thru n of p
              set out to ""
              repeat with i from 1 to n
                set out to out & item i of ids & tab & item i of singers & tab & item i of titles & linefeed
              end repeat
              return out
            end tell
            """), ct);
        return text is null ? null : [.. text.Split('\n').Select(l => l.Split('\t', 3))
            .Where(p => p.Length == 3 && MusicId().IsMatch(p[0])).Select(p => new Track(p[0], p[2].Trim(), p[1].Trim()))];
    }

    internal static IReadOnlyList<Track>? ParseEmbed(string html)
    {
        var m = EmbedData().Match(html);
        if (!m.Success) return null;
        using var doc = JsonDocument.Parse(m.Groups[1].Value);
        const string song = "spotify:track:";
        return [.. doc.RootElement.GetProperty("props").GetProperty("pageProps").GetProperty("state").GetProperty("data").GetProperty("entity")
            .GetProperty("trackList").EnumerateArray()
            .Select(t => (Uri: t.GetProperty("uri").GetString() ?? "", Title: t.GetProperty("title").GetString() ?? "", Artist: t.GetProperty("subtitle").GetString() ?? ""))
            .Where(t => t.Uri.StartsWith(song, StringComparison.Ordinal) && SpotifyId().IsMatch(t.Uri[song.Length..]))
            .Take(MaxTracks).Select(t => new Track(t.Uri[song.Length..], t.Title, t.Artist.Replace('\u00a0', ' ')))];
    }

    /// <summary>The Spotify playlist links of the car screens on shown pages: "link", or "name link" for a private playlist, whose name Spotify keeps.</summary>
    internal IReadOnlyList<(string Id, string Name)> Links() => [.. config.Get().Widgets(enabledPagesOnly: true)
        .Where(w => w.Type == "media" && w.Str("style") == "car" && w.Opt("spotifyLists") is { ValueKind: JsonValueKind.Array })
        .SelectMany(w => w.Opt("spotifyLists")!.Value.EnumerateArray())
        .Where(v => v.ValueKind == JsonValueKind.String)
        .Select(v => LinkPattern().Match(v.GetString()!))
        .Where(m => m.Success)
        .Select(m => (m.Groups["id"].Value, m.Groups["name"].Value.Trim(' ', '=', ':', '-', '|')))
        .DistinctBy(l => l.Item1).Take(MaxLinks)];

    private async Task<Playlist> Look(string id, string name, CancellationToken ct)
    {
        if (!_looked.TryGetValue(id, out var found))
        {
            found = new(id, "", null);
            try
            {
                if (await Fetch("https://open.spotify.com/oembed?url=https://open.spotify.com/playlist/" + id, ct) is { } json)
                {
                    using var doc = JsonDocument.Parse(json);
                    string? Text(string key) => doc.RootElement.TryGetProperty(key, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;
                    var image = Text("thumbnail_url");
                    _looked[id] = found = new(id, Text("title") ?? "", image is not null && Cover().IsMatch(image) ? image : null);
                }
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
            catch (Exception ex) when (ex is HttpRequestException or JsonException or InvalidOperationException or OperationCanceledException) { }
        }
        return found with { Name = name.Length > 0 ? name : found.Name.Length > 0 ? found.Name : "Spotify" };
    }

    [GeneratedRegex(@"\A[0-9A-F]{16}\z")] private static partial Regex MusicId();
    [GeneratedRegex(@"\A[A-Za-z0-9]{22}\z")] private static partial Regex SpotifyId();
    [GeneratedRegex(@"<script id=""__NEXT_DATA__""[^>]*>(.*?)</script>", RegexOptions.Singleline)] private static partial Regex EmbedData();
    [GeneratedRegex(@"\A(?<name>.*?)(?:https?://open\.spotify\.com/(?:intl-[a-z]+/)?playlist/|spotify:playlist:)(?<id>[A-Za-z0-9]{22})(?![A-Za-z0-9])")] private static partial Regex LinkPattern();
    /// <summary>Only Spotify's own picture servers reach the phone, which loads the cover itself.</summary>
    [GeneratedRegex(@"\Ahttps://[a-z0-9-]+\.(?:scdn\.co|spotifycdn\.com)/[A-Za-z0-9/_.-]+\z")] private static partial Regex Cover();
}
