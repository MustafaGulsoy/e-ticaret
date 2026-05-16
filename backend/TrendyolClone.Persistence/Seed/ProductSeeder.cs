using TrendyolClone.Domain.Entities;
using TrendyolClone.Domain.Enums;
using TrendyolClone.Persistence.Contexts;

namespace TrendyolClone.Persistence.Seed;

public static class ProductSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        if (context.Products.Any()) return;
        context.Products.AddRange(Generate());
        await context.SaveChangesAsync();
    }

    private static List<Product> Generate()
    {
        var brands = new[] { "Mavi", "LC Waikiki", "DeFacto", "Koton", "Zara", "H&M", "Pull&Bear", "Bershka", "Colin's", "US Polo" };

        var colorData = new[]
        {
            ("Beyaz", ColorTone.Light), ("Ekru", ColorTone.Light), ("Açık Gri", ColorTone.Light),
            ("Siyah", ColorTone.Dark), ("Lacivert", ColorTone.Dark), ("Koyu Gri", ColorTone.Dark),
            ("Gri", ColorTone.Neutral), ("Bej", ColorTone.Neutral), ("Krem", ColorTone.Neutral),
            ("Kırmızı", ColorTone.Warm), ("Bordo", ColorTone.Warm), ("Turuncu", ColorTone.Warm),
            ("Mavi", ColorTone.Cool), ("Yeşil", ColorTone.Cool), ("Petrol", ColorTone.Cool)
        };

        var sizes = Enum.GetValues<ProductSize>();
        var seasons = Enum.GetValues<Season>();
        var materials = new[] { "Pamuk", "Polyester", "Pamuk/Polyester Karışım", "Keten", "Yün", "Denim", "Viskon" };

        var categoryConfig = new[]
        {
            (ProductCategory.Tshirt,  80, (99m, 399m),   new[]{"Slim Fit Tişört","Basic Tişört","Oversize Tişört","V Yaka Tişört","Polo Tişört"}),
            (ProductCategory.Shirt,   60, (199m, 599m),  new[]{"Slim Fit Gömlek","Regular Gömlek","Oxford Gömlek","Keten Gömlek","Flannel Gömlek"}),
            (ProductCategory.Pants,   60, (299m, 799m),  new[]{"Slim Fit Pantolon","Chino Pantolon","Jogger Pantolon","Kargo Pantolon","Klasik Pantolon"}),
            (ProductCategory.Jeans,   50, (399m, 999m),  new[]{"Slim Jean","Regular Jean","Skinny Jean","Straight Jean","Relaxed Jean"}),
            (ProductCategory.Jacket,  40, (499m, 1299m), new[]{"Bomber Ceket","Denim Ceket","Rüzgarlık","Spor Ceket","Blazer"}),
            (ProductCategory.Coat,    30, (799m, 2499m), new[]{"Kaban","Trençkot","Palto","Parka","Anorak"}),
            (ProductCategory.Sweater, 40, (299m, 799m),  new[]{"Kapüşonlu Sweatshirt","Basic Sweatshirt","Triko Kazak","Zip Hırka","Polar"}),
            (ProductCategory.Shorts,  20, (99m, 399m),   new[]{"Spor Şort","Denim Şort","Chino Şort","Plaj Şortu","Jogger Şort"}),
            (ProductCategory.Suit,    10, (999m, 2499m), new[]{"Slim Fit Takım","Regular Takım"}),
            (ProductCategory.Shoes,   10, (399m, 1499m), new[]{"Sneaker","Spor Ayakkabı","Loafer","Oxford","Bot"})
        };

        var products = new List<Product>();
        var rnd = new Random(42);
        int id = 1;

        foreach (var (category, count, (minP, maxP), names) in categoryConfig)
        {
            for (int i = 0; i < count; i++)
            {
                var brand = brands[i % brands.Length];
                var (color, tone) = colorData[rnd.Next(colorData.Length)];
                var name = names[rnd.Next(names.Length)];
                var originalPrice = Math.Round(minP + (decimal)rnd.NextDouble() * (maxP - minP), 2);
                var price = rnd.Next(3) == 0
                    ? Math.Round(originalPrice * (decimal)(0.6 + rnd.NextDouble() * 0.3), 2)
                    : originalPrice;

                products.Add(new Product
                {
                    Id = id++,
                    Name = $"{brand} {color} {name}",
                    Brand = brand,
                    Category = category,
                    Color = color,
                    ColorTone = tone,
                    Price = price,
                    OriginalPrice = originalPrice,
                    StockQuantity = rnd.Next(5, 100),
                    Size = sizes[rnd.Next(sizes.Length)],
                    Description = $"Erkek {name.ToLower()}. {brand} kalitesiyle, günlük kullanım için ideal.",
                    ImageUrl = $"https://picsum.photos/seed/p{id}/400/500",
                    Material = materials[rnd.Next(materials.Length)],
                    Season = seasons[rnd.Next(seasons.Length)]
                });
            }
        }

        return products;
    }
}
