using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KresOdemeSistemi.API.Models 
{
    public class Fatura
    {
        [Key]
        public int Id { get; set; }
        public int FaturaDonemAy { get; set; }
        public int FaturaDonemYil { get; set; }
        
        // C#'ın null korkusunu yenmek için string.Empty
        public string FaturaNo { get; set; } = string.Empty;
        
        [Column(TypeName = "decimal(18,2)")]
        public decimal Tutar { get; set; }
        
        public DateTime FaturaTarihi { get; set; }
        
        public string Vkn { get; set; } = string.Empty;
        
        public string SirketUnvani { get; set; } = string.Empty;
        
        public string KaydedilenDosyaAdi { get; set; } = string.Empty;
        
        public DateTime SistemeYuklenmeTarihi { get; set; } = DateTime.Now; 

        //foreign keys
        public int KullaniciId {get; set; }
        public Kullanici? Kullanici {get; set; }
        public int CocukId {get; set; }
        public Cocuk? Cocuk {get; set; }
        
        public int OnayDurumu {get; set; } = 0;     //O: onay bekliyo 1: onaylandı 2: reddedildi 3: oto onay ocr (bunu sonrası icin yapcam)
        public string? RetNedeni {get; set; }
        public int? OnaylayanAdminId {get; set; }   
        public DateTime? IslemTarihi {get; set; }
    }
}