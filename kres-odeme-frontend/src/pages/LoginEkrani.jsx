import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

// LOGİN EKRANI
export default function LoginEkrani() {
  // useState: React'te veriyi ekranda canlı tutmaya yarar. 
  // Sen inputa "1" yazdığında React anında bunu algılayıp "sicilNo" değişkenini "1" yapar.
  const [sicilNo, setSicilNo] = useState('');
  const [sifre, setSifre] = useState('');
  const [yukleniyor,setYukleniyor] = useState(false);
  const navigate = useNavigate(); 

  const girisYap = async (e) => {
    // e.preventDefault: Butona basınca sayfanın yenilenmesini durdurur. Yoksa veriler silinir.
    e.preventDefault();
    //dolu bos kontrol
    if (!sicilNo || !sifre) {
      toast.error("Lütfen Sicil No ve Şifreyi girin."); 
      return;
    }

    setYukleniyor(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      const response = await fetch("http://localhost:5242/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json", //json gonderiyoz
        },
         body: JSON.stringify({sicilNo: sicilNo, sifre: sifre}),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("BACKEND CEVABI:", data);

        //gelen mesajı ekrana basıyoz basarılıysa
        toast.success(data.mesaj || data.Mesaj || "giriş başarılı!");

        //ilerde panelde hosgeldin x yazdırmak veya admin paneli acmak istersek diye gelen bilgileri tarayıcı hafızasına sabitliyoz
        localStorage.setItem("kullaniciAdSoyad", data.adSoyad);
        localStorage.setItem("kullaniciRol", data.rol);
        localStorage.setItem("kullaniciId", data.kullaniciId);
        localStorage.setItem("sicilNo", sicilNo);
        navigate("/panel"); //giris basarılıysa panel sayfasına yonlendirir
      }else {
        const errorData = await response.json();
        toast.error(errorData.mesaj || "Hatalı sicil no veya şifre" ); //yanlıssa hata mesajını ekrana bas
      }
    } catch (error) {
      console.error("Giriş hatası:", error);
      toast.error("Backend kapalı");
    }finally {
      setYukleniyor(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-red-600 tracking-wider">ZİRAAT</h1>
        <p className="text-sm font-semibold text-gray-500 tracking-widest mt-1">TEKNOLOJİ</p>
      </div>

      {/* max-w-md: Kutunun maksimum genişliği Medium boyutta (448px) olsun, çok yayılmasın. */}
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md relative mt-4">
        
        {/* absolute -top-12: İkonu kutunun tam 48px yukarısına, dışarıya doğru fırlatır. */}
        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2">
          <div className="w-24 h-24 bg-gray-100 rounded-full border-4 border-white shadow-md flex items-center justify-center">
            <svg className="w-14 h-14 text-gray-400 mt-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path>
            </svg>
          </div>
        </div>

        <form onSubmit={girisYap} className="space-y-6 mt-8">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">SİCİL NO</label>
            <input type="text" value={sicilNo} onChange={(e) => setSicilNo(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">ŞİFRE</label>
            <input type="password" value={sifre} onChange={(e) => setSifre(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none" required />
          </div>
          {/* hover:bg-red-700: Fare üstüne gelince kırmızı tonu bir tık koyulaşır. */}
          <button 
            type="submit"
            disabled={yukleniyor}
            className={`w-full font-bold py-3 px-4 rounded-lg shadow-lg mt-2 transition-colors text-white
              ${yukleniyor 
                ? "bg-red-400 cursor-not-allowed" 
                : "bg-red-600 hover:bg-red-700 cursor-pointer"}`} > {yukleniyor ? "GİRİŞ YAPILIYOR..." : "GİRİŞ YAP"}
          </button>
        </form>
      </div>
    </div>
  );
}