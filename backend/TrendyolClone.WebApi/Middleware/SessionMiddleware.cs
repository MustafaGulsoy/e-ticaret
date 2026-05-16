using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Middleware;

public class SessionMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext ctx, AuthService auth)
    {
        if (ctx.Request.Headers.TryGetValue("X-Session-Id", out var raw)
            && Guid.TryParse(raw, out var sessionId))
        {
            var userId = await auth.GetUserIdBySessionAsync(sessionId);
            if (userId.HasValue)
                ctx.Items["UserId"] = userId.Value;
        }
        await next(ctx);
    }
}
