using FluentValidation;

namespace Morsys.Api.Features.Orders.CreateOrder;

public static class Endpoint
{
    public static void MapCreateOrderEndpoint(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/orders", async (CreateOrderRequest request, IValidator<CreateOrderRequest> validator, CreateOrderHandler handler, CancellationToken ct) =>
        {
            var validationResult = await validator.ValidateAsync(request, ct);
            if (!validationResult.IsValid)
            {
                var errors = validationResult.Errors.Select(e => e.ErrorMessage).ToArray();
                return Results.BadRequest(new { code = "ValidationFailed", message = "Los datos de la orden son inválidos.", details = errors });
            }

            var result = await handler.HandleAsync(request, ct);
            return Results.Created($"/api/orders/{result.Id}", result);
        })
        .WithName("CreateOrder")
        .WithTags("Orders")
        .RequireAuthorization();
    }
}
