using Microsoft.EntityFrameworkCore;
using Morsys.Api.Infrastructure.Persistence.Entities;

namespace Morsys.Api.Infrastructure.Persistence;

public class MorsysDbContext(DbContextOptions<MorsysDbContext> options) : DbContext(options)
{
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<Location> Locations => Set<Location>();
    public DbSet<OrderEvent> OrderEvents => Set<OrderEvent>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Order>(entity =>
        {
            entity.HasKey(o => o.Id);
            entity.Property(o => o.OrderNumber).IsRequired().HasMaxLength(50);
            entity.Property(o => o.ProductName).IsRequired().HasMaxLength(200);
            entity.Property(o => o.Status).HasConversion<string>();
            entity.HasOne(o => o.Location)
                  .WithMany(l => l.Orders)
                  .HasForeignKey(o => o.LocationId)
                  .OnDelete(DeleteBehavior.Restrict);
            entity.HasMany(o => o.Events)
                  .WithOne(e => e.Order)
                  .HasForeignKey(e => e.OrderId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Location>(entity =>
        {
            entity.HasKey(l => l.Id);
            entity.Property(l => l.Name).IsRequired().HasMaxLength(100);
            entity.Property(l => l.Code).IsRequired().HasMaxLength(20);
            entity.HasIndex(l => l.Code).IsUnique();
        });

        modelBuilder.Entity<OrderEvent>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.EventType).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Description).IsRequired().HasMaxLength(500);
            // Append-only: no updates allowed at the DB level via owned navigation
        });
    }
}
