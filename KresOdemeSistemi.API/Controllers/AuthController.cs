using Microsoft.AspNetCore;
using KresOdemeSistemi.API.Data;
using KresOdemeSistemi.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Http.HttpResults;

namespace KresOdemeSistemi.API.Controllers
{
    //veri donduren bi api oldugunu sisteme soyler
    [ApiController]
    
    //react tarafı bu apiye hangi linkten ulasacak 
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        //veritabanı baglantısının tutulacagı ozel ve sonradan degistirelemez (readonly) degisken
        private readonly AppDbContext _context;

        //constructor: bu controller her cagırıldıgında .net sistemi veritabanı baglantısını oto olarak buraya enjekte eder
        public AuthController(AppDbContext context)
        {
            _context = context;
        }

        //bu metoda tarayıcıdan duz link yazılarak girilemez
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginDto request)
        {
            //kullanıcının gonderdigi sicil no ve sifreyi veritabanındaki kullanıcılar tablosunda arıyoruz
            var kullanici = _context.Kullanicilar
                .SingleOrDefault(k => k.SicilNo == request.SicilNo && k.Sifre == request.Sifre);
            
            //kullanıcı null geldiyse ikisindne biri yanlıs
            if(kullanici == null)
            {
                return Unauthorized(new { mesaj = "Sicil no veya Şifre hatalı!"});
            }

            //kullanıcı null degilse dogru giris
            //girisin admin mi degil mi bakarak reacte farklı mesaj gonderilecek
            if (kullanici.IsAdmin == true)
            {
                //admin icin gonderilecek ozel json verisi
                return Ok(new
                {
                    mesaj = "Admin Girişi Başarılı",
                    kullaniciId = kullanici.Id,
                    adSoyad = kullanici.AdSoyad,
                    rol = "Admin"
                });
            }
            else 
            {
                //normal personel icin json verisi
                return Ok(new
                {
                    mesaj = "Personel Girişi Başarılı",
                    kullaniciId = kullanici.Id,
                    adSoyad = kullanici.AdSoyad,
                    rol = "Kullanici"
                }); 
            }

        }
    }
}