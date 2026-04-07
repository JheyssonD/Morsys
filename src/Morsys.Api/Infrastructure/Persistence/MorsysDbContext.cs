using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Morsys.Api.Infrastructure.Persistence.Entities;

namespace Morsys.Api.Infrastructure.Persistence;

public class MorsysDbContext(DbContextOptions<MorsysDbContext> options) : IdentityDbContext<IdentityUser>(options)
{
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<Location> Locations => Set<Location>();
    public DbSet<OrderEvent> OrderEvents => Set<OrderEvent>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder); // Required for Identity tables

        modelBuilder.Entity<Location>(entity =>
        {
            entity.HasKey(l => l.Id);
            entity.Property(l => l.Name).IsRequired().HasMaxLength(100);
            entity.Property(l => l.Code).IsRequired().HasMaxLength(20);
            entity.HasIndex(l => l.Code).IsUnique();

            entity.HasData(
                new Location { Id = Guid.Parse("00000000-0000-0000-0000-000000000001"), Code = "A1", Name = "Dock A - Bay 1" },
                new Location { Id = Guid.Parse("00000000-0000-0000-0000-000000000002"), Code = "A2", Name = "Dock A - Bay 2" },
                new Location { Id = Guid.Parse("00000000-0000-0000-0000-000000000003"), Code = "B1", Name = "Dock B - Bay 1" },
                new Location { Id = Guid.Parse("00000000-0000-0000-0000-000000000004"), Code = "B2", Name = "Dock B - Bay 2" }
            );
        });

        modelBuilder.Entity<Order>(entity =>
        {
            entity.HasKey(o => o.Id);
            entity.Property(o => o.OrderNumber).IsRequired().HasMaxLength(50);
            entity.Property(o => o.ProductName).IsRequired().HasMaxLength(200);
            entity.Property(o => o.Status).HasConversion<string>().HasMaxLength(20);
            entity.Property(o => o.Priority).HasConversion<string>().HasMaxLength(20);
            entity.Property(o => o.LotNumber).HasMaxLength(50);
            entity.Property(o => o.Vendor).HasMaxLength(100);
            entity.Property(o => o.CustomerName).HasMaxLength(100);
            entity.Property(o => o.WeightKg).HasPrecision(18, 2);
            
            entity.HasOne(o => o.Location)
                  .WithMany(l => l.Orders)
                  .HasForeignKey(o => o.LocationId)
                  .OnDelete(DeleteBehavior.Restrict);
            entity.HasMany(o => o.Events)
                  .WithOne(e => e.Order)
                  .HasForeignKey(e => e.OrderId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<OrderEvent>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.EventType).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Description).IsRequired().HasMaxLength(500);
            entity.Property(e => e.Actor).HasMaxLength(256);

            entity.HasIndex(e => e.OrderId).HasDatabaseName("IX_OrderEvents_OrderId");
        });
    }
}


