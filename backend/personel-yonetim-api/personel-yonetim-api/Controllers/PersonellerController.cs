using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonelYonetimAPI.Data;
using PersonelYonetimAPI.Models;
using System.Linq;
using System;

namespace PersonelYonetimAPI.Controllers
{
    // Sisteme giriş yapmamış (Token'ı olmayan) hiç kimse bu sınıfa erişemez
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class PersonellerController : ControllerBase
    {
        private readonly AppDbContext _context;

        public PersonellerController(AppDbContext context)
        {
            _context = context;
        }

        // 1. GELİŞMİŞ LİSTELEME (Sayfalama, Arama, Filtreleme, Sıralama)
        // Her yetki grubu (Admin veya Personel) listeyi görebilir
        [HttpGet]
        public IActionResult TumPersonelleriGetir(
            [FromQuery] string arama = "",
            [FromQuery] string aktiflik = "hepsi", // "hepsi", "aktif", "pasif"
            [FromQuery] string siralama = "ad_asc", // "ad_asc", "ad_desc"
            [FromQuery] int sayfa = 1,
            [FromQuery] int sayfaBoyutu = 5) // Sayfa başı kaç kişi gösterilecek
        {
            // 1. Temel Sorguyu Başlat
            var sorgu = _context.Users.AsQueryable();

            // 2. ARAMA (Search)
            if (!string.IsNullOrEmpty(arama))
            {
                sorgu = sorgu.Where(u => u.AdSoyad.Contains(arama) || u.Email.Contains(arama));
            }

            // 3. AKTİF/PASİF FİLTRESİ
            if (aktiflik == "aktif")
            {
                sorgu = sorgu.Where(u => u.AktifMi == true);
            }
            else if (aktiflik == "pasif")
            {
                sorgu = sorgu.Where(u => u.AktifMi == false);
            }

            // 4. SIRALAMA (Sorting)
            if (siralama == "ad_desc")
            {
                sorgu = sorgu.OrderByDescending(u => u.AdSoyad);
            }
            else
            {
                sorgu = sorgu.OrderBy(u => u.AdSoyad);
            }

            // 5. SAYFALAMA (Pagination) İşlemleri
            var toplamKayit = sorgu.Count();
            var toplamSayfa = (int)Math.Ceiling((double)toplamKayit / sayfaBoyutu);

            // Veritabanından sadece istenen sayfanın verilerini çek ve paketle
            var personeller = sorgu
                .Skip((sayfa - 1) * sayfaBoyutu)
                .Take(sayfaBoyutu)
                .Select(k => new
                {
                    Id = k.Id,
                    AdSoyad = k.AdSoyad,
                    Email = k.Email,
                    Rol = k.Rol,
                    AktifMi = k.AktifMi,
                    OlusturulmaTarihi = k.OlusturulmaTarihi
                }).ToList();

            // React tarafına hem verileri hem de sayfa matematiğini gönderiyoruz
            return Ok(new
            {
                Veriler = personeller,
                Sayfalama = new
                {
                    MevcutSayfa = sayfa,
                    ToplamSayfa = toplamSayfa,
                    ToplamKayit = toplamKayit,
                    SayfaBoyutu = sayfaBoyutu
                }
            });
        }

        // 2. YENİ PERSONEL EKLEME (Create) UÇ NOKTASI
        // Sadece Admin rolüne sahip kullanıcılar bu işlemi yapabilir
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public IActionResult YeniPersonelEkle([FromBody] PersonelEkleRequest istek)
        {
            var emailKullanimdaMi = _context.Users.Any(u => u.Email == istek.Email);
            if (emailKullanimdaMi)
            {
                return BadRequest(new { Mesaj = "Bu e-posta adresi zaten kullanılıyor!" });
            }

            string guvenliSifre = BCrypt.Net.BCrypt.HashPassword(istek.Sifre);

            var yeniKullanici = new User
            {
                AdSoyad = istek.AdSoyad,
                KullaniciAdi = istek.Email.Split('@')[0],
                Email = istek.Email,
                SifreHash = guvenliSifre,
                Rol = istek.Rol,
                AktifMi = true,
                OlusturulmaTarihi = DateTime.Now
            };

            _context.Users.Add(yeniKullanici);
            _context.SaveChanges();

            return Ok(new { Mesaj = "Yeni personel başarıyla sisteme eklendi!" });
        }

        // 3. PERSONEL SİLME (Delete) UÇ NOKTASI
        // Sadece Admin rolüne sahip kullanıcılar bu işlemi yapabilir
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public IActionResult PersonelSil(int id)
        {
            var silinecekKullanici = _context.Users.FirstOrDefault(u => u.Id == id);

            if (silinecekKullanici == null)
            {
                return NotFound(new { Mesaj = "Silinmek istenen personel bulunamadı." });
            }

            // YENİ İŞ KURALI: En az 1 Admin kalma şartı
            if (silinecekKullanici.Rol == "Admin")
            {
                var adminSayisi = _context.Users.Count(u => u.Rol == "Admin");
                if (adminSayisi <= 1)
                {
                    // Eğer 1 veya daha az admin varsa, silme işlemini durdur ve Hata (400) dön!
                    return BadRequest(new { Mesaj = "Sistemde en az 1 Admin bulunmalıdır. Son Admin hesabını silemezsiniz!" });
                }
            }

            _context.Users.Remove(silinecekKullanici);
            _context.SaveChanges();

            return Ok(new { Mesaj = "Personel başarıyla sistemden silindi." });
        }

        // 4. PERSONEL GÜNCELLEME (Update) UÇ NOKTASI
        // Sadece Admin rolüne sahip kullanıcılar bu işlemi yapabilir
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public IActionResult PersonelGuncelle(int id, [FromBody] PersonelGuncelleRequest istek)
        {
            var guncellenecekKullanici = _context.Users.FirstOrDefault(u => u.Id == id);

            if (guncellenecekKullanici == null)
            {
                return NotFound(new { Mesaj = "Güncellenecek personel bulunamadı." });
            }

            var emailBaskasindaVarMi = _context.Users.Any(u => u.Email == istek.Email && u.Id != id);
            if (emailBaskasindaVarMi)
            {
                return BadRequest(new { Mesaj = "Bu e-posta adresi başka bir personel tarafından kullanılıyor!" });
            }

            guncellenecekKullanici.AdSoyad = istek.AdSoyad;
            guncellenecekKullanici.Email = istek.Email;
            guncellenecekKullanici.Rol = istek.Rol;

            _context.SaveChanges();

            return Ok(new { Mesaj = "Personel bilgileri başarıyla güncellendi." });
        }

        // 5. TEK BİR PERSONELİN DETAYINI GETİRME (Read - Single)
        // Her yetki grubu (Admin veya Personel) detayı görebilir
        [HttpGet("{id}")]
        public IActionResult PersonelDetayGetir(int id)
        {
            var personel = _context.Users
                .Select(k => new
                {
                    Id = k.Id,
                    AdSoyad = k.AdSoyad,
                    Email = k.Email,
                    Rol = k.Rol,
                    AktifMi = k.AktifMi,
                    OlusturulmaTarihi = k.OlusturulmaTarihi
                })
                .FirstOrDefault(u => u.Id == id);

            if (personel == null)
            {
                return NotFound(new { Mesaj = "Aranan personel bulunamadı." });
            }

            return Ok(personel);
        }
    }
}