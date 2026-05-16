using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Domain.Entities;

public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public ProductCategory Category { get; set; }
    public string Color { get; set; } = string.Empty;
    public ColorTone ColorTone { get; set; }
    public decimal Price { get; set; }
    public decimal OriginalPrice { get; set; }
    public int StockQuantity { get; set; }
    public ProductSize Size { get; set; }
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public string Material { get; set; } = string.Empty;
    public Season Season { get; set; }
}
