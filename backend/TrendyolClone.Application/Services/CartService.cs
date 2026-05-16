using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Cart;
using TrendyolClone.Application.DTOs.Product;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Application.Services;

public class CartService(IAppDbContext context)
{
    private static ProductDto MapProduct(Domain.Entities.Product p) => new(
        p.Id, p.Name, p.Brand, p.Category, p.Color, p.ColorTone,
        p.Price, p.OriginalPrice, p.StockQuantity, p.Size,
        p.Description, p.ImageUrl, p.Material, p.Season);

    public async Task<CartDto> GetCartAsync(Guid userId)
    {
        var items = await context.CartItems
            .Include(c => c.Product)
            .Where(c => c.UserId == userId)
            .ToListAsync();

        var dtos = items.Select(c => new CartItemDto(c.Id, MapProduct(c.Product), c.Quantity)).ToList();
        return new CartDto(dtos, dtos.Sum(i => i.Product.Price * i.Quantity));
    }

    public async Task AddToCartAsync(Guid userId, AddToCartRequest req)
    {
        var existing = await context.CartItems
            .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == req.ProductId);

        if (existing is not null)
            existing.Quantity += req.Quantity;
        else
            context.CartItems.Add(new CartItem
            {
                Id = Guid.NewGuid(), UserId = userId,
                ProductId = req.ProductId, Quantity = req.Quantity,
                AddedAt = DateTime.UtcNow
            });

        await context.SaveChangesAsync();
    }

    public async Task UpdateCartItemAsync(Guid userId, Guid itemId, UpdateCartItemRequest req)
    {
        var item = await context.CartItems
            .FirstOrDefaultAsync(c => c.Id == itemId && c.UserId == userId);
        if (item is null) return;
        item.Quantity = req.Quantity;
        await context.SaveChangesAsync();
    }

    public async Task RemoveCartItemAsync(Guid userId, Guid itemId)
    {
        var item = await context.CartItems
            .FirstOrDefaultAsync(c => c.Id == itemId && c.UserId == userId);
        if (item is null) return;
        context.CartItems.Remove(item);
        await context.SaveChangesAsync();
    }

    public async Task ClearCartAsync(Guid userId)
    {
        var items = await context.CartItems.Where(c => c.UserId == userId).ToListAsync();
        context.CartItems.RemoveRange(items);
        await context.SaveChangesAsync();
    }
}
