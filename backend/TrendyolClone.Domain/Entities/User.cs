namespace TrendyolClone.Domain.Entities;

public class User
{
    public Guid Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }

    public UserMeasurement? Measurement { get; set; }
    public UserSettings? Settings { get; set; }
    public ICollection<UserSession> Sessions { get; set; } = [];
    public ICollection<CartItem> CartItems { get; set; } = [];
    public ICollection<Order> Orders { get; set; } = [];
    public ICollection<ChatMessage> ChatMessages { get; set; } = [];
}
