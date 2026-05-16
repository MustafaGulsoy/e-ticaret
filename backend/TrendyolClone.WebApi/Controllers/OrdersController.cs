using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Order;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class OrdersController(OrderService orders) : ApiController
{
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderRequest req)
    {
        if (CurrentUserId is null) return Unauthorized401();
        var order = await orders.CreateOrderAsync(CurrentUserId.Value, req);
        return order is null ? BadRequest(new { message = "Sepet boş." }) : Ok(order);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        if (CurrentUserId is null) return Unauthorized401();
        return Ok(await orders.GetOrdersAsync(CurrentUserId.Value));
    }

    [HttpGet("{orderId:guid}")]
    public async Task<IActionResult> GetById(Guid orderId)
    {
        if (CurrentUserId is null) return Unauthorized401();
        var order = await orders.GetOrderAsync(CurrentUserId.Value, orderId);
        return order is null ? NotFound() : Ok(order);
    }
}
