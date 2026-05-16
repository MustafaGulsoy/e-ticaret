using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Product;
using TrendyolClone.Application.Interfaces;

namespace TrendyolClone.Application.Services;

public class ProductService(IAppDbContext context)
{
    private static ProductDto Map(Domain.Entities.Product p) => new(
        p.Id, p.Name, p.Brand, p.Category, p.Color, p.ColorTone,
        p.Price, p.OriginalPrice, p.StockQuantity, p.Size,
        p.Description, p.ImageUrl, p.Material, p.Season);

    public async Task<PagedResult<ProductDto>> GetProductsAsync(ProductListQuery q)
    {
        var query = context.Products.AsQueryable();

        if (q.Category.HasValue)  query = query.Where(p => p.Category == q.Category.Value);
        if (q.ColorTone.HasValue) query = query.Where(p => p.ColorTone == q.ColorTone.Value);
        if (q.MinPrice.HasValue)  query = query.Where(p => p.Price >= q.MinPrice.Value);
        if (q.MaxPrice.HasValue)  query = query.Where(p => p.Price <= q.MaxPrice.Value);
        if (q.Size.HasValue)      query = query.Where(p => p.Size == q.Size.Value);

        if (!string.IsNullOrWhiteSpace(q.Ids))
        {
            var ids = q.Ids.Split(',').Select(int.Parse).ToList();
            query = query.Where(p => ids.Contains(p.Id));
        }

        var total = await query.CountAsync();
        var items = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(p => Map(p))
            .ToListAsync();

        return new PagedResult<ProductDto>(items, total, q.Page, q.PageSize);
    }

    public async Task<ProductDto?> GetByIdAsync(int id)
    {
        var p = await context.Products.FindAsync(id);
        return p is null ? null : Map(p);
    }
}
