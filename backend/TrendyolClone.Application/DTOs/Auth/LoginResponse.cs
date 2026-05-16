namespace TrendyolClone.Application.DTOs.Auth;
public record LoginResponse(Guid SessionId, Guid UserId, string Username);
