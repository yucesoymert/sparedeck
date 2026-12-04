using PhoneBox.Agent;
using Xunit;

/// <summary>Tab cast: only JPEGs are kept, each viewer gets a frame once, and a cast that stopped sending ends.</summary>
public sealed class TabCastTests
{
    [Fact]
    public void FramesReachEachViewerOnceAndExpire()
    {
        long now = 0;
        var cast = new TabCast(() => now);
        Assert.Equal(404, cast.Frame("a", false).Status);
        Assert.False(cast.Put([0x89, 0x50, 0x4E, 0x47])); // a PNG is refused
        Assert.True(cast.Put([0xFF, 0xD8, 0xFF, 0xE0, 1]));
        Assert.Equal(200, cast.Frame("a", false).Status);
        Assert.Equal(204, cast.Frame("a", false).Status);
        Assert.Equal(200, cast.Frame("a", true).Status);  // fresh: sent again
        Assert.Equal(200, cast.Frame("b", false).Status); // another widget has its own copy
        Assert.True(cast.Put([0xFF, 0xD8, 0xFF, 0xE0, 2]));
        Assert.Equal(2, cast.Frame("a", false).Jpeg![4]);
        now += 3_001;
        Assert.Equal(404, cast.Frame("a", true).Status);
    }
}
