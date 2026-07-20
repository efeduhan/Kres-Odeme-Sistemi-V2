using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using KresOdemeSistemi.API.Data; 
using KresOdemeSistemi.API.Models;
using Microsoft.EntityFrameworkCore;
using System.IO;
using Tesseract;
using System.Text.RegularExpressions;
using System.Net.Http;
using System.Text.Json;

namespace KresOdemeSistemi.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FaturaController : ControllerBase
    {
        private readonly AppDbContext _context;

        public FaturaController(AppDbContext context)
        {
            _context = context;
        }

        // ---   ASIL DOSYA YÜKLEME VE KAYDETME FONKSİYONU (YANLIŞLIKLA SİLİNEN KISIM) ---
        [HttpPost("yukle")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> FaturaYukle([FromForm] FaturaYukleDto dto)
        {
            // 1. FİZİKSEL DOSYA KAYIT (Klasöre)
            if (dto.FaturaDosyasi == null || dto.FaturaDosyasi.Length == 0)
            {
                return BadRequest(new { mesaj = "Aga dosya gelmedi!" });
            }

            //ikinci kez yuklemesin kontrolu
            var ayniDonemFaturaVarMi = await _context.Faturalar
                .AnyAsync(f => f.CocukId == dto.CocukId &&
                                f.FaturaDonemAy == dto.FaturaDonemAy &&
                                f.FaturaDonemYil == dto.FaturaDonemYil);
            
            if (ayniDonemFaturaVarMi)
            {
                //varsa hata mesajı gonder
                return BadRequest(new { mesaj = "Bu çocuk için seçilen ay ve yıla ait bir fatura zaten yüklenmiş"});
            }

            var klasorYolu = Path.Combine(Directory.GetCurrentDirectory(), "Uploads");
            if (!Directory.Exists(klasorYolu))
            {
                Directory.CreateDirectory(klasorYolu);
            }

            var benzersizDosyaAdi = Guid.NewGuid().ToString() + "_" + dto.FaturaDosyasi.FileName;
            var tamDosyaYolu = Path.Combine(klasorYolu, benzersizDosyaAdi);

            using (var stream = new FileStream(tamDosyaYolu, FileMode.Create))
            {
                await dto.FaturaDosyasi.CopyToAsync(stream);
            }

            //   SQL VERİTABANI KAYIT
            var yeniFatura = new Fatura
            {
                FaturaNo = dto.FaturaNo ?? string.Empty,
                Tutar = TutariTemizleVeCevir(dto.Tutar),
                FaturaTarihi = DateTime.TryParse(dto.FaturaTarihi, out DateTime tarih) ? tarih : DateTime.Now,
                Vkn = dto.Vkn ?? string.Empty,
                SirketUnvani = dto.SirketUnvani ?? string.Empty,
                KaydedilenDosyaAdi = benzersizDosyaAdi,
                CocukId = dto.CocukId,
                KullaniciId = dto.KullaniciId,
                FaturaDonemAy = dto.FaturaDonemAy,
                FaturaDonemYil = dto.FaturaDonemYil
            };

            _context.Faturalar.Add(yeniFatura);
            await _context.SaveChangesAsync();

            Console.WriteLine($"[SİSTEM] {yeniFatura.FaturaNo} numaralı fatura veritabanına ve harddiske işlendi!");

            return Ok(new { mesaj = "İşlem %100 Başarılı!" });
        }

        // --- YENİ EKLENEN OCR MOTORU FONKSİYONU ---  GEMİNİ DESTEKLİ
        [HttpPost("ocr-oku")]
        public async Task<IActionResult> FaturaOcrOku(IFormFile faturaDosyasi)
        {
            if (faturaDosyasi == null || faturaDosyasi.Length == 0)
                return BadRequest(new { mesaj = "Dosya seçilmedi!" });

            try
            {
                //Tesseract ile metni okuma
                var tempYol = Path.GetTempFileName();
                using (var stream = new FileStream(tempYol, FileMode.Create))
                {
                    await faturaDosyasi.CopyToAsync(stream);
                }

                string tessdataPath = Path.Combine(Directory.GetCurrentDirectory(), "tessdata");
                string okunanMetin = "";

                using (var engine = new TesseractEngine(tessdataPath, "tur", EngineMode.Default))
                {
                    
                    using (var img = Pix.LoadFromFile(tempYol))
                    {
                        using (var page = engine.Process(img))
                        {
                            okunanMetin = page.GetText();
                        }
                    }
                }

                System.IO.File.Delete(tempYol);

                //GOOGLE API
                var apiKey = "API KEY EKLENECEK";
                var url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key={apiKey}";

                //AI PROMPT
                var prompt = $@"
                Aşağıdaki OCR metni bir faturaya veya banka dekontuna aittir. Senden bu metni analiz edip şu bilgileri çıkarmanı istiyorum:
                - vkn (Metindeki 10 veya 11 haneli Vergi veya TC Kimlik Numarası. Bulamazsan boş bırak.)
                - tarih (Fatura tarihini bul. DİKKAT: Etiket 'Fatura Tarihi -Invoice Date' şeklinde İngilizce ile karışık olabilir. 
                Karşısındaki dağınık tarihi bul ve TEMİZLEYİP SADECE 'GG.AA.YYYY' formatına çevir. Örn: '12 / 06 / 2026' değerini alıp '12.06.2026' olarak yaz.)
                - isim (Parayı alan satıcı firmanın TAM unvanını yaz. Asla ilk iki üç kelimeyi alıp kesme, 
                cümlenin sonundaki 'Limited Şirketi', 'A.Ş.' gibi kısımları da dahil et. Örn: 'Amazon Turkey Perakende Hizmetleri Limited Şirketi')
                - faturaNo (DİKKAT: Etiket 'Fatura No -Invoice No' şeklinde olabilir. Bunun yanındaki veya altındaki 16 haneli değeri al, 
                örn: 3002026023745718. ETTN'yi KESİNLİKLE alma!)
                - tutar (Faturadaki en büyük ve nihai 'Ödenecek Tutar -Total Payable Amount' kısmını bul, sadece rakam olarak yaz. Örn: 144,90)

                Eğer bir bilgiyi kesin olarak bulamazsan boş bırak, ASLA UYDURMA.
                SADECE aşağıdaki gibi geçerli bir JSON formatında cevap ver, başına sonuna hiçbir açıklama veya markdown (```json) ekleme:
                {{ ""vkn"": """", ""tarih"": """", ""isim"": """", ""faturaNo"": """", ""tutar"": """" }}

                İşte analiz edilecek metin: {okunanMetin}";

                //API GÖNDERME
                using var client = new HttpClient();
                var requestBody = new
                {
                    contents = new[]
                    {
                        new { parts = new[] { new { text = prompt } } }
                    }
                };

                var jsonContent = new StringContent(System.Text.Json.JsonSerializer.Serialize(requestBody), System.Text.Encoding.UTF8, "application/json");

                //bekleme süresi
                var response = await client.PostAsync(url, jsonContent);
                var responseString = await response.Content.ReadAsStringAsync();

                //gelen cevabı reacte gonderme
                //gelen cevabı reacte gonderme
                // --- GELEN CEVABI KONTROL ETME VE AYRIŞTIRMA ---
                string geminiJson = "";
                if (response.IsSuccessStatusCode)
                {
                    using var doc = System.Text.Json.JsonDocument.Parse(responseString);
                    var textResult = doc.RootElement
                        .GetProperty("candidates")[0]
                        .GetProperty("content")
                        .GetProperty("parts")[0]
                        .GetProperty("text").GetString();
                    
                    geminiJson = textResult?.Trim() ?? "";

                    // 
                    if (geminiJson.StartsWith("```"))
                    {
                        geminiJson = geminiJson.Replace("```json", "").Replace("```", "").Trim();
                    }
                }
                else 
                {
                    // Eğer Google'ın kapısından döndüysek hatayı fırlat
                    return StatusCode(500, new { mesaj = "Google Gemini API'ye bağlanılamadı!", hata = responseString });
                }

                // EĞER YAPAY ZEKA BOŞ DÖNDÜYSE SİSTEMİ ÇÖKERTMESİNİ ENGELLE
                if (string.IsNullOrWhiteSpace(geminiJson))
                {
                    return StatusCode(500, new { mesaj = "Yapay zeka boş cevap döndü. Belgede okunacak metin bulunamamış olabilir." });
                }

                // --- %100 GÜVENLİ JSON OKUMA (ÇÖKME KORUMALI) ---
                try 
                {
                    using var sonucDoc = System.Text.Json.JsonDocument.Parse(geminiJson);
                    var cikanSonuc = sonucDoc.RootElement;

                    return Ok(new
                    {
                        vkn = cikanSonuc.TryGetProperty("vkn", out var vknProp) ? vknProp.GetString() : "",
                        tarih = cikanSonuc.TryGetProperty("tarih", out var tarihProp) ? tarihProp.GetString() : "",
                        isim = cikanSonuc.TryGetProperty("isim", out var isimProp) ? isimProp.GetString() : "",
                        faturaNo = cikanSonuc.TryGetProperty("faturaNo", out var faturaNoProp) ? faturaNoProp.GetString() : "",
                        tutar = TutariTemizleVeCevir(cikanSonuc.TryGetProperty("tutar", out var tutarProp) ? tutarProp.GetString() : ""),
                        hamMetin = okunanMetin
                    });
                }
                catch (Exception jsonHatasi)
                {
                    // Eğer yapay zeka JSON formatını bozduysa, bize ne gönderdiğini göster
                    return StatusCode(500, new { 
                        mesaj = "Yapay zeka JSON formatını bozdu!", 
                        geminiNeDedi = geminiJson,
                        hata = jsonHatasi.Message 
                    });
                }


            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "OCR işlemi sırasında backend patladı.", hata = ex.Message });
            }
        }

        [HttpGet("tum-faturalar")]
        public async Task<IActionResult> TumFaturalariGetir()
        {
            try
            {
                var faturaListesi = await _context.Faturalar
                .Include(f => f.Cocuk) 
                .Include(f => f.Kullanici) 
                .OrderByDescending(f => f.SistemeYuklenmeTarihi) 
                .Select(f => new
                {   
                    id = f.Id,
                    faturaTarihi = f.FaturaTarihi,
                    faturaNo = f.FaturaNo,
                    vkn = f.Vkn,
                    sirketUnvani = f.SirketUnvani,
                    tutar = f.Tutar,
                    kaydedilenDosyaAdi = f.KaydedilenDosyaAdi,
                    retNedeni = f.RetNedeni, 
                    onayDurumu = f.OnayDurumu, 
                    faturaDonemAy = f.FaturaDonemAy,
                    faturaDonemYil = f.FaturaDonemYil,

                    cocukAdSoyad = f.Cocuk != null ? f.Cocuk.AdSoyad : "-",
                    personelAd = f.Kullanici != null ? f.Kullanici.AdSoyad : "-",
                    personelSicilNo = f.Kullanici != null ? f.Kullanici.SicilNo : "-"
                }) 
                .ToListAsync();

                return Ok(faturaListesi);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new {mesaj = "Tüm faturaları çekerken backend patladı", hata = ex.Message});
            }
        }

        [HttpGet("listele/{kullaniciId}")]
        public async Task<IActionResult> FaturalariGetir(int kullaniciId)
        {
            try
            {
                var faturaListesi = await _context.Faturalar
                .Include(f => f.Cocuk) 
                .Include(f => f.Kullanici) 
                .Where(f => f.KullaniciId == kullaniciId)
                .OrderBy(f => f.SistemeYuklenmeTarihi)
                .Select(f => new
                {
                    id = f.Id,
                    faturaTarihi = f.FaturaTarihi,
                    faturaNo = f.FaturaNo,
                    vkn = f.Vkn,
                    sirketUnvani = f.SirketUnvani,
                    tutar = f.Tutar,
                    onayDurumu = f.OnayDurumu,
                    retNedeni = f.RetNedeni,
                    faturaDonemAy = f.FaturaDonemAy,
                    faturaDonemYil = f.FaturaDonemYil,
                    
                    kaydedilenDosyaAdi = f.KaydedilenDosyaAdi,
                    
                    cocukAdSoyad = f.Cocuk != null ? f.Cocuk.AdSoyad : "-",
                    cocukTc = f.Cocuk != null ? f.Cocuk.TcNo : "-",
                    cocukDogumTarihi = f.Cocuk != null ? f.Cocuk.DogumTarihi : (DateTime?)null,
                    
                    personelAd = f.Kullanici != null ? f.Kullanici.AdSoyad : "-",
                    personelSicilNo = f.Kullanici != null ? f.Kullanici.SicilNo : "-",
                    personelTc = f.Kullanici != null && f.Kullanici.TcNo != null ? f.Kullanici.TcNo : "-"
                }) 
                .ToListAsync();

                return Ok(faturaListesi);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new {mesaj = "Verileri çekerken backend patladı", hata = ex.Message});
            }
        }

        [HttpDelete("sil/{id}")]
        public async Task<IActionResult> FaturaSil(int id)
        {
            try
            {
                var fatura = await _context.Faturalar.FindAsync(id);
                if (fatura == null)
                {
                    return NotFound(new { mesaj = "Fatura bulunamadı!"});
                }

                if (fatura.OnayDurumu == 1)
                {
                    return BadRequest(new{mesaj="Onaylanmış bir fatura sistemden silinemez!"});
                }
                
                var dosyaYolu = Path.Combine(Directory.GetCurrentDirectory(), "Uploads", fatura.KaydedilenDosyaAdi);
                if (System.IO.File.Exists(dosyaYolu))
                {
                    System.IO.File.Delete(dosyaYolu);
                }

                _context.Faturalar.Remove(fatura);
                await _context.SaveChangesAsync();
                return Ok(new {mesaj = "Fatura silindi."});
            }
            catch (Exception)
            {
                return StatusCode(500, new { mesaj = "silme işleminde backend patladı."});
            }
        }

        

        [HttpPut("statu-guncelle/{id}/{yeniStatu}")]
        public async Task<IActionResult> StatuGuncelle(int id, int yeniStatu, [FromQuery] int adminId, [FromQuery] string? retNedeni = null)
        {
            try
            {
                var fatura = await _context.Faturalar.FindAsync(id);
                
                if (fatura == null)
                {
                    return NotFound(new { mesaj = "Sistemde böyle bir fatura bulunamadı!" });
                }

                // 1. ZIRH: React'ten gelen ID boş veya sıfırsa işlemi direkt reddet
                if (adminId <= 0)
                {
                    return BadRequest(new { mesaj = "Güvenlik İhlali: Kimlik doğrulanamadı (Geçersiz Admin ID)!" });
                }

                // 2. ZIRH: Faturanın sahibi ile onaylamaya çalışan kişi aynıysa reddet
                if (fatura.KullaniciId == adminId)
                {
                    return BadRequest(new {mesaj = "Güvenlik İhlali: Kendi yüklediğiniz faturaları onaylayamaz veya reddedemezsiniz!"});
                }

                fatura.OnayDurumu = yeniStatu;
                fatura.OnaylayanAdminId = adminId;
                fatura.IslemTarihi = DateTime.Now;

                if (yeniStatu == 2 && !string.IsNullOrEmpty(retNedeni))
                {
                    fatura.RetNedeni = retNedeni;
                }

                await _context.SaveChangesAsync();

                return Ok(new { mesaj = "Fatura statüsü ve detayları başarıyla güncellendi!" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Statü güncellenirken backend patladı.", hata = ex.Message });
            }
        }

        private decimal TutariTemizleVeCevir(string? ocrTutar)
        {
            if (string.IsNullOrWhiteSpace(ocrTutar)) return 0;

            var temizTutar = new string(ocrTutar.Where(c => char.IsDigit(c) || c == ',' || c == '.').ToArray());

            if (temizTutar.Contains(".") && temizTutar.Contains(","))
            {
                temizTutar = temizTutar.Replace(".", "");
            }
            
            temizTutar = temizTutar.Replace(",", ".");
            decimal.TryParse(temizTutar, System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out decimal sonuc);
            
            return sonuc;
        }
    }

    public class FaturaYukleDto
    {
        public IFormFile? FaturaDosyasi { get; set; }
        public string? FaturaNo { get; set; }
        public string? Tutar { get; set; }
        public string? FaturaTarihi { get; set; }
        public string? Vkn { get; set; }
        public string? SirketUnvani { get; set; }
        public int CocukId { get; set; }
        public int KullaniciId {get; set; }
        public int FaturaDonemAy{get; set; }
        public int FaturaDonemYil {get; set; }
    }
}