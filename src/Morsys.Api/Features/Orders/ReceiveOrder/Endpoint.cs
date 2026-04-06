using FluentValidation;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;

namespace Morsys.Api.Features.Orders.ReceiveOrder;

public static class Endpoint
{
    public static void MapReceiveOrderEndpoint(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/orders/{id:guid}/receive", async (
            Guid id, 
            ReceiveOrderRequest request, 
            IValidator<ReceiveOrderRequest> validator,
            ReceiveOrderHandler handler, 
            CancellationToken ct) =>
        {
            var validationResult = await validator.ValidateAsync(request, ct);
            if (!validationResult.IsValid)
            {
                // Our middleware will catch BadHttpRequestException, but we want an ApiError standard form maybe?
                // By business rules standard form: we can return a custom Results.BadRequest matched to our schema.
                var details = validationResult.Errors.Select(e => e.ErrorMessage);
                return Results.BadRequest(new Infrastructure.Middleware.ApiError("VALIDATION_ERROR", "Invalid payload.", details));
            }

            await handler.HandleAsync(id, request, ct);
            return Results.Ok();
        })
        .WithName("ReceiveOrder")
        .WithTags("Orders");
    }
}
