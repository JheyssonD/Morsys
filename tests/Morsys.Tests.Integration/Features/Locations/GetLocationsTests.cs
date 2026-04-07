using System.Net;
using System.Net.Http.Json;
using Morsys.Api.Features.Locations.GetLocations;
using Morsys.Api.Features.Orders.CreateOrder;
using Morsys.Api.Features.Orders.ReceiveOrder;
using Morsys.Api.Infrastructure.Persistence.Entities;
using Xunit;

namespace Morsys.Tests.Integration.Features.Locations;

public class GetLocationsTests : IClassFixture<MorsysApiFactory>
{
    private readonly HttpClient _client;

    public GetLocationsTests(MorsysApiFactory factory)
    {
        _client = factory.CreateClient();
    }

    // Helper: create an order, receive it at a location, then return the location code used
    private async Task SeedLocationAsync(string locationCode)
    {
        // Create order
        var createReq = new CreateOrderRequest("Location Seed Product", 1, OrderPriority.Low);
        var createRes = await _client.PostAsJsonAsync("/api/orders", createReq);
        createRes.EnsureSuccessStatusCode();
        var created = await createRes.Content.ReadFromJsonAsync<CreateOrderResponse>();

        // Receive it at the target location — id goes in the route, LocationCode in body
        var receiveReq = new ReceiveOrderRequest(locationCode);
        var receiveRes = await _client.PostAsJsonAsync($"/api/orders/{created!.Id}/receive", receiveReq);
        receiveRes.EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task GetLocations_AfterSeed_ShouldReturnAtLeastSeededCodes()
    {
        // Arrange — ensure A1 and B1 exist via Receive flow
        await SeedLocationAsync("A1");
        await SeedLocationAsync("B1");

        // Act
        var response = await _client.GetAsync("/api/locations");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var locations = await response.Content.ReadFromJsonAsync<List<GetLocationsResponse>>();
        Assert.NotNull(locations);
        Assert.True(locations.Count >= 2, $"Expected at least 2 locations, got {locations.Count}");

        var codes = locations.Select(l => l.Code).ToHashSet();
        Assert.Contains("A1", codes);
        Assert.Contains("B1", codes);
    }

    [Fact]
    public async Task GetLocations_ShouldNotReturnDuplicateCodes()
    {
        // Seed same location twice (upsert must be idempotent)
        await SeedLocationAsync("C1");
        await SeedLocationAsync("C1");

        var response = await _client.GetAsync("/api/locations");
        var locations = await response.Content.ReadFromJsonAsync<List<GetLocationsResponse>>();

        var codes = locations!.Select(l => l.Code).ToList();
        var distinctCount = codes.Distinct().Count();
        Assert.Equal(distinctCount, codes.Count);
    }
}
