using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Auth;
using TrendyolClone.Application.Services;
using TrendyolClone.Persistence.Contexts;

namespace TrendyolClone.Tests;

public class AuthServiceTests
{
    private static AppDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    [Fact]
    public async Task Login_NewUser_CreatesUserAndReturnsSession()
    {
        using var ctx = CreateContext();
        var svc = new AuthService(ctx);

        var result = await svc.LoginAsync(new LoginRequest("ali"));

        Assert.Equal("ali", result.Username);
        Assert.NotEqual(Guid.Empty, result.SessionId);
        Assert.Equal(1, await ctx.Users.CountAsync());
        Assert.Equal(1, await ctx.UserSessions.CountAsync());
    }

    [Fact]
    public async Task Login_ExistingUsername_ReturnsSameUserDifferentSession()
    {
        using var ctx = CreateContext();
        var svc = new AuthService(ctx);

        var r1 = await svc.LoginAsync(new LoginRequest("ali"));
        var r2 = await svc.LoginAsync(new LoginRequest("ali"));

        Assert.Equal(r1.UserId, r2.UserId);
        Assert.NotEqual(r1.SessionId, r2.SessionId);
        Assert.Equal(1, await ctx.Users.CountAsync());
    }

    [Fact]
    public async Task GetUserIdBySession_ValidSession_ReturnsUserId()
    {
        using var ctx = CreateContext();
        var svc = new AuthService(ctx);
        var login = await svc.LoginAsync(new LoginRequest("ali"));

        var userId = await svc.GetUserIdBySessionAsync(login.SessionId);

        Assert.Equal(login.UserId, userId);
    }

    [Fact]
    public async Task GetUserIdBySession_UnknownSession_ReturnsNull()
    {
        using var ctx = CreateContext();
        var svc = new AuthService(ctx);

        var result = await svc.GetUserIdBySessionAsync(Guid.NewGuid());

        Assert.Null(result);
    }
}
