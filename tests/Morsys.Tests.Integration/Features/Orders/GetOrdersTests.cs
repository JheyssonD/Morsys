using System.Net;
using System.Net.Http.Json;
using Morsys.Api.Features.Orders.CreateOrder;
using Morsys.Api.Features.Orders.GetOrders;
using Morsys.Api.Infrastructure.Persistence.Entities;
using Xunit;

namespace Morsys.Tests.Integration.Features.Orders;

public class GetOrdersTests : IClassFixture<MorsysApiFactory>
{
    private readonly HttpClient _client;

    public GetOrdersTests(MorsysApiFactory factory)
    {
        _client = factory.CreateClient();
    }

    // Helper: create N orders and return their IDs
    private async Task<List<Guid>> SeedOrdersAsync(int count)
    {
        var ids = new List<Guid>();
        for (int i = 1; i <= count; i++)
        {
            var request = new CreateOrderRequest(
                $"Product Seed #{i:D2}",
                i,
                OrderPriority.Medium,
                null,
                $"LOT-{i:D4}",
                null,
                $"Customer {i}",
                null);

            var response = await _client.PostAsJsonAsync("/api/orders", request);
            response.EnsureSuccessStatusCode();
            var result = await response.Content.ReadFromJsonAsync<CreateOrderResponse>();
            ids.Add(result!.Id);
        }
        return ids;
    }

    [Fact]
    public async Task GetOrders_WithPageSize5_ShouldReturn5ItemsAndCorrectTotal()
    {
        // Arrange — seed 15 orders
        await SeedOrdersAsync(15);

        // Act — request first page of 5
        var response = await _client.GetAsync("/api/orders?skip=0&take=5");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<PaginatedList<GetOrdersResponse>>();
        Assert.NotNull(result);
        Assert.Equal(5, result.Data.Count());
        Assert.True(result.Total >= 15, $"Expected totalCount >= 15, got {result.Total}");
    }

    [Fact]
    public async Task GetOrders_Page2_ShouldReturnDifferentItemsThanPage1()
    {
        // Arrange — ensure at least 10 orders exist
        await SeedOrdersAsync(10);

        // Act
        var page1Response = await _client.GetAsync("/api/orders?skip=0&take=5");
        var page2Response = await _client.GetAsync("/api/orders?skip=5&take=5");

        // Assert
        Assert.Equal(HttpStatusCode.OK, page1Response.StatusCode);
        Assert.Equal(HttpStatusCode.OK, page2Response.StatusCode);

        var page1 = await page1Response.Content.ReadFromJsonAsync<PaginatedList<GetOrdersResponse>>();
        var page2 = await page2Response.Content.ReadFromJsonAsync<PaginatedList<GetOrdersResponse>>();

        var ids1 = page1!.Data.Select(o => o.Id).ToHashSet();
        var ids2 = page2!.Data.Select(o => o.Id).ToHashSet();

        // No ID should appear on both pages
        Assert.Empty(ids1.Intersect(ids2));
    }
}
