using Microsoft.EntityFrameworkCore;
using KresOdemeSistemi.API.Data;

// .NET'in web uygulaması olusturucu motorunu baslatıyoruz
var builder = WebApplication.CreateBuilder(args);

// CORS hizmetini sisteme tanıtıyoruz ki aşağıda kullanabilelim
builder.Services.AddCors();

// API'ın reacttan gelen istekleri anlayabilmesi icin controller destegi
builder.Services.AddControllers();

// veritabanı köprümüzü (AppDbContext) sisteme tanıtıyoruz.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer("Server=localhost;Database=KresOdemeSistemi;Trusted_Connection=True;TrustServerCertificate=True;"));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

// cors hatası almamak icin her yerden gelen isteklere izin veriyoruz.
// v2'de burası guncellenecek sadece react adresine izin verecek sekilde olacak
app.UseCors(policy => policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());

// Uploads klasörünü tarayıcıya (React'e) açıyoruz
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(
        Path.Combine(Directory.GetCurrentDirectory(), "Uploads")),
    RequestPath = "/Uploads"
});


app.MapControllers();

app.Run();