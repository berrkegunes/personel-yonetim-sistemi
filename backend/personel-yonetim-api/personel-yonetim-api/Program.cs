using PersonelYonetimAPI.Data;
using PersonelYonetimAPI.Extensions;
using PersonelYonetimAPI.Models;

var builder = WebApplication.CreateBuilder(args);

// --- 1. SERVİS KAYITLARI ---
builder.Services.AddControllers();

// YENİ VE TEMİZ CORS AYARI: React projelerinin (hem test hem IIS) API'ye erişebilmesi için tek politika
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactPolitikasi", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Kendi yazdığımız özel genişletme metotlarını çağırıyoruz!
builder.Services.AddJwtConfig(builder.Configuration);
builder.Services.AddSwaggerConfig();
builder.Services.AddDatabaseConfig(builder.Configuration);

var app = builder.Build();

// --- 2. MIDDLEWARE KULLANIMLARI (Trafik Polisi) ---
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// TEMİZLENMİŞ VE SIRALANMIŞ BORU HATTI (PIPELINE)
// 1. Önce kimin geldiğine (CORS) bakıyoruz
app.UseCors("ReactPolitikasi");

// 2. Gelen kişinin kimliğini (Token) doğruluyoruz
app.UseAuthentication();

// 3. Kimliği doğrulanan kişinin yetkisi (Admin/Personel) var mı diye bakıyoruz
app.UseAuthorization();

app.MapControllers();

// --- 3. İLK KURULUM (SEED DATA) ---
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    // Veritabanında hiç Admin rolünde biri var mı diye bakıyoruz
    bool adminVarMi = context.Users.Any(u => u.Rol == "Admin");

    if (!adminVarMi)
    {
        // Eğer yoksa, sistemin "İlk Kurucu" Admin'ini biz kodla yaratıyoruz
        var ilkAdmin = new User
        {
            AdSoyad = "NodeX Sistem Yöneticisi",
            KullaniciAdi = "sysadmin",
            Email = "admin@nodex.com",
            // Şifreyi yine Hash'leyerek kaydediyoruz!
            SifreHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
            Rol = "Admin",
            AktifMi = true,
            OlusturulmaTarihi = DateTime.Now
        };

        context.Users.Add(ilkAdmin);
        context.SaveChanges();
    }
}

app.Run();