using Microsoft.EntityFrameworkCore;
using PersonelYonetimAPI.Models;

namespace PersonelYonetimAPI.Data
{
    // DbContext sınıfından miras alarak bunun bir veritabanı köprüsü olduğunu belirtiyoruz
    public class AppDbContext : DbContext
    {
        // Dışarıdan verilecek ayarları (hangi sunucuya bağlanılacağı gibi) içeri alır
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        // Veritabanındaki "Users" tablosunu temsil ettiğini söylüyoruz
        public DbSet<User> Users { get; set; }
        public DbSet<Department> Departments { get; set; }
    }
}