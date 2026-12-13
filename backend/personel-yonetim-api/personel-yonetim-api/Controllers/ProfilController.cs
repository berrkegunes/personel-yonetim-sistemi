using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonelYonetimAPI.Data;
using PersonelYonetimAPI.Models;
using System.Linq;
using System.Security.Claims; // Token içindeki bilgileri okumak için gerekli

namespace PersonelYonetimAPI.Controllers
{
    [Authorize] // Sadece giriş yapmış kişiler profiline erişebilir
    [Route("api/[controller]")]
    [ApiController]
    public class ProfilController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProfilController(AppDbContext context)
        {
            _context = context;
        }

        // Token içinden giriş yapan kullanıcının ID'sini çıkaran yardımcı metod
        private int GetAktifKullaniciId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (idClaim != null && int.TryParse(idClaim.Value, out int id))
            {
                return id;
            }
            return 0;
        }

        // 1. PROFİL BİLGİLERİNİ GETİR
        [HttpGet]
        public IActionResult ProfilimiGetir()
        {
            int kullaniciId = GetAktifKullaniciId();
            var kullanici = _context.Users
                .Select(k => new { k.Id, k.AdSoyad, k.Email, k.Rol, k.OlusturulmaTarihi })
                .FirstOrDefault(u => u.Id == kullaniciId);

            if (kullanici == null) return NotFound(new { Mesaj = "Kullanıcı bulunamadı." });

            return Ok(kullanici);
        }

        // 2. PROFİL BİLGİLERİNİ GÜNCELLE
        [HttpPut("guncelle")]
        public IActionResult ProfilGuncelle([FromBody] ProfilGuncelleRequest istek)
        {
            int kullaniciId = GetAktifKullaniciId();
            var kullanici = _context.Users.FirstOrDefault(u => u.Id == kullaniciId);

            if (kullanici == null) return NotFound(new { Mesaj = "Kullanıcı bulunamadı." });

            // E-posta başka birinde var mı kontrolü
            var emailBaskasindaVarMi = _context.Users.Any(u => u.Email == istek.Email && u.Id != kullaniciId);
            if (emailBaskasindaVarMi) return BadRequest(new { Mesaj = "Bu e-posta adresi kullanımda!" });

            kullanici.AdSoyad = istek.AdSoyad;
            kullanici.Email = istek.Email;
            _context.SaveChanges();

            return Ok(new { Mesaj = "Profil bilgileriniz başarıyla güncellendi." });
        }

        // 3. ŞİFRE DEĞİŞTİR
        [HttpPut("sifre-degistir")]
        public IActionResult SifreDegistir([FromBody] SifreDegistirRequest istek)
        {
            int kullaniciId = GetAktifKullaniciId();
            var kullanici = _context.Users.FirstOrDefault(u => u.Id == kullaniciId);

            if (kullanici == null) return NotFound(new { Mesaj = "Kullanıcı bulunamadı." });

            // Eski şifre doğru mu kontrol et
            bool eskiSifreDogruMu = BCrypt.Net.BCrypt.Verify(istek.EskiSifre, kullanici.SifreHash);
            if (!eskiSifreDogruMu) return BadRequest(new { Mesaj = "Mevcut şifrenizi yanlış girdiniz!" });

            // Yeni şifreyi Hashle ve kaydet
            kullanici.SifreHash = BCrypt.Net.BCrypt.HashPassword(istek.YeniSifre);
            _context.SaveChanges();

            return Ok(new { Mesaj = "Şifreniz başarıyla değiştirildi." });
        }
    }
}