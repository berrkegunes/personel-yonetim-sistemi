using System.ComponentModel.DataAnnotations.Schema; // Bu kütüphaneyi ekledik

namespace PersonelYonetimAPI.Models
{
    public class Department
    {
        public int Id { get; set; }

        // SQL'deki "Name" sütununu, C#'taki "Ad" değişkenine bağlıyoruz
        [Column("DepartmanAdi")]
        public string Ad { get; set; } = string.Empty;
    }
}