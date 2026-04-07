namespace Morsys.Api.Features.Orders.GetOrders;

public static class Endpoint
{
    public static void MapGetOrdersEndpoint(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/orders", async ([AsParameters] GetOrdersRequest request, GetOrdersHandler handler, CancellationToken ct) =>
        {
            var result = await handler.HandleAsync(request, ct);
            return Results.Ok(result);
        })
        .WithName("GetOrders")
        .WithTags("Orders")
        .RequireAuthorization();
    }
}
