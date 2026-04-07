using System.Net;
using System.Net.Http.Json;
using Morsys.Api.Features.Orders.CreateOrder;
using Morsys.Api.Infrastructure.Persistence.Entities;
using Xunit;

namespace Morsys.Tests.Integration.Features.Orders;

public class CreateOrderTests : IClassFixture<MorsysApiFactory>
{
    private readonly MorsysApiFactory _factory;
    private readonly HttpClient _client;

    public CreateOrderTests(MorsysApiFactory factory)
    {
        _factory = factory;
        _client = _factory.CreateClient();
    }

    [Fact]
    public async Task CreateOrder_WithValidData_ShouldReturnCreated()
    {
        // Arrange
        var request = new CreateOrderRequest(
            "Industrial Motor V8", 
            5, 
            OrderPriority.High, 
            "Bosch", 
            "LOT-123", 
            45.5m, 
            "Major Client", 
            DateTime.UtcNow.AddDays(7));

        // Act
        var response = await _client.PostAsJsonAsync("/api/orders", request);

        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<CreateOrderResponse>();
        Assert.NotNull(result);
        Assert.NotEqual(Guid.Empty, result.Id);
    }

    [Fact]
    public async Task CreateOrder_WithRandomGeneratorPayload_ShouldParseEnumAndReturnCreated()
    {
        // Arrange: Mimics the exact Angular UI Random Order payload using String Enum
        var payload = new
        {
            productName = "Bujías Set Test",
            quantity = 65,
            priority = "Medium",
            vendor = "Siemens Logistics",
            lotNumber = "LOT-5809",
            customerName = "Cliente Demo VIP",
            weightKg = 35.91
            // Intentionally missing EstimatedDeliveryDate
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/orders", payload);

        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<CreateOrderResponse>();
        Assert.NotNull(result);
        Assert.NotEqual(Guid.Empty, result.Id);
    }
}
