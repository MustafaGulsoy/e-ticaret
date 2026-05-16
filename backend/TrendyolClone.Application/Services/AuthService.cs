using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Auth;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Application.Services;

public class AuthService(IAppDbContext context)
{
    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        var user = await context.Users.FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user is null)
        {
            user = new User { Id = Guid.NewGuid(), Username = request.Username, CreatedAt = DateTime.UtcNow };
            context.Users.Add(user);
        }

        var session = new UserSession { Id = Guid.NewGuid(), UserId = user.Id, CreatedAt = DateTime.UtcNow };
        context.UserSessions.Add(session);
        await context.SaveChangesAsync();

        return new LoginResponse(session.Id, user.Id, user.Username);
    }

    public async Task<Guid?> GetUserIdBySessionAsync(Guid sessionId)
    {
        var session = await context.UserSessions.FirstOrDefaultAsync(s => s.Id == sessionId);
        return session?.UserId;
    }

    public async Task LogoutAsync(Guid sessionId)
    {
        var session = await context.UserSessions.FirstOrDefaultAsync(s => s.Id == sessionId);
        if (session is not null)
        {
            context.UserSessions.Remove(session);
            await context.SaveChangesAsync();
        }
    }
}
