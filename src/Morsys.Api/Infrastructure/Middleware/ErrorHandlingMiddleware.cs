using System.Net;
using System.Text.Json;
using Microsoft.Extensions.Localization;
using Morsys.Api.Infrastructure.Exceptions;

namespace Morsys.Api.Infrastructure.Middleware;

public sealed class ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger, IStringLocalizer<ErrorHandlingMiddleware> localizer)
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

    private async Task WriteErrorAsync(HttpContext context, Exception exception)
    {
        var (statusCode, error) = exception switch
        {
            BusinessException be => (
                HttpStatusCode.Conflict,
                ApiError.From(be.ErrorCode, localizer[be.ErrorCode].ResourceNotFound ? be.Message : localizer[be.ErrorCode].Value)),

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
