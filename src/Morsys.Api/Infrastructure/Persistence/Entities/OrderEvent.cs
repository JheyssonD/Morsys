namespace Morsys.Api.Infrastructure.Persistence.Entities;

public class OrderEvent
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public Guid OrderId { get; init; }
    public required string EventType { get; set; }
    public required string Description { get; set; }
    public DateTime OccurredAt { get; init; } = DateTime.UtcNow;
    public string? Metadata { get; set; }

    public Order Order { get; init; } = null!;
}
