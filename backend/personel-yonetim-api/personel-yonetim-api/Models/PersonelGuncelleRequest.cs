namespace PersonelYonetimAPI.Models
{
    //react'ten gelecek güüncelleme verilerini karşılayacak şablon
    public class PersonelGuncelleRequest
    {
        public string AdSoyad { get; set; } = string.Empty;
        public string Email {  get; set; } = string.Empty;
        public string Rol { get; set; } = string.Empty;

    }
}