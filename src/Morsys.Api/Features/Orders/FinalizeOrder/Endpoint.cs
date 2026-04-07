namespace Morsys.Api.Features.Orders.FinalizeOrder;

public static class Endpoint
{
    public static void MapFinalizeOrderEndpoint(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/orders/{id:guid}/finalize", async (Guid id, FinalizeOrderHandler handler, CancellationToken ct) =>
        {
            await handler.HandleAsync(id, ct);
            return Results.Ok();
        })
        .WithName("FinalizeOrder")
        .WithTags("Orders")
        .RequireAuthorization();
    }
}
