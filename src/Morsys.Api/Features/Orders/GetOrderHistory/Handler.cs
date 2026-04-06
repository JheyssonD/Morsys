using Microsoft.EntityFrameworkCore;
using Morsys.Api.Infrastructure.Persistence;
using Morsys.Api.Infrastructure.Persistence.Entities;

namespace Morsys.Api.Features.Orders.GetOrderHistory;

public class GetOrderHistoryHandler(MorsysDbContext context)
{
    public async Task<OrderHistoryResponse> HandleAsync(Guid orderId, CancellationToken ct)
    {
        var order = await context.Orders
            .AsNoTracking()
            .FirstOrDefaultAsync(o => o.Id == orderId, ct)
            ?? throw new KeyNotFoundException("Order not found.");

        var events = await context.OrderEvents
            .AsNoTracking()
            .Where(e => e.OrderId == orderId)
            .OrderByDescending(e => e.OccurredAt)
            .Select(e => new OrderHistoryItem(
                e.EventType,
                e.OccurredAt,
                e.Description,
                e.Metadata))
            .ToListAsync(ct);

        return new OrderHistoryResponse(orderId, events);
    }
}
