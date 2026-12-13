namespace PersonelYonetimAPI.Models
{
    // Sınıf adının SQL'deki tablo adıyla (Users) eşleşmesi için Entity Framework bunu çoğul yapar, 
    // ama biz tekil (User) olarak tanımlarız.
    public class User
    {
        public int Id { get; set; }
        public string AdSoyad { get; set; } = string.Empty;
        public string KullaniciAdi { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string SifreHash { get; set; } = string.Empty;
        public string Rol { get; set; } = "Personel";
        public bool AktifMi { get; set; } = true;
        public DateTime OlusturulmaTarihi { get; set; } = DateTime.Now;
    }

}