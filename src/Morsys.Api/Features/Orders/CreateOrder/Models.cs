using Morsys.Api.Infrastructure.Persistence.Entities;

namespace Morsys.Api.Features.Orders.CreateOrder;

public record CreateOrderRequest(
    string ProductName, 
    int Quantity,
    OrderPriority Priority = OrderPriority.Medium,
    string? LotNumber = null,
    string? Vendor = null,
    decimal? WeightKg = null,
    string? CustomerName = null,
    DateTime? EstimatedDeliveryDate = null
);
public record CreateOrderResponse(Guid Id);
