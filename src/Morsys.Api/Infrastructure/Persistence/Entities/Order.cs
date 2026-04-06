namespace Morsys.Api.Infrastructure.Persistence.Entities;

public class Order
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string OrderNumber { get; set; }
    public OrderStatus Status { get; set; } = OrderStatus.Created;
    public required string ProductName { get; set; }
    public int Quantity { get; set; }
    public OrderPriority Priority { get; set; } = OrderPriority.Medium;
    public string? LotNumber { get; set; }
    public string? Vendor { get; set; }
    public decimal? WeightKg { get; set; }
    public string? CustomerName { get; set; }
    public DateTime? EstimatedDeliveryDate { get; set; }

    public Guid? LocationId { get; set; }
    public Location? Location { get; set; }

    public DateTime CreatedAt { get; init; } = DateTime.UtcNow;
    public DateTime? ReceivedAt { get; set; }

    public ICollection<OrderEvent> Events { get; init; } = [];
}
