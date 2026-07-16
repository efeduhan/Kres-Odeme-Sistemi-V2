namespace KresOdemeSistemi.API.Models
{
    public class Cocuk
    {
        public int Id {get; set; }
        public string? AdSoyad {get; set; }
        public string? TcNo {get; set; }
        public DateTime DogumTarihi {get; set; }
        
        //cocugun baglı oldugu kullanıcı
        public int KullaniciId {get; set; }
        public Kullanici? Kullanici {get; set; }
        public List<Fatura> Faturalar {get; set; } = new List<Fatura>();
    }
}