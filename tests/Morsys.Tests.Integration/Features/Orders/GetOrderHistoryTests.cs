using System.Net;
using System.Net.Http.Json;
using Morsys.Api.Infrastructure.Persistence;
using Morsys.Api.Infrastructure.Persistence.Entities;
using Microsoft.Extensions.DependencyInjection;
using Morsys.Api.Features.Orders.GetOrderHistory;

namespace Morsys.Tests.Integration.Features.Orders;

public class GetOrderHistoryTests : IClassFixture<MorsysApiFactory>
{
    private readonly HttpClient _client;
    private readonly MorsysApiFactory _factory;

    public GetOrderHistoryTests(MorsysApiFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetOrderHistory_WhenOrderHasEvents_ShouldReturnTimeline()
    {
        // Arrange
        var orderId = Guid.NewGuid();
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<MorsysDbContext>();
            
            var order = new Order
            {
                Id = orderId,
                OrderNumber = "HIST-001",
                ProductName = "Test History",
                Quantity = 5,
                Status = OrderStatus.Created
            };
            db.Orders.Add(order);
            
            db.OrderEvents.Add(new OrderEvent
            {
                OrderId = orderId,
                EventType = "Created",
                Description = "Order created manually",
                OccurredAt = DateTime.UtcNow.AddMinutes(-10)
            });
            
            db.OrderEvents.Add(new OrderEvent
            {
                OrderId = orderId,
                EventType = "Received",
                Description = "Order received at location",
                Metadata = "LocationCode: A1",
                OccurredAt = DateTime.UtcNow
            });
            
            await db.SaveChangesAsync();
        }

        // Act
        var response = await _client.GetAsync($"/api/orders/{orderId}/history");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<OrderHistoryResponse>();
        Assert.NotNull(result);
        Assert.Equal(orderId, result.OrderId);
        Assert.Equal(2, result.Events.Count);
        Assert.Equal("Received", result.Events[0].EventType); // recent first
        Assert.Equal("Created", result.Events[1].EventType);
    }
}
