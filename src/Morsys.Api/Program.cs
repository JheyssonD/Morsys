using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Morsys.Api.Features.Orders.ReceiveOrder;
using Morsys.Api.Features.Orders.GetOrders;
using Morsys.Api.Features.Orders.CreateOrder;
using Morsys.Api.Features.Locations.GetLocations;
using Morsys.Api.Features.Orders.GetOrderHistory;
using Morsys.Api.Features.Orders.FinalizeOrder;
using Morsys.Api.Infrastructure.Middleware;
using Morsys.Api.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

builder.Services.AddDbContext<MorsysDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
});

builder.Services.AddLocalization();

builder.Services.AddScoped<IValidator<ReceiveOrderRequest>, ReceiveOrderValidator>();
builder.Services.AddScoped<ReceiveOrderHandler>();
builder.Services.AddScoped<Morsys.Api.Features.Orders.GetOrders.GetOrdersHandler>();
builder.Services.AddScoped<IValidator<CreateOrderRequest>, CreateOrderValidator>();
builder.Services.AddScoped<CreateOrderHandler>();
builder.Services.AddScoped<GetLocationsHandler>();

builder.Services.AddScoped<GetOrderHistoryHandler>();
builder.Services.AddScoped<FinalizeOrderHandler>();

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
app.MapCreateOrderEndpoint();
app.MapGetLocationsEndpoint();
app.MapGetOrderHistoryEndpoint();
app.MapFinalizeOrderEndpoint();

using (var scope = app.Services.CreateScope())
{
    var _context = scope.ServiceProvider.GetRequiredService<MorsysDbContext>();
    try 
    {
        _context.Database.EnsureCreated();
    }
    catch (Microsoft.Data.SqlClient.SqlException)
    {
        // Suppress 1801 (DB Already Exists) caused by Docker ephemeral concurrency
    }
}

app.Run();

public partial class Program { }