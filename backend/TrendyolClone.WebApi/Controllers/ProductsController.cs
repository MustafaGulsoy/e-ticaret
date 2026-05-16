using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Product;
using TrendyolClone.Application.Services;
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.WebApi.Controllers;

public class ProductsController(ProductService products) : ApiController
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] ProductCategory? category, [FromQuery] ColorTone? colorTone,
        [FromQuery] decimal? minPrice, [FromQuery] decimal? maxPrice,
        [FromQuery] ProductSize? size, [FromQuery] string? ids,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await products.GetProductsAsync(
            new ProductListQuery(category, colorTone, minPrice, maxPrice, size, ids, page, pageSize));
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var p = await products.GetByIdAsync(id);
        return p is null ? NotFound() : Ok(p);
    }
}
