using System.Net.Http.Json;
using System.Runtime.CompilerServices;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Chat;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Application.Services;

public class ChatService(IAppDbContext context, IHttpClientFactory httpClientFactory)
{
    public async IAsyncEnumerable<string> StreamChatAsync(
        Guid userId, ChatRequest request,
        [EnumeratorCancellation] CancellationToken ct = default)
    {
        var user = await context.Users
            .Include(u => u.Measurement)
            .Include(u => u.Settings)
            .FirstOrDefaultAsync(u => u.Id == userId, ct);

        if (user?.Settings is null || string.IsNullOrEmpty(user.Settings.GeminiApiKey))
        {
            yield return "Lütfen önce profil > AI Ayarları ekranından Gemini API anahtarınızı girin.";
            yield break;
        }

        var history = await context.ChatMessages
            .Where(m => m.UserId == userId)
            .OrderByDescending(m => m.CreatedAt)
            .Take(10)
            .OrderBy(m => m.CreatedAt)
            .ToListAsync(ct);

        var productQuery = context.Products.AsQueryable();
        if (request.Budget.HasValue)    productQuery = productQuery.Where(p => p.Price <= request.Budget.Value);
        if (request.ColorTone.HasValue) productQuery = productQuery.Where(p => p.ColorTone == request.ColorTone.Value);
        var products = await productQuery.Take(30).ToListAsync(ct);

        var productsJson = JsonSerializer.Serialize(products.Select(p => new
        {
            id = p.Id, name = p.Name, brand = p.Brand,
            category = p.Category.ToString(), color = p.Color,
            price = p.Price, size = p.Size.ToString(),
            material = p.Material, description = p.Description
        }));

        var m = user.Measurement;
        var measurementBlock = m is null ? "" : $"""

            Kullanıcı Ölçüleri:
            - Boy: {m.Height}cm, Kilo: {m.Weight}kg, Vücut Tipi: {m.BodyType}
            - Göğüs: {m.ChestCircumference}cm, Bel: {m.WaistCircumference}cm, Kalça: {m.HipCircumference}cm
            - Omuz: {m.ShoulderWidth}cm, Kol: {m.ArmLength}cm, Bacak: {m.LegLength}cm
            - İç Paça: {m.InseamLength}cm, Boyun: {m.NeckCircumference}cm
            """;

        var systemPrompt = $$"""
            Sen bir erkek giyim stilisti ve kişisel alışveriş asistanısın.{{measurementBlock}}

            Ürün Kataloğu (bütçe + renk filtresi uygulandı):
            {{productsJson}}

            Görevin:
            - Kullanıcıya en uygun 5 ürünü öner, her biri için neden uygun olduğunu açıkla.
            - Ürünleri birbirleriyle nasıl kombinleyebileceğini somut örneklerle anlat.
            - Yanıtının en sonuna bu JSON'u ekle (sadece bu, başka hiçbir şey ekleme):
            {"recommendedProductIds":[id1,id2,id3,id4,id5]}
            """;

        context.ChatMessages.Add(new ChatMessage
        {
            Id = Guid.NewGuid(), UserId = userId,
            Role = ChatRole.User, Content = request.Message,
            CreatedAt = DateTime.UtcNow
        });
        await context.SaveChangesAsync(ct);

        var contents = history
            .Select(h => new { role = h.Role == ChatRole.User ? "user" : "model", parts = new[] { new { text = h.Content } } })
            .Append(new { role = "user", parts = new[] { new { text = request.Message } } })
            .ToArray();

        var body = new
        {
            system_instruction = new { parts = new[] { new { text = systemPrompt } } },
            contents
        };

        var client = httpClientFactory.CreateClient("Gemini");
        var url = $"https://generativelanguage.googleapis.com/v1beta/models/{user.Settings.GeminiModel}:streamGenerateContent?key={user.Settings.GeminiApiKey}&alt=sse";
        var req = new HttpRequestMessage(HttpMethod.Post, url) { Content = JsonContent.Create(body) };

        var response = await client.SendAsync(req, HttpCompletionOption.ResponseHeadersRead, ct);
        response.EnsureSuccessStatusCode();

        var fullText = new StringBuilder();
        await using var stream = await response.Content.ReadAsStreamAsync(ct);
        using var reader = new StreamReader(stream);

        while (!reader.EndOfStream && !ct.IsCancellationRequested)
        {
            var line = await reader.ReadLineAsync(ct);
            if (string.IsNullOrEmpty(line) || !line.StartsWith("data: ")) continue;
            var json = line[6..];
            if (json == "[DONE]") break;

            // Extract parsed text outside the try/catch so yield return is valid
            string chunk = string.Empty;
            try
            {
                using var doc = JsonDocument.Parse(json);
                chunk = doc.RootElement
                    .GetProperty("candidates")[0]
                    .GetProperty("content").GetProperty("parts")[0]
                    .GetProperty("text").GetString() ?? "";
            }
            catch { /* skip malformed chunks */ }

            if (!string.IsNullOrEmpty(chunk))
            {
                fullText.Append(chunk);
                yield return chunk;
            }
        }

        context.ChatMessages.Add(new ChatMessage
        {
            Id = Guid.NewGuid(), UserId = userId,
            Role = ChatRole.Assistant, Content = fullText.ToString(),
            CreatedAt = DateTime.UtcNow
        });
        await context.SaveChangesAsync(CancellationToken.None);
    }

    public async Task<List<ChatMessageDto>> GetHistoryAsync(Guid userId) =>
        await context.ChatMessages
            .Where(m => m.UserId == userId)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new ChatMessageDto(m.Id, m.Role, m.Content, m.CreatedAt))
            .ToListAsync();

    public async Task ClearHistoryAsync(Guid userId)
    {
        var msgs = await context.ChatMessages.Where(m => m.UserId == userId).ToListAsync();
        context.ChatMessages.RemoveRange(msgs);
        await context.SaveChangesAsync();
    }
}
