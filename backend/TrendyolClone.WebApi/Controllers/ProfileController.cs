using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Profile;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class ProfileController(ProfileService profile) : ApiController
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        if (CurrentUserId is null) return Unauthorized401();
        var result = await profile.GetProfileAsync(CurrentUserId.Value);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("measurements")]
    public async Task<IActionResult> UpdateMeasurements([FromBody] UpdateMeasurementsDto dto)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await profile.UpdateMeasurementsAsync(CurrentUserId.Value, dto);
        return NoContent();
    }

    [HttpPut("settings")]
    public async Task<IActionResult> UpdateSettings([FromBody] UpdateSettingsDto dto)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await profile.UpdateSettingsAsync(CurrentUserId.Value, dto);
        return NoContent();
    }
}
