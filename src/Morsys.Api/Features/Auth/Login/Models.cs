namespace Morsys.Api.Features.Auth.Login;

public record LoginRequest(string Email, string Password);
public record LoginResponse(string Token, string UserName, string Role, DateTime ExpiresAt);
