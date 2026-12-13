namespace PersonelYonetimAPI.Models
{
    // Axios'tan gelecek olan JSON paketinin şablonu
    public class LoginRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Sifre { get; set; } = string.Empty;
    }
}