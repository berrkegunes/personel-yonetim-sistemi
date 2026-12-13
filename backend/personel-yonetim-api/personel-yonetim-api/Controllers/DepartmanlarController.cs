using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonelYonetimAPI.Data;
using PersonelYonetimAPI.Models;
using System.Linq;

namespace PersonelYonetimAPI.Controllers
{
    [Authorize] // Güvenlik duvarımızı buraya da ekliyoruz
    [Route("api/[controller]")]
    [ApiController]
    public class DepartmanlarController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DepartmanlarController(AppDbContext context)
        {
            _context = context;
        }

        // 1. TÜM DEPARTMANLARI LİSTELE (Read)
        [HttpGet]
        public IActionResult TumDepartmanlariGetir()
        {
            var departmanlar = _context.Departments.OrderBy(d => d.Ad).ToList();
            return Ok(departmanlar);
        }

        // 2. YENİ DEPARTMAN EKLE (Create)
        [HttpPost]
        public IActionResult DepartmanEkle([FromBody] DepartmanRequest istek)
        {
            if (string.IsNullOrWhiteSpace(istek.Ad))
            {
                return BadRequest(new { Mesaj = "Departman adı boş olamaz!" });
            }

            var yeniDepartman = new Department
            {
                Ad = istek.Ad
            };

            _context.Departments.Add(yeniDepartman);
            _context.SaveChanges();

            return Ok(new { Mesaj = "Departman başarıyla eklendi." });
        }

        // 3. DEPARTMAN GÜNCELLE (Update)
        [HttpPut("{id}")]
        public IActionResult DepartmanGuncelle(int id, [FromBody] DepartmanRequest istek)
        {
            var guncellenecekDepartman = _context.Departments.FirstOrDefault(d => d.Id == id);

            if (guncellenecekDepartman == null)
            {
                return NotFound(new { Mesaj = "Güncellenecek departman bulunamadı." });
            }

            guncellenecekDepartman.Ad = istek.Ad;
            _context.SaveChanges();

            return Ok(new { Mesaj = "Departman başarıyla güncellendi." });
        }

        // 4. DEPARTMAN SİL (Delete)
        [HttpDelete("{id}")]
        public IActionResult DepartmanSil(int id)
        {
            var silinecekDepartman = _context.Departments.FirstOrDefault(d => d.Id == id);

            if (silinecekDepartman == null)
            {
                return NotFound(new { Mesaj = "Silinecek departman bulunamadı." });
            }

            _context.Departments.Remove(silinecekDepartman);
            _context.SaveChanges();

            return Ok(new { Mesaj = "Departman başarıyla silindi." });
        }

        // 5. TEK BİR DEPARTMANI GETİR (Read by ID) - API Standartlarını tamamlamak için
        [HttpGet("{id}")]
        public IActionResult DepartmanGetir(int id)
        {
            var departman = _context.Departments.FirstOrDefault(d => d.Id == id);

            if (departman == null)
            {
                return NotFound(new { Mesaj = "Aranan departman bulunamadı." });
            }

            return Ok(departman);
        }

    }
}