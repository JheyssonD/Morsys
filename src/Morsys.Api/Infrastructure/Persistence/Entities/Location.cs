namespace Morsys.Api.Infrastructure.Persistence.Entities;

public class Location
{
    public Guid Id { get; set; } = Guid.NewGuid(); // PK Técnica
    public required string Code { get; set; }      // "A1", "B1" (Unique Index)
    public required string Name { get; set; }      // "Pasillo Norte"

    public ICollection<Order> Orders { get; init; } = [];
}
