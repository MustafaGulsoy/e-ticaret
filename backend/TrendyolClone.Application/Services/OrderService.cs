using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Order;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Application.Services;

public class OrderService(IAppDbContext context)
{
    public async Task<OrderDto?> CreateOrderAsync(Guid userId, CreateOrderRequest req)
    {
        var cart = await context.CartItems
            .Include(c => c.Product)
            .Where(c => c.UserId == userId)
            .ToListAsync();

        if (cart.Count == 0) return null;

        var order = new Order
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TotalAmount = cart.Sum(c => c.Product.Price * c.Quantity),
            Status = OrderStatus.Confirmed,
            ShippingAddress = $"{req.FullName}, {req.Address}, {req.City} {req.PostalCode}",
            CreatedAt = DateTime.UtcNow,
            Items = cart.Select(c => new OrderItem
            {
                Id = Guid.NewGuid(), ProductId = c.ProductId,
                Quantity = c.Quantity, UnitPrice = c.Product.Price
            }).ToList()
        };

        context.Orders.Add(order);
        context.CartItems.RemoveRange(cart);
        await context.SaveChangesAsync();
        return Map(order);
    }

    public async Task<List<OrderDto>> GetOrdersAsync(Guid userId) =>
        (await context.Orders
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync())
        .Select(Map).ToList();

    public async Task<OrderDto?> GetOrderAsync(Guid userId, Guid orderId)
    {
        var order = await context.Orders
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);
        return order is null ? null : Map(order);
    }

    private static OrderDto Map(Order o) => new(
        o.Id, o.TotalAmount, o.Status, o.ShippingAddress, o.CreatedAt,
        o.Items.Select(i => new OrderItemDto(i.ProductId, i.Product.Name, i.Quantity, i.UnitPrice)).ToList());
}
