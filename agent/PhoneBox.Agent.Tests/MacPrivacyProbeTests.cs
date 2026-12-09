using PhoneBox.Agent;
using Xunit;

namespace PhoneBox.Agent.Tests;

public class MacPrivacyProbeTests
{
    /// <summary>Whatever is recording right now, reading it is harmless and never throws (nothing is asked of the apps).</summary>
    [Fact]
    public void ReadingTheMicrophoneAndCameraNeverThrowsOnMacOS()
    {
        if (!OperatingSystem.IsMacOS()) return;
        var (mic, camera) = MacPrivacyProbe.Read();
        Assert.NotNull(mic);
        Assert.NotNull(camera);
        Assert.DoesNotContain(mic, string.IsNullOrWhiteSpace);
        Assert.DoesNotContain(camera, string.IsNullOrWhiteSpace);
    }

    /// <summary>"Hey Siri" keeps corespeechd capturing all the time; it alone doesn't put the microphone in use.</summary>
    [Fact]
    public void TheSystemsOwnListenerIsNotAnAppUsingTheMicrophone()
    {
        Assert.Empty(MacPrivacyProbe.Apps(["corespeechd"]));
        Assert.Equal(["zoom.us"], MacPrivacyProbe.Apps(["corespeechd", "zoom.us", "Zoom.us"]));
    }
}
