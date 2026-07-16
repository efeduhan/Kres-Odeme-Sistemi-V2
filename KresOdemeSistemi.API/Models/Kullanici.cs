namespace KresOdemeSistemi.API.Models
{
    public class Kullanici
    {
        public int Id {get; set; }
        public string SicilNo {get; set; } = string.Empty;
        public string Sifre {get; set; } = string.Empty;
        public string AdSoyad {get; set; } = string.Empty;
        public bool IsAdmin {get; set; }
        public bool AktifMi {get; set; } = true;
        public DateTime KayitTarihi {get; set; } = DateTime.Now;
        public string? TcNo {get; set; }

        //tablo baglantıları
        public List<Cocuk> Cocuklar {get; set; } = new List<Cocuk>();
        public List<Fatura> Faturalar {get; set; } =new List<Fatura>();

    }
}