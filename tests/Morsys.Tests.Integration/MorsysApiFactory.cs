using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Morsys.Api.Infrastructure.Persistence;

namespace Morsys.Tests.Integration;

public class MorsysApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<MorsysDbContext>));
            if (descriptor != null)
            {
                services.Remove(descriptor);
            }

            services.AddDbContext<MorsysDbContext>(options =>
            {
                // In a real environment we'd use Testcontainers here, 
                // but since the Docker DB is standard, we point to a test database in the same instance
                options.UseSqlServer("Server=localhost,14333;Database=MorsysDb_Test;User Id=sa;Password=Morsys@Dev2024!;TrustServerCertificate=True;");
            });

            // Ensure DB is created
            var sp = services.BuildServiceProvider();
            using var scope = sp.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<MorsysDbContext>();
            db.Database.EnsureCreated();
        });
    }
}
