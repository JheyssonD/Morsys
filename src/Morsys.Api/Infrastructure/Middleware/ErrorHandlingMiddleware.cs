using System.Net;
using System.Text.Json;

namespace Morsys.Api.Infrastructure.Middleware;

public sealed class ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception on {Method} {Path}", 
                context.Request.Method, context.Request.Path);

            await WriteErrorAsync(context, ex);
        }
    }

    private static async Task WriteErrorAsync(HttpContext context, Exception exception)
    {
        var (statusCode, error) = exception switch
        {
            BadHttpRequestException => (
                HttpStatusCode.BadRequest,
                ApiError.From("BAD_REQUEST", exception.Message)),

            KeyNotFoundException => (
                HttpStatusCode.NotFound,
                ApiError.From("NOT_FOUND", exception.Message)),

            InvalidOperationException => (
                HttpStatusCode.Conflict,
                ApiError.From("CONFLICT", exception.Message)),

            _ => (
                HttpStatusCode.InternalServerError,
                ApiError.From("INTERNAL_ERROR", "An unexpected error occurred."))
        };

        context.Response.StatusCode = (int)statusCode;
        context.Response.ContentType = "application/json";

        var json = JsonSerializer.Serialize(error, JsonOptions);
        await context.Response.WriteAsync(json);
    }
}
