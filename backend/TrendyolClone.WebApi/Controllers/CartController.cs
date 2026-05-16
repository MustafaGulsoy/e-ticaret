using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Cart;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class CartController(CartService cart) : ApiController
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        if (CurrentUserId is null) return Unauthorized401();
        return Ok(await cart.GetCartAsync(CurrentUserId.Value));
    }

    [HttpPost("items")]
    public async Task<IActionResult> Add([FromBody] AddToCartRequest req)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await cart.AddToCartAsync(CurrentUserId.Value, req);
        return Ok();
    }

    [HttpPut("items/{itemId:guid}")]
    public async Task<IActionResult> Update(Guid itemId, [FromBody] UpdateCartItemRequest req)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await cart.UpdateCartItemAsync(CurrentUserId.Value, itemId, req);
        return NoContent();
    }

    [HttpDelete("items/{itemId:guid}")]
    public async Task<IActionResult> Remove(Guid itemId)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await cart.RemoveCartItemAsync(CurrentUserId.Value, itemId);
        return NoContent();
    }

    [HttpDelete]
    public async Task<IActionResult> Clear()
    {
        if (CurrentUserId is null) return Unauthorized401();
        await cart.ClearCartAsync(CurrentUserId.Value);
        return NoContent();
    }
}
