using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Order;

public record OrderItemDto(int ProductId, string ProductName, int Quantity, decimal UnitPrice);
public record OrderDto(Guid Id, decimal TotalAmount, OrderStatus Status, string ShippingAddress, DateTime CreatedAt, IReadOnlyList<OrderItemDto> Items);
