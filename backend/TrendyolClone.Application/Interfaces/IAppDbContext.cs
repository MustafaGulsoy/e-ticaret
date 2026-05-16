using Microsoft.EntityFrameworkCore;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Application.Interfaces;

public interface IAppDbContext
{
    DbSet<User> Users { get; }
    DbSet<UserSession> UserSessions { get; }
    DbSet<UserMeasurement> UserMeasurements { get; }
    DbSet<UserSettings> UserSettings { get; }
    DbSet<Product> Products { get; }
    DbSet<CartItem> CartItems { get; }
    DbSet<Order> Orders { get; }
    DbSet<OrderItem> OrderItems { get; }
    DbSet<ChatMessage> ChatMessages { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
