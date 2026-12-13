using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonelYonetimAPI.Data;
using System.Linq;

namespace PersonelYonetimAPI.Controllers
{
    [Authorize] // Bu istatistikleri de sadece giriş yapmış (Token'ı olan) kişiler görebilir
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("ozet")]
        public IActionResult GetDashboardOzet()
        {
            // Veritabanındaki satırları tek tek sayıyoruz (Count)
            var toplamPersonel = _context.Users.Count();

            // İçine şart yazarak sadece AktifMi sütunu True/False olanları sayıyoruz
            var aktifPersonel = _context.Users.Count(u => u.AktifMi == true);
            var pasifPersonel = _context.Users.Count(u => u.AktifMi == false);

            // Departman tablosu şuan SQL'de boş bile olsa hata vermez, bize 0 döndürür
            var departmanSayisi = _context.Departments.Count();

            // Tüm bu sayıları paketleyip tek seferde React'e (Frontend'e) gönderiyoruz
            return Ok(new
            {
                ToplamPersonel = toplamPersonel,
                AktifPersonel = aktifPersonel,
                PasifPersonel = pasifPersonel,
                DepartmanSayisi = departmanSayisi
            });
        }
    }
}