using Microsoft.AspNetCore.Mvc;

namespace TrendyolClone.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public abstract class ApiController : ControllerBase
{
    protected Guid? CurrentUserId =>
        HttpContext.Items.TryGetValue("UserId", out var v) && v is Guid id ? id : null;

    protected IActionResult Unauthorized401() =>
        Unauthorized(new { message = "Geçerli oturum bulunamadı." });
}
