using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Auth;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class AuthController(AuthService auth) : ApiController
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Username))
            return BadRequest(new { message = "Kullanıcı adı boş olamaz." });
        return Ok(await auth.LoginAsync(req));
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        if (Request.Headers.TryGetValue("X-Session-Id", out var raw)
            && Guid.TryParse(raw, out var sessionId))
            await auth.LogoutAsync(sessionId);
        return Ok();
    }
}
