using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KresOdemeSistemi.API.Data;
using KresOdemeSistemi.API.Models;

namespace KresOdemeSistemi.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]

    public class CocukController : ControllerBase
    {
        private readonly AppDbContext _context;
        public CocukController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("listele/{kullaniciId}")]
        public async Task<IActionResult> CocuklariGetir(int kullaniciId)
        {
            var cocuklar = await _context.Cocuklar
                .Where(c => c.KullaniciId == kullaniciId)
                .Select(c => new { c.Id, c.AdSoyad, c.DogumTarihi })
                .ToListAsync();
            return Ok(cocuklar);
        }
        
    }
}