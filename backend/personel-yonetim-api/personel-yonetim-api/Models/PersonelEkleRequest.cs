namespace PersonelYonetimAPI.Models
{
    //react'ten gelecek yeni personel form verilerini karşılayacak şablon
    public class PersonelEkleRequest
    {
        public string AdSoyad { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Sifre {  get; set; } = string.Empty;            
        public string Rol {  get; set; } = "Personel";
    }
}