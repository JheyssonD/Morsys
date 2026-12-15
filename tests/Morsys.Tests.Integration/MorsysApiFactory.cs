using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System.Security.Claims;
using System.Text.Encodings.Web;
using Morsys.Api.Infrastructure.Persistence;
using Xunit;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace Morsys.Tests.Integration;

// ── Test Auth Handler — always returns authenticated "test-user" ──────────
public class TestAuthHandler(IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger, UrlEncoder encoder)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.Name, "test-admin"),
            new Claim(ClaimTypes.Email, "admin@morsys.com"),
            new Claim(ClaimTypes.Role, "Admin")
        };
        var identity = new ClaimsIdentity(claims, "Test");
        var principal = new ClaimsPrincipal(identity);
        var ticket = new AuthenticationTicket(principal, "Test");
        return Task.FromResult(AuthenticateResult.Success(ticket));
    }
}

// ── API Factory ───────────────────────────────────────────────────────────
public class MorsysApiFactory : WebApplicationFactory<Program>
{
    private static bool _databaseInitialized;
    private static readonly object _lock = new object();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            // Replace production DB with the test DB
            var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<MorsysDbContext>));
            if (descriptor != null) services.Remove(descriptor);

            var connectionString = Environment.GetEnvironmentVariable("MORSYS_TEST_CONNECTION")
                ?? "Server=localhost,14333;Database=MorsysDb_Test;User Id=sa;Password=Morsys@Dev2024!;TrustServerCertificate=True;";

            services.AddDbContext<MorsysDbContext>(options =>
                options.UseSqlServer(connectionString));

            // Ensure DB schema is created with latest migrations exactly once
            var sp = services.BuildServiceProvider();
            using var scope = sp.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<MorsysDbContext>();
            
            lock (_lock)
            {
                if (!_databaseInitialized)
                {
                    db.Database.EnsureDeleted();
                    db.Database.Migrate();
                    _databaseInitialized = true;
                }
            }
        });

        // Use ConfigureTestServices to override auth after Program.cs registers it
        builder.ConfigureTestServices(services =>
        {
            services.AddAuthentication("Test")
                .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>("Test", _ => { });

            services.PostConfigure<AuthenticationOptions>(options =>
            {
                options.DefaultAuthenticateScheme = "Test";
                options.DefaultChallengeScheme = "Test";
                options.DefaultScheme = "Test";
            });

            services.AddAuthorization(options =>
                options.DefaultPolicy = new AuthorizationPolicyBuilder("Test")
                    .RequireAuthenticatedUser()
                    .Build());
        });
    }
}
