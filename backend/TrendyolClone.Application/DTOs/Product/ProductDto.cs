using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Product;

public record ProductDto(
    int Id, string Name, string Brand, ProductCategory Category,
    string Color, ColorTone ColorTone, decimal Price, decimal OriginalPrice,
    int StockQuantity, ProductSize Size, string Description,
    string ImageUrl, string Material, Season Season);
