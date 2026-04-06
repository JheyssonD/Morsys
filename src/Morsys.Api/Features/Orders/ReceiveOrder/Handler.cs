using Microsoft.EntityFrameworkCore;
using Morsys.Api.Infrastructure.Persistence;
using Morsys.Api.Infrastructure.Persistence.Entities;

namespace Morsys.Api.Features.Orders.ReceiveOrder;

public class ReceiveOrderHandler(MorsysDbContext context)
{
    public async Task HandleAsync(Guid orderId, ReceiveOrderRequest request, CancellationToken cancellationToken)
    {
        var order = await context.Orders.FirstOrDefaultAsync(o => o.Id == orderId, cancellationToken)
            ?? throw new KeyNotFoundException("Order not found.");

        if (order.Status != OrderStatus.Created)
        {
            throw new InvalidOperationException("Order is not in Created status.");
        }

        var location = await context.Locations.FirstOrDefaultAsync(l => l.Code == request.LocationCode, cancellationToken)
            ?? throw new KeyNotFoundException("Location not found.");

        using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);

        order.Status = OrderStatus.InProgress;
        order.LocationId = location.Id;
        order.ReceivedAt = DateTime.UtcNow;

        context.OrderEvents.Add(new OrderEvent
        {
            OrderId = order.Id,
            EventType = "Received",
            Description = "Order received at location.",
            Metadata = $"{{\"LocationCode\": \"{request.LocationCode}\"}}"
        });

        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
