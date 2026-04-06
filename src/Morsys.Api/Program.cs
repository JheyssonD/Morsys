using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Morsys.Api.Features.Orders.ReceiveOrder;
using Morsys.Api.Features.Orders.GetOrders;
using Morsys.Api.Infrastructure.Middleware;
using Morsys.Api.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

builder.Services.AddDbContext<MorsysDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IValidator<ReceiveOrderRequest>, ReceiveOrderValidator>();
builder.Services.AddScoped<ReceiveOrderHandler>();
builder.Services.AddScoped<Morsys.Api.Features.Orders.GetOrders.GetOrdersHandler>();

var app = builder.Build();

app.UseMiddleware<ErrorHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }))
   .WithName("HealthCheck")
   .WithTags("Health");

app.MapReceiveOrderEndpoint();
app.MapGetOrdersEndpoint();

app.Run();

public partial class Program { }