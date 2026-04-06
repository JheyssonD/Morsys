namespace Morsys.Api.Infrastructure.Persistence.Entities;

public class Location
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string Name { get; set; }
    public required string Code { get; set; }

    public ICollection<Order> Orders { get; init; } = [];
}
