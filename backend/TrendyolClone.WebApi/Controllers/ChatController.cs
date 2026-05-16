using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Chat;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class ChatController(ChatService chat) : ApiController
{
    [HttpPost]
    public async Task Stream([FromBody] ChatRequest req, CancellationToken ct)
    {
        if (CurrentUserId is null) { Response.StatusCode = 401; return; }

        Response.ContentType = "text/event-stream";
        Response.Headers.CacheControl = "no-cache";
        Response.Headers.Connection = "keep-alive";

        await foreach (var chunk in chat.StreamChatAsync(CurrentUserId.Value, req, ct))
        {
            await Response.WriteAsync($"data: {JsonSerializer.Serialize(chunk)}\n\n", ct);
            await Response.Body.FlushAsync(ct);
        }

        await Response.WriteAsync("data: [DONE]\n\n", ct);
        await Response.Body.FlushAsync(ct);
    }

    [HttpGet("history")]
    public async Task<IActionResult> History()
    {
        if (CurrentUserId is null) return Unauthorized401();
        return Ok(await chat.GetHistoryAsync(CurrentUserId.Value));
    }

    [HttpDelete("history")]
    public async Task<IActionResult> ClearHistory()
    {
        if (CurrentUserId is null) return Unauthorized401();
        await chat.ClearHistoryAsync(CurrentUserId.Value);
        return NoContent();
    }
}
