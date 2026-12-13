namespace PersonelYonetimAPI.Models
{
    public class ProfilGuncelleRequest
    {
        public string AdSoyad { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }

    public class SifreDegistirRequest
    {
        public string EskiSifre { get; set; } = string.Empty;
        public string YeniSifre { get; set; } = string.Empty;
    }
}