using Microsoft.EntityFrameworkCore;
using Morsys.Api.Infrastructure.Exceptions;
using Morsys.Api.Infrastructure.Persistence;
using Morsys.Api.Infrastructure.Persistence.Entities;

namespace Morsys.Api.Features.Orders.FinalizeOrder;

public class FinalizeOrderHandler(MorsysDbContext context, IHttpContextAccessor httpContextAccessor)
{
    public async Task HandleAsync(Guid orderId, CancellationToken ct)
    {
        var actor = httpContextAccessor.HttpContext?.User?.Identity?.Name ?? "System";

        var order = await context.Orders
            .FirstOrDefaultAsync(o => o.Id == orderId, ct)
            ?? throw new KeyNotFoundException("Order not found.");

        if (order.Status != OrderStatus.InProgress)
            throw new BusinessException("INVALID_TRANSITION", "Solo se pueden finalizar órdenes en estado 'InProgress'");

        using var transaction = await context.Database.BeginTransactionAsync(ct);

        order.Status = OrderStatus.Completed;

        context.OrderEvents.Add(new OrderEvent
        {
            Id = Guid.NewGuid(),
            OrderId = orderId,
            EventType = "Finalized",
            Description = "Order delivery finalized",
            Actor = actor,
            OccurredAt = DateTime.UtcNow
        });

        await context.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
    }
}
