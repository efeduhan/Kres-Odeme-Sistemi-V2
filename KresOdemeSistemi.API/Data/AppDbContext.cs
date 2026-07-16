using Microsoft.EntityFrameworkCore;
using KresOdemeSistemi.API.Models;



namespace KresOdemeSistemi.API.Data
{
    public class AppDbContext : DbContext
    {
        //Program.csden baglantı ayarlarını almak icin kurucu metod
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        //C# kullanıcı modelimizi sqldeki kullanıcılar tablosuna baglıyoruz
        public DbSet<Kullanici> Kullanicilar {get; set; }
        public DbSet<Fatura> Faturalar { get; set; }
        public DbSet<Cocuk> Cocuklar {get; set; }

         protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            //kullanıcı silmediginde faturaları oto silmesin cascade kapalı
            modelBuilder.Entity<Fatura>()
                .HasOne(f => f.Kullanici)
                .WithMany(k => k.Faturalar)
                .HasForeignKey(f => f.KullaniciId)
                .OnDelete(DeleteBehavior.Restrict);

            //cocuk silindiginde faturaları oto silmesin cascasde kapalı
            modelBuilder.Entity<Fatura>()
                .HasOne(f => f.Cocuk)
                .WithMany(c => c.Faturalar)
                .HasForeignKey(f => f.CocukId)
                .OnDelete(DeleteBehavior.Restrict);

        }
        
    }

   
    
}

