using Microsoft.AspNetCore.Mvc;
using BCrypt.Net;
using PersonelYonetimAPI.Data;
using PersonelYonetimAPI.Models;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace PersonelYonetimAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(AppDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("register")]
        public IActionResult KayitOl(string adSoyad, string kullaniciAdi, string email, string sifre)
        {
            string guvenliSifre = BCrypt.Net.BCrypt.HashPassword(sifre);

            var yeniKullanici = new User
            {
                AdSoyad = adSoyad,
                KullaniciAdi = kullaniciAdi,
                Email = email,
                SifreHash = guvenliSifre,
                Rol = "Personel",
                AktifMi = true,
                OlusturulmaTarihi = DateTime.Now
            };

            _context.Users.Add(yeniKullanici);
            _context.SaveChanges();

            return Ok(new { Mesaj = "Kullanıcı başarıyla veritabanına kaydedildi!" });
        }

        // --- YENİ EKLENEN LOGİN (GİRİŞ YAP) METODU ---
        [HttpPost("login")]
        public IActionResult GirisYap([FromBody] LoginRequest istek)
        {
            // 1. Kullanıcıyı Veritabanında Bulma (Artık "istek.Email" olarak alıyoruz)
            var kullanici = _context.Users.FirstOrDefault(u => u.Email == istek.Email);

            if (kullanici == null)
            {
                return BadRequest(new { Mesaj = "Böyle bir kullanıcı bulunamadı." });
            }

            // 2. Şifre Doğrulama (Artık "istek.Sifre" olarak alıyoruz)
            bool sifreDogruMu = BCrypt.Net.BCrypt.Verify(istek.Sifre, kullanici.SifreHash);

            if (!sifreDogruMu)
            {
                return BadRequest(new { Mesaj = "Hatalı şifre girdiniz." });
            }

            // 3. JWT TOKEN ÜRETİM AŞAMASI (Şifre doğruysa buraya geçer)
            // appsettings.json içindeki gizli anahtarımızı byte dizisine çeviriyoruz
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            // Token'ın içine koyacağımız ufak kimlik bilgileri (Claims)
            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, kullanici.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, kullanici.Email),
                new Claim("Rol", kullanici.Rol), // Kullanıcının yetkisi
                new Claim(ClaimTypes.Role, kullanici.Rol)
            };

            // Token'ın kurallarını (Kim üretti, kime üretti, ne zaman süresi bitecek) belirliyoruz
            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(2), // 2 saat geçerli olsun
                signingCredentials: credentials);

            // Token'ı metin (string) formatına çeviriyoruz
            var uretilenToken = new JwtSecurityTokenHandler().WriteToken(token);

            // 4. Token'ı Kullanıcıya (Arayüze) Gönderme
            return Ok(new
            {
                Mesaj = "Giriş Başarılı!",
                Token = uretilenToken
            });
        }
    }
}