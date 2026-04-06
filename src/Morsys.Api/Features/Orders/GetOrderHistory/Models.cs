using Morsys.Api.Infrastructure.Persistence.Entities;

namespace Morsys.Api.Features.Orders.GetOrderHistory;

public record OrderHistoryItem(
    string EventType, 
    DateTime Timestamp, 
    string Description, 
    string? Metadata);

public record OrderHistoryResponse(
    Guid OrderId,
    List<OrderHistoryItem> Events);
