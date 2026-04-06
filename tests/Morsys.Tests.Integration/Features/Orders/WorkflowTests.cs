using System.Net;
using System.Net.Http.Json;
using Morsys.Api.Infrastructure.Persistence;
using Morsys.Api.Infrastructure.Persistence.Entities;
using Microsoft.Extensions.DependencyInjection;
using Morsys.Api.Features.Orders.GetOrderHistory;

namespace Morsys.Tests.Integration.Features.Orders;

public class WorkflowTests : IClassFixture<MorsysApiFactory>
{
    private readonly HttpClient _client;
    private readonly MorsysApiFactory _factory;

    public WorkflowTests(MorsysApiFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task CompleteWorkflow_FromCreatedToCompleted_ShouldYieldFullAuditAndCorrectState()
    {
        var orderId = Guid.NewGuid();
        
        // 1. Arrange - Setup Created Order
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<MorsysDbContext>();
            var location = await db.Locations.FindAsync(Guid.Parse("00000000-0000-0000-0000-000000000001"));
            
            db.Orders.Add(new Order
            {
                Id = orderId,
                OrderNumber = "WF-001",
                ProductName = "Workflow Engine",
                Quantity = 1,
                Status = OrderStatus.Created
            });
            
            db.OrderEvents.Add(new OrderEvent
            {
                Id = Guid.NewGuid(),
                OrderId = orderId,
                EventType = "Created",
                Description = "Order manually created.",
                OccurredAt = DateTime.UtcNow
            });
            await db.SaveChangesAsync();
        }

        // 2. Try Finalize early (State Guard check)
        var earlyFinalizeResponse = await _client.PostAsync($"/api/orders/{orderId}/finalize", null);
        Assert.Equal(HttpStatusCode.Conflict, earlyFinalizeResponse.StatusCode);

        // 3. Receive Order
        var receiveRequest = new { LocationCode = "A1" };
        var receiveResponse = await _client.PostAsJsonAsync($"/api/orders/{orderId}/receive", receiveRequest);
        var contentReceive = await receiveResponse.Content.ReadAsStringAsync();
        Assert.True(receiveResponse.IsSuccessStatusCode, contentReceive);

        // 4. Finalize Order
        var finalizeResponse = await _client.PostAsync($"/api/orders/{orderId}/finalize", null);
        var finalizeContent = await finalizeResponse.Content.ReadAsStringAsync();
        Assert.True(finalizeResponse.IsSuccessStatusCode, finalizeContent);

        // 5. Verify History
        var historyResponse = await _client.GetAsync($"/api/orders/{orderId}/history");
        Assert.Equal(HttpStatusCode.OK, historyResponse.StatusCode);
        
        var history = await historyResponse.Content.ReadFromJsonAsync<OrderHistoryResponse>();
        Assert.NotNull(history);
        Assert.Equal(3, history.Events.Count);
        
        // Order is descending created -> received -> finalized
        Assert.Equal("Finalized", history.Events[0].EventType);
        Assert.Equal("Received", history.Events[1].EventType);
        Assert.Equal("Created", history.Events[2].EventType);
    }
}
