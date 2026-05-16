using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Domain.Entities;

public class ChatMessage
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public ChatRole Role { get; set; }
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public User User { get; set; } = null!;
}
