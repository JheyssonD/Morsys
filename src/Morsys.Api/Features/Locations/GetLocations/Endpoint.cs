namespace Morsys.Api.Features.Locations.GetLocations;

public static class Endpoint
{
    public static void MapGetLocationsEndpoint(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/locations", async (GetLocationsHandler handler, CancellationToken ct) =>
        {
            var result = await handler.HandleAsync(ct);
            return Results.Ok(result);
        })
        .WithName("GetLocations")
        .WithTags("Locations")
        .RequireAuthorization();
    }
}
