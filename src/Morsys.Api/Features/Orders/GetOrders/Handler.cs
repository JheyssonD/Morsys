using Morsys.Api.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Morsys.Api.Features.Orders.GetOrders;

public record GetOrdersResponse(Guid Id, string OrderNumber, string ProductName, int Quantity, string Status, DateTime CreatedAt);

public class GetOrdersHandler
{
    private readonly MorsysDbContext _context;

    public GetOrdersHandler(MorsysDbContext context)
    {
        _context = context;
    }

    public async Task<List<GetOrdersResponse>> HandleAsync(CancellationToken cancellationToken)
    {
        return await _context.Orders
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new GetOrdersResponse(o.Id, o.OrderNumber, o.ProductName, o.Quantity, o.Status.ToString(), o.CreatedAt))
            .ToListAsync(cancellationToken);
    }
}
