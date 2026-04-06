using Microsoft.EntityFrameworkCore;
using Morsys.Api.Infrastructure.Persistence;

namespace Morsys.Api.Features.Locations.GetLocations;

public class GetLocationsHandler
{
    private readonly MorsysDbContext _context;

    public GetLocationsHandler(MorsysDbContext context)
    {
        _context = context;
    }

    public async Task<List<GetLocationsResponse>> HandleAsync(CancellationToken cancellationToken)
    {
        return await _context.Locations
            .OrderBy(l => l.Code)
            .Select(l => new GetLocationsResponse(l.Code, l.Name))
            .ToListAsync(cancellationToken);
    }
}
