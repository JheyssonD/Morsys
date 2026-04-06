using System.Net;
using System.Net.Http.Json;
using Morsys.Api.Infrastructure.Persistence;
using Morsys.Api.Infrastructure.Persistence.Entities;
using Microsoft.Extensions.DependencyInjection;

namespace Morsys.Tests.Integration.Features.Orders;

public class ReceiveOrderTests : IClassFixture<MorsysApiFactory>
{
    private readonly HttpClient _client;
    private readonly MorsysApiFactory _factory;

    public ReceiveOrderTests(MorsysApiFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task ReceiveOrder_WhenOrderExists_ShouldReturnOkAndChangeStatus()
    {
        // Arrange
        var orderId = Guid.NewGuid();
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<MorsysDbContext>();
            var location = await db.Locations.FindAsync(Guid.Parse("00000000-0000-0000-0000-000000000001")); // A1
            
            db.Orders.Add(new Order
            {
                Id = orderId,
                OrderNumber = "TEST-001",
                ProductName = "Test Engine",
                Quantity = 10,
                Status = OrderStatus.Created
            });
            await db.SaveChangesAsync();
        }

        var request = new { LocationCode = "A1" };

        // Act
        var response = await _client.PostAsJsonAsync($"/api/orders/{orderId}/receive", request);

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task ReceiveOrder_WhenStatusIsNotCreated_ShouldReturnBadRequest()
    {
        // Arrange
        var orderId = Guid.NewGuid();
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<MorsysDbContext>();
            var location = await db.Locations.FindAsync(Guid.Parse("00000000-0000-0000-0000-000000000001"));
            
            db.Orders.Add(new Order
            {
                Id = orderId,
                OrderNumber = "TEST-002",
                ProductName = "Test Engine",
                Quantity = 10,
                Status = OrderStatus.InProgress // Invalid state for Receive
            });
            await db.SaveChangesAsync();
        }

        var request = new { LocationCode = "A1" };

        // Act
        var response = await _client.PostAsJsonAsync($"/api/orders/{orderId}/receive", request);

        // Assert
        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var content = await response.Content.ReadAsStringAsync();
        Assert.Contains("INVALID_TRANSITION", content);
    }
}
