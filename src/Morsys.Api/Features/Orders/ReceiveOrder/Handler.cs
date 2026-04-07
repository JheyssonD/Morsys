using Microsoft.EntityFrameworkCore;
using Morsys.Api.Infrastructure.Persistence;
using Morsys.Api.Infrastructure.Persistence.Entities;
using Morsys.Api.Infrastructure.Exceptions;

namespace Morsys.Api.Features.Orders.ReceiveOrder;

public class ReceiveOrderHandler(MorsysDbContext context, IHttpContextAccessor httpContextAccessor)
{
    public async Task HandleAsync(Guid orderId, ReceiveOrderRequest request, CancellationToken cancellationToken)
    {
        var actor = httpContextAccessor.HttpContext?.User?.Identity?.Name ?? "System";

        var order = await context.Orders.FirstOrDefaultAsync(o => o.Id == orderId, cancellationToken)
            ?? throw new KeyNotFoundException("Order not found.");

        if (order.Status != OrderStatus.Created)
            throw new BusinessException("INVALID_TRANSITION", "Solo se pueden recibir órdenes en estado 'Created'");

        using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);

        var location = await context.Locations.FirstOrDefaultAsync(l => l.Code == request.LocationCode, cancellationToken);
        if (location == null)
        {
            location = new Location { Id = Guid.NewGuid(), Code = request.LocationCode, Name = $"Nueva Zona - {request.LocationCode}" };
            context.Locations.Add(location);
        }

        order.Status = OrderStatus.InProgress;
        order.LocationId = location.Id;
        order.ReceivedAt = DateTime.UtcNow;

        context.OrderEvents.Add(new OrderEvent
        {
            Id = Guid.NewGuid(),
            OrderId = orderId,
            EventType = "Received",
            Description = $"Order received at location {location.Name}",
            Metadata = $"LocationCode:{location.Code}",
            Actor = actor,
            OccurredAt = DateTime.UtcNow
        });

        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
