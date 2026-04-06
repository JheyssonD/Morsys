namespace Morsys.Api.Infrastructure.Middleware;

public sealed record ApiError(string Code, string Message, IEnumerable<string> Details)
{
    public static ApiError From(string code, string message, IEnumerable<string>? details = null)
        => new(code, message, details ?? []);
}
