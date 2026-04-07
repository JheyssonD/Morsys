namespace Morsys.Api.Features.Orders.GetOrderHistory;

public static class Endpoint
{
    public static void MapGetOrderHistoryEndpoint(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/orders/{orderId:guid}/history", async (Guid orderId, GetOrderHistoryHandler handler, CancellationToken ct) =>
        {
            try
            {
                var history = await handler.HandleAsync(orderId, ct);
                return Results.Ok(history);
            }
            catch (KeyNotFoundException)
            {
                return Results.NotFound();
            }
        })
        .WithName("GetOrderHistory")
        .WithTags("Orders")
        .RequireAuthorization();
    }
}
