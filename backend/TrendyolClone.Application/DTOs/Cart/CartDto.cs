using TrendyolClone.Application.DTOs.Product;
namespace TrendyolClone.Application.DTOs.Cart;

public record CartItemDto(Guid Id, ProductDto Product, int Quantity);
public record CartDto(IReadOnlyList<CartItemDto> Items, decimal Total);
