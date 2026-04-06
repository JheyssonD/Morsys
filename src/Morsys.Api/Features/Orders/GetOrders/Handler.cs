using Morsys.Api.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Morsys.Api.Features.Orders.GetOrders;

public class GetOrdersHandler
{
    private readonly MorsysDbContext _context;

    public GetOrdersHandler(MorsysDbContext context)
    {
        _context = context;
    }

    public async Task<PaginatedList<GetOrdersResponse>> HandleAsync(GetOrdersRequest request, CancellationToken cancellationToken)
    {
        var query = _context.Orders.OrderByDescending(o => o.CreatedAt);
        
        var total = await query.CountAsync(cancellationToken);
        
        var data = await query
            .Skip(request.Skip)
            .Take(request.Take)
            .Select(o => new GetOrdersResponse(
                o.Id, 
                o.OrderNumber, 
                o.ProductName, 
                o.Quantity, 
                o.Status.ToString(),
                o.Priority.ToString(),
                o.LotNumber,
                o.Vendor,
                o.WeightKg,
                o.CustomerName,
                o.EstimatedDeliveryDate,
                o.CreatedAt))
            .ToListAsync(cancellationToken);

        return new PaginatedList<GetOrdersResponse>(data, total);
    }
}
