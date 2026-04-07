using FluentValidation;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Morsys.Api.Features.Auth.Login;
using Morsys.Api.Features.Orders.ReceiveOrder;
using Morsys.Api.Features.Orders.GetOrders;
using Morsys.Api.Features.Orders.CreateOrder;
using Morsys.Api.Features.Locations.GetLocations;
using Morsys.Api.Features.Orders.GetOrderHistory;
using Morsys.Api.Features.Orders.FinalizeOrder;
using Morsys.Api.Infrastructure.Middleware;
using Morsys.Api.Infrastructure.Persistence;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

// ── Database ───────────────────────────────────────────────────────────────
builder.Services.AddDbContext<MorsysDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// ── ASP.NET Core Identity ──────────────────────────────────────────────────
builder.Services.AddIdentity<IdentityUser, IdentityRole>(options =>
{
    options.Password.RequireDigit = true;
    options.Password.RequiredLength = 8;
    options.Password.RequireNonAlphanumeric = true;
    options.Password.RequireUppercase = true;
    options.User.RequireUniqueEmail = true;
})
.AddEntityFrameworkStores<MorsysDbContext>()
.AddDefaultTokenProviders();

// ── JWT Bearer Authentication ──────────────────────────────────────────────
var jwtKey = builder.Configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key not configured");
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
        ValidateIssuer = true,
        ValidIssuer = jwtIssuer,
        ValidateAudience = true,
        ValidAudience = jwtAudience,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddAuthorization();

// ── HTTP Context Accessor (for audit Actor) ────────────────────────────────
builder.Services.AddHttpContextAccessor();

// ── JSON Options ───────────────────────────────────────────────────────────
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
});

builder.Services.AddLocalization();

// ── Feature Handlers ───────────────────────────────────────────────────────
builder.Services.AddScoped<IValidator<ReceiveOrderRequest>, ReceiveOrderValidator>();
builder.Services.AddScoped<ReceiveOrderHandler>();
builder.Services.AddScoped<Morsys.Api.Features.Orders.GetOrders.GetOrdersHandler>();
builder.Services.AddScoped<IValidator<CreateOrderRequest>, CreateOrderValidator>();
builder.Services.AddScoped<CreateOrderHandler>();
builder.Services.AddScoped<GetLocationsHandler>();
builder.Services.AddScoped<GetOrderHistoryHandler>();
builder.Services.AddScoped<FinalizeOrderHandler>();
builder.Services.AddScoped<LoginHandler>();

// ── CORS (for Angular dev) ─────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins("http://localhost:4200", "http://localhost:80")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

app.UseMiddleware<ErrorHandlingMiddleware>();

if (app.Environment.IsDevelopment())
    app.MapOpenApi();

app.UseCors();
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();

// ── Health (public) ─────────────────────────────────────────────────────────
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }))
   .WithName("HealthCheck").WithTags("Health")
   .AllowAnonymous();

// ── Auth (public) ─────────────────────────────────────────────────────────
app.MapLoginEndpoint();

// ── Orders (protected) ────────────────────────────────────────────────────
app.MapReceiveOrderEndpoint();
app.MapGetOrdersEndpoint();
app.MapCreateOrderEndpoint();
app.MapGetLocationsEndpoint();
app.MapGetOrderHistoryEndpoint();
app.MapFinalizeOrderEndpoint();

// ── DB Migration + User Seed ──────────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<MorsysDbContext>();
    
    int maxRetries = 5;
    for (int i = 0; i < maxRetries; i++)
    {
        try 
        { 
            await context.Database.MigrateAsync(); 
            break; 
        } 
        catch (Exception ex)
        {
            Console.WriteLine($"[Morsys] DB Migration failed: {ex.Message}. Retrying...");
            if (i == maxRetries - 1) throw;
            await Task.Delay(3000);
        }
    }

    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    await SeedUsersAsync(userManager, roleManager);
}

app.Run();

static async Task SeedUsersAsync(UserManager<IdentityUser> userManager, RoleManager<IdentityRole> roleManager)
{
    string[] roles = ["Admin", "Supervisor", "Operator"];
    foreach (var role in roles)
    {
        if (!await roleManager.RoleExistsAsync(role))
            await roleManager.CreateAsync(new IdentityRole(role));
    }

    var seeds = new[]
    {
        (Email: "admin@morsys.com",    UserName: "admin",      Password: "Admin@Morsys2024!",   Role: "Admin"),
        (Email: "sup@morsys.com",      UserName: "supervisor",  Password: "Sup@Morsys2024!",     Role: "Supervisor"),
        (Email: "op@morsys.com",       UserName: "operator",    Password: "Op@Morsys2024!",      Role: "Operator")
    };

    foreach (var (email, userName, password, role) in seeds)
    {
        if (await userManager.FindByEmailAsync(email) is null)
        {
            var user = new IdentityUser { UserName = userName, Email = email, EmailConfirmed = true };
            var result = await userManager.CreateAsync(user, password);
            if (result.Succeeded)
                await userManager.AddToRoleAsync(user, role);
        }
    }
}

public partial class Program { }