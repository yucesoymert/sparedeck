using PhoneBox.Agent;
using Xunit;

// "open -a Name" / "open X.app" / "open <folder>" keys get the logo of the app they open (ShortcutIcons.MacOpenTarget).
public sealed class MacOpenTargetTests : IDisposable
{
    private readonly string _dir = Directory.CreateTempSubdirectory("phonebox-open-").FullName;

    public MacOpenTargetTests()
    {
        Directory.CreateDirectory(Path.Combine(_dir, "Terminal.app"));
        Directory.CreateDirectory(Path.Combine(_dir, "Visual Studio Code.app"));
    }

    public void Dispose() => Directory.Delete(_dir, recursive: true);

    [Fact]
    public void ResolvesTheBundleOpenStartsOrNothing()
    {
        if (OperatingSystem.IsWindows()) return; // macOS-only code (ShortcutIcons asks IsMacOS()): it reads POSIX paths, and C:\… is not one
        string? T(string? args) => ShortcutIcons.MacOpenTarget(args, [_dir]);
        Assert.Equal(Path.Combine(_dir, "Terminal.app"), T("-a Terminal"));
        Assert.Equal(Path.Combine(_dir, "Visual Studio Code.app"), T("-a \"Visual Studio Code\""));
        Assert.Equal(Path.Combine(_dir, "Terminal.app"), T("-a Terminal.app"));
        Assert.Equal(Path.Combine(_dir, "Terminal.app"), T(Path.Combine(_dir, "Terminal.app")));
        Assert.Equal("/System/Library/CoreServices/Finder.app", T(_dir)); // a folder opens in Finder
        Assert.Null(T("-a Spotify"));                // not installed
        Assert.Null(T("https://github.com"));        // a URL: no app to show
        Assert.Equal(Path.Combine(_dir, "Terminal.app"), T("-a Terminal ~/x"));          // -a names the app, whatever follows
        Assert.Equal(Path.Combine(_dir, "Visual Studio Code.app"), T("-a \"Visual Studio Code\" https://github.com"));
        Assert.Null(T("~/x ~/y"));                   // more than one argument without -a: not guessed
        Assert.Null(T(null));
    }
}
