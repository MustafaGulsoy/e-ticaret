using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Product;

public record ProductListQuery(
    ProductCategory? Category = null,
    ColorTone? ColorTone = null,
    decimal? MinPrice = null,
    decimal? MaxPrice = null,
    ProductSize? Size = null,
    string? Ids = null,
    int Page = 1,
    int PageSize = 20);
