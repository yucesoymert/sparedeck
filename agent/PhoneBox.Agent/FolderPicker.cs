namespace PhoneBox.Agent;

/// <summary>
/// Settings › General's "Choose…" beside a folder path: the system's own folder dialog, shown on this computer. A web
/// page can't learn the full path of a folder the user picks, so the agent asks. One dialog at a time.
/// </summary>
internal static class FolderPicker
{
    // ponytail: a dialog left open longer than this gives up; the path can still be typed in
    private const int WaitMs = 5 * 60_000;
    private static readonly SemaphoreSlim One = new(1, 1);

    /// <summary>The chosen folder, or (null, null) when the dialog was closed without a choice.</summary>
    public static (string? Path, string? Error) Pick(string? start)
    {
        if (!One.Wait(0)) return (null, "A folder dialog is already open");
        try
        {
            start = Directory.Exists(start) ? start : null;
            var picked = Show(start, out var error);
            return (string.IsNullOrWhiteSpace(picked) ? null : System.IO.Path.TrimEndingDirectorySeparator(picked.Trim()), error);
        }
        finally { One.Release(); }
    }

#if WINDOWS
    private static string? Show(string? start, out string? error)
    {
        error = null;
        string? picked = null;
        var thread = new Thread(() =>
        {
            using var dialog = new System.Windows.Forms.FolderBrowserDialog { InitialDirectory = start ?? "", ShowNewFolderButton = true };
            if (dialog.ShowDialog() == System.Windows.Forms.DialogResult.OK) picked = dialog.SelectedPath;
        }) { IsBackground = true, Name = "folder picker" };
        thread.SetApartmentState(ApartmentState.STA); // a Windows Forms dialog needs one, which the agent's own threads are not
        thread.Start();
        thread.Join(WaitMs);
        return picked;
    }
#else
    private static string? Show(string? start, out string? error)
    {
        error = null;
        if (OperatingSystem.IsMacOS())
        {
            // the start folder is an argument, never part of the script; "activate" brings the dialog to the front
            string[] script = ["on run argv", "activate",
                "if (count of argv) > 0 then", "set f to choose folder default location (POSIX file (item 1 of argv) as alias)",
                "else", "set f to choose folder", "end if", "return POSIX path of f", "end run"];
            return Sh.RunWithTimeout(WaitMs, "osascript", [.. script.SelectMany(l => new[] { "-e", l }), .. start is null ? [] : new[] { start }]);
        }
        if (Sh.Which("zenity") is not null)
            return Sh.RunWithTimeout(WaitMs, "zenity", ["--file-selection", "--directory", .. start is null ? [] : new[] { "--filename", start + "/" }]);
        if (Sh.Which("kdialog") is not null)
            return Sh.RunWithTimeout(WaitMs, "kdialog", ["--getexistingdirectory", start ?? Environment.GetFolderPath(Environment.SpecialFolder.UserProfile)]);
        error = "No folder dialog here: install zenity or kdialog, or type the path";
        return null;
    }
#endif
}
