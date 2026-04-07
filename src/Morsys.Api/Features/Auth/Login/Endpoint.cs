namespace Morsys.Api.Features.Auth.Login;

public static class Endpoint
{
    public static void MapLoginEndpoint(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/auth/login", async (LoginRequest request, LoginHandler handler, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
                return Results.BadRequest(new { code = "VALIDATION_ERROR", message = "Email y password son requeridos." });

            var result = await handler.HandleAsync(request, ct);

            if (result is null)
                return Results.Unauthorized();

            return Results.Ok(result);
        })
        .WithName("Login")
        .WithTags("Auth")
        .AllowAnonymous();
    }
}
