namespace PhoneBox.Agent;

/// <summary>
/// Tab cast: the picture of a browser tab, sent by the SpareDeck extension (extras/tabcast) as JPEG frames to the local
/// port, shown on the phone by the Tab cast widget. The tab can be in the background: Chrome keeps drawing a captured tab.
/// Only the latest frame is kept; the phone asks for it the way the Camera widget does (204 when it already has it).
/// </summary>
public sealed class TabCast(Func<long>? now = null)
{
    public const string WidgetType = "tabcast";
    /// <summary>The extension's origin: its id is fixed by the key in its manifest. Only it may send frames.</summary>
    public const string ExtensionOrigin = "chrome-extension://kbmfdpfjjjdhccbegnidjfjbjbjcfdkb";
    public const int MaxBytes = 2 * 1024 * 1024;
    internal const long FreshMs = 3_000; // no frame for this long: the cast has ended

    private readonly Func<long> _now = now ?? (() => Environment.TickCount64);
    private readonly Lock _gate = new();
    private readonly Dictionary<string, long> _sent = new(StringComparer.Ordinal);
    private byte[]? _frame;
    private long _seq, _at;

    /// <summary>False for anything but a JPEG (the phone shows it as one).</summary>
    public bool Put(byte[] jpeg)
    {
        if (jpeg.Length < 4 || jpeg[0] != 0xFF || jpeg[1] != 0xD8 || jpeg[2] != 0xFF) return false;
        lock (_gate) { _frame = jpeg; _seq++; _at = _now(); }
        return true;
    }

    /// <summary>200 with the latest frame, 204 when this viewer (device + widget) already has it, 404 when nothing is cast.</summary>
    public (int Status, byte[]? Jpeg) Frame(string viewer, bool fresh)
    {
        lock (_gate)
        {
            if (_frame is null || _now() - _at > FreshMs) return (404, null);
            if (!fresh && _sent.TryGetValue(viewer, out var seq) && seq == _seq) return (204, null);
            if (_sent.Count > 64) _sent.Clear(); // ponytail: viewers are a few widgets; a clear just costs one resend each
            _sent[viewer] = _seq;
            return (200, _frame);
        }
    }
}
