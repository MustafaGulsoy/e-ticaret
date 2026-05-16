using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Chat;
public record ChatRequest(string Message, decimal? Budget, ColorTone? ColorTone);
