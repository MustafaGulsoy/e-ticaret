using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Chat;
public record ChatMessageDto(Guid Id, ChatRole Role, string Content, DateTime CreatedAt);
