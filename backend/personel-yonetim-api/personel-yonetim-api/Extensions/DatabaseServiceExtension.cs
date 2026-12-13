using Microsoft.EntityFrameworkCore;
using PersonelYonetimAPI.Data;

namespace PersonelYonetimAPI.Extensions
{
    public static class DatabaseServiceExtension
    {
        public static void AddDatabaseConfig(this IServiceCollection services, IConfiguration configuration)
        {
            // appsettings.json içindeki o uzun SQL bağlantı metnini alıyoruz
            var connectionString = configuration.GetConnectionString("DefaultConnection");

            // Sistemi AppDbContext köprüsüyle ve SQL Server ile tanıştırıyoruz
            services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(connectionString));
        }
    }
}