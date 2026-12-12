using System.Text.Json;
using Xunit;

namespace PhoneBox.Agent.Tests;

public sealed class MusicAppsTests : IDisposable
{
    private const string Id = "37i9dQZF1DXcBWIGoYBM5M", Other = "0123456789abcdefABCDEF";
    private readonly string _dir = Directory.CreateTempSubdirectory("pb-music-").FullName;
    private readonly List<string> _scripts = [];
    public void Dispose() => Directory.Delete(_dir, true);

    private MusicApps Make(string[] lists, string? oembed = null, string style = "car", bool enabled = true)
    {
        var path = Path.Combine(_dir, "config.json");
        File.WriteAllText(path, JsonSerializer.Serialize(new { pages = new object[] {
            new { id = "home", title = "Home", enabled = true, widgets = new[] { new { id = "c", type = "clock", x = 0, y = 0, w = 12, h = 6 } } }, // one page always stays shown
            new { id = "car", title = "Car", enabled, widgets = new[] { new { id = "m", type = "media", x = 0, y = 0, w = 12, h = 6, options = new { style, spotifyLists = lists } } } } } }));
        return new(new ConfigStore(path)) { Script = s => { _scripts.Add(s); return ""; }, Fetch = (_, _) => Task.FromResult(oembed) };
    }

    [Fact]
    public void Playing_one_app_pauses_the_other_first()
    {
        Assert.True(Make([]).Play("Music", null));
        var s = Assert.Single(_scripts);
        Assert.True(s.IndexOf("tell application \"Spotify\" to pause", StringComparison.Ordinal) is var pause and >= 0
            && pause < s.IndexOf("tell application \"Music\"\nplay", StringComparison.Ordinal));
    }

    [Theory]
    [InlineData("Finder", null)]
    [InlineData("Music", "\" & (do shell script \"id\") & \"")]
    [InlineData("Music", "A18779917E1F241F\n")]
    [InlineData("Spotify", Other)] // not in the widget's settings
    public void Anything_else_runs_no_script(string app, string? list)
    {
        Assert.False(Make([Id]).Play(app, list));
        Assert.Empty(_scripts);
    }

    [Fact]
    public void A_playlist_from_the_settings_plays()
    {
        Assert.True(Make([$"https://open.spotify.com/intl-tr/playlist/{Id}?si=abc"]).Play("Spotify", Id));
        Assert.Contains($"play track \"spotify:playlist:{Id}\"", _scripts[0]);
    }

    [Fact]
    public void A_song_plays_inside_its_playlist()
    {
        var apps = Make([$"spotify:playlist:{Id}"]);
        Assert.True(apps.Play("Spotify", Id, Other));
        Assert.Contains($"play track \"spotify:track:{Other}\" in context \"spotify:playlist:{Id}\"", _scripts[0]);
        Assert.True(apps.Play("Music", "A18779917E1F241F", "E41E3AF81A4B1098"));
        Assert.Contains("set p to (first playlist whose persistent ID is \"A18779917E1F241F\")\nset goal to \"E41E3AF81A4B1098\"", _scripts[1]);
        Assert.Contains("set sound volume to v", _scripts[1]); // the silent skipping ends with the sound back
        Assert.False(apps.Play("Spotify", Id, "\" & x & \""));
        Assert.False(apps.Play("Music", "A18779917E1F241F", "\" & x & \""));
        Assert.False(apps.Play("Music", null, "E41E3AF81A4B1098"));
        Assert.Equal(2, _scripts.Count);
    }

    [Fact]
    public async Task Spotify_songs_come_from_the_embed_page_and_a_changed_page_gives_none()
    {
        var page = """<script id="__NEXT_DATA__" type="application/json">{"props":{"pageProps":{"state":{"data":{"entity":{"trackList":[{"uri":"spotify:track:OTHER","title":"A","subtitle":"B"},{"uri":"spotify:episode:OTHER","title":"C","subtitle":"D"}]}}}}}}</script>""".Replace("OTHER", Other);
        Assert.Equal([new(Other, "A", "B")], (await Make([$"spotify:playlist:{Id}"], page).TracksAsync("Spotify", Id, default))!);
        Assert.Null(await Make([$"spotify:playlist:{Id}"], "<html>").TracksAsync("Spotify", Id, default));
        Assert.Null(await Make([$"spotify:playlist:{Id}"], """<script id="__NEXT_DATA__">{"props":{}}</script>""").TracksAsync("Spotify", Id, default));
        Assert.Null(await Make([], page).TracksAsync("Spotify", Id, default)); // not in the widget's settings
    }

    [Fact]
    public async Task Spotify_lists_take_their_name_and_cover_from_Spotify_unless_the_line_names_them()
    {
        var apps = Make([$"https://open.spotify.com/playlist/{Id}", $"Gym = spotify:playlist:{Other}", "not a link"],
            """{"title":"Hits","thumbnail_url":"https://i.scdn.co/image/ab67"}""");
        Assert.Equal([new(Id, "Hits", "https://i.scdn.co/image/ab67"), new(Other, "Gym", "https://i.scdn.co/image/ab67")],
            (await apps.PlaylistsAsync("Spotify", default))!);
    }

    [Fact]
    public async Task A_private_list_stays_playable_and_a_foreign_cover_is_dropped()
    {
        Assert.Equal([new(Id, "Spotify", null)], (await Make([$"spotify:playlist:{Id}"]).PlaylistsAsync("Spotify", default))!);
        Assert.Equal([new(Id, "X", null)], (await Make([$"spotify:playlist:{Id}"],
            """{"title":"X","thumbnail_url":"https://evil.example/i.scdn.co/a"}""").PlaylistsAsync("Spotify", default))!);
    }

    [Fact]
    public void Links_count_only_on_a_car_screen_of_a_shown_page()
    {
        Assert.Empty(Make([$"spotify:playlist:{Id}"], style: "card").Links());
        Assert.Empty(Make([$"spotify:playlist:{Id}"], enabled: false).Links());
    }

    [Fact]
    public void Music_lines_become_playlists() =>
        Assert.Equal([new("A18779917E1F241F", "Favourite Songs", null)], MusicApps.ParseMusic("A18779917E1F241F\tFavourite Songs\nbad\tX\n\n"));
}
