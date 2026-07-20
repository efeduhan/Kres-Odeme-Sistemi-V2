import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

// BELGE YÜKLEME 
function BelgeYuklemeEkrani() {

  const [secilenDosya, setSecilenDosya] = useState(null); //secilen faturayı hafızada tutuyo
  const fileInputRef = useRef(null); //gizli inputa ulasmak icin tetikci
  const [faturaNo, setFaturaNo] = useState('');
  const [tutar, setTutar] = useState('');
  const [faturaTarihi, setFaturaTarihi] = useState('');
  const [vkn, setVkn] = useState('');
  const [sirketUnvani, setSirketUnvani] = useState('');
  const [faturalar, setFaturalar] = useState([]); //backendden gelen faturaları hafızada tutuyo
  const [gercekCocuklar,setGercekCocuklar] = useState([]);
  const [cocukId, setCocukId] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const navigate = useNavigate();
  const [adSoyad, setAdSoyad] = useState('');
  const [rol, setRol] = useState('');
  const [sicil, setSicil] = useState('');
  const [donemAy, setDonemAy] = useState('');
  const [donemYil, setDonemYil] = useState('');
  const [silinecekId, setSilinecekId] = useState(null);

  useEffect(() => {
    setAdSoyad(localStorage.getItem("kullaniciAdSoyad") || "Bilinmeyen Kullanıcı");
    let gelenRol = localStorage.getItem("kullaniciRol") || "Personel";
    if (gelenRol.toLowerCase() === "kullanici") {
      gelenRol = "Personel";
    }
    setRol(gelenRol);
    setSicil(localStorage.getItem("sicilNo") || "");
  }, []);

  const cikisYap = () => {
    localStorage.clear();
    toast.success("Çıkış yapılıyor...");
    setTimeout(() => {
      navigate("/");
    }, 1500);
  };

  useEffect(() => {
    const aktifKullaniciId = localStorage.getItem("kullaniciId");
    
    // Eğer id yoksa VEYA kelime olarak "undefined" yazıyorsa hiç bulaşma
    if (aktifKullaniciId && aktifKullaniciId !== "undefined") {
      fetch(`http://localhost:5242/api/Cocuk/listele/${aktifKullaniciId}`)
        .then(res => {
            if (!res.ok) throw new Error("Sunucu 400 veya 500 hatası döndü");
            return res.json();
        })
        .then(gelenVeri => {
          // Gelen verinin gerçekten array olup olmadığını garantiye alıyoruz
          if (Array.isArray(gelenVeri)) {
            setGercekCocuklar(gelenVeri);
          } else {
            setGercekCocuklar([]); // Liste değilse boş liste yap ki .map patlamasın
          }
        })
        .catch(err => console.error("Çocukları çekerken hata oldu", err));
    } else {
      console.warn("Geçerli bir kullanıcı ID bulunamadı.");
    }
  }, []);

  const faturalariCek = async () => {
    // Tarayıcı hafızasından kimin giriş yaptığını bul
    const aktifKullaniciId = localStorage.getItem("kullaniciId");

    // Eğer id yoksa veya hatalıysa boşuna backendi yorma, işlemi iptal et
    if (!aktifKullaniciId || aktifKullaniciId === "undefined") {
      console.warn("Geçerli kullanıcı yok, faturalar çekilemedi.");
      return; 
    }

    try {
      // linkin sonuna ID'yi ekle ki C# kimin faturalarını vereceğini bilsin
      const res = await fetch(`http://localhost:5242/api/fatura/listele/${aktifKullaniciId}`);
      
      if (res.ok) {
        const data = await res.json();
        setFaturalar(data);
      } else {
        console.error("Backend faturaları vermeyi reddetti (400/500 hatası).");
      }
    } catch (err) {
      console.error("veriler çekilirken hata:", err);
    }
  };

  useEffect(() => {
    faturalariCek();
  }, []);

  const faturaSil = async () => {
    if (!silinecekId) return; 

    try {
      const response = await fetch(`http://localhost:5242/api/fatura/sil/${silinecekId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Fatura başarıyla silindi!");
        faturalariCek(); 
      } else {
        toast.error("Silme işlemi başarısız oldu.");
      }
    } catch (error) {
      console.error("Silme hatası: ", error);
      toast.error("Backend kapalı veya ulaşılamıyor.");
    } finally {
      setSilinecekId(null); // İşlem bitince modalı kapat
    }
  };

  //butona basınca bu tetiklenecek
  const dosyaSecButonTiklandi = () => {
    fileInputRef.current.click();
  };

  //bilgisayardan dosya secilince calısacak fnksiyon
  const dosyaSecildi = (e) => {
    const dosya = e.target.files[0]; //kullanıcının sectigi ilk dosyayı al
    if (!dosya) return;

    //dosya tip kontrol
    const izinVerilenTipler = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!izinVerilenTipler.includes(dosya.type)) {
      toast.error("Sadece PDF veya Resim yükleyebilirsin!");

      if (fileInputRef.current) fileInputRef.current.value = null;
      setSecilenDosya(null);
      return;
    } 
    
    //boyut kontrol
    const maksBoyut = 10*1024*1024;
    if (dosya.size > maksBoyut) {
      toast.error(`Maksimum 10MB yükleyebilirsiniz. (Seçilen: ${(dosya.size / (1024 * 1024)).toFixed(2)} MB)`);

      //hatalı dosyayı hafızadan sil ve inputtan
      if (fileInputRef.current) fileInputRef.current.value = null;
      setSecilenDosya(null);
      return
    }

    //gecerse hafızaya al
    setSecilenDosya(dosya);
    toast.success("Dosya eklendi, OCR motoru tarıyor...");
    
    // --- YENİ EKLENEN OCR MOTORU BAĞLANTISI ---
    if (dosya.type.startsWith('image/')) {
      const formData = new FormData();
      formData.append("faturaDosyasi", dosya);

      // Backend'deki OCR endpoint'ine resmi yolluyoruz
      fetch("http://localhost:5242/api/fatura/ocr-oku", {
        method: "POST",
        body: formData
      })
      .then(res => {
        if (!res.ok) throw new Error("OCR okunurken backend hata döndü.");
        return res.json();
      })
      .then(veri => {
        // Gelen verileri ekrandaki inputlara basıyoruz
        if (veri.vkn) setVkn(veri.vkn);
        if (veri.tutar) setTutar(String(veri.tutar).replace('.', ','));
        if (veri.faturaNo) setFaturaNo(veri.faturaNo);
        if (veri.tarih) setFaturaTarihi(veri.tarih);
        if (veri.isim) setSirketUnvani(veri.isim);
        
        toast.success("Fatura bilgileri otomatik dolduruldu!");
        console.log("OCR'dan Gelen Ham Metin: ", veri.hamMetin); 
      })
      .catch(err => {
        console.error("OCR hatası:", err);
        toast.error("Yazılar okunamadı, bilgileri manuel girebilirsiniz.");
      });
    } else {
      toast.error("PDF dosyalarında otomatik okuma yapılamaz, otomatik doldurma için resim yükleyin!");
    }
  };

 const sistemeGonder = async () => {
    //dosya secmeden basarsa uyarı bas
    if (!secilenDosya) {
      toast.error("Önce Dosya Yükleyin");
      return;
    }

    if (!donemAy || !donemYil) {
      toast.error("Lütfen fatura dönemini (Ay ve Yıl) doldurun!");
      return;
    }

    const ay = parseInt(donemAy, 10);
    const yil = parseInt(donemYil, 10);
    const guncelYil = new Date().getFullYear();

    if(ay<1 || ay>12) {
      toast.error("Fatura dönemi ayı 1 ile 12 arasında olmalıdır!");
      return;
    }

    //gecmise donuk girilebilir ama ileriye donuk girilemez
    if(yil> guncelYil || yil<2020) {
      toast.error(`Fatura yılı geçerli bir tarih olmalıdır (Min: 2020, Max: ${guncelYil})!`);
      return;
    }

    setYukleniyor(true);

    const formData = new FormData();
    formData.append("faturaDosyasi", secilenDosya);
    formData.append("faturaNo", faturaNo);
    formData.append("tutar", tutar);
    formData.append("faturaTarihi", faturaTarihi);
    formData.append("vkn", vkn);
    formData.append("sirketUnvani", sirketUnvani);
    formData.append("cocukId", cocukId);
    formData.append("kullaniciId", localStorage.getItem("kullaniciId"));
    formData.append("FaturaDonemAy", donemAy);
    formData.append("FaturaDonemYil", donemYil);

    try {
      //yalandan gecikme
      await new Promise((resolve) => setTimeout(resolve, 1000));
      //fetch ile post istegi atıyoz
      const response = await fetch("http://localhost:5242/api/fatura/yukle", {
        method: "POST",
        body: formData,
      });
      
      if (response.ok) {
        toast.success("Fatura başarıyla sisteme yüklendi!");
        
        
        faturalariCek(); 
        
        
        setSecilenDosya(null);
        setFaturaNo('');
        setTutar('');
        setFaturaTarihi('');
        setVkn('');
        setSirketUnvani('');
        setDonemAy('');
        setDonemYil('');
        if (fileInputRef.current) {
          fileInputRef.current.value = null; 
        }

      } else {
        const errorData = await response.json();
        toast.error(errorData.mesaj || "Lütfen fatura bilgilerini girin.");
      }
    } catch(error) {
      console.error("Bağlantı hatası:", error);
      toast.error("Backend kapalı");
    } finally {
      setYukleniyor(false);
    }
  };

console.log("API'DEN GELEN ÇOCUKLAR: ", gercekCocuklar);
// Combobox'tan seçilen id'ye göre çocuğun tüm detaylarını listeden çekiyoruz
  const secilenCocukDetayi = gercekCocuklar.find(c => c.id == cocukId);
  
  const yasHesapla = (dogumTarihiString) => {
    if (!dogumTarihiString) return 0;

    const dogumTarihi = new Date(dogumTarihiString);
    const bugun = new Date;

    let yas = bugun.getFullYear() - dogumTarihi.getFullYear();
    const ayFarki = bugun.getMonth() - dogumTarihi.getMonth();

    //eger bu yılki dogum gunu henuz gelmediyse yası 1 dusur
    if (ayFarki < 0 || (ayFarki === 0 && bugun.getDate() < dogumTarihi.getDate())) {
      yas--;
    }
    return yas;
  };



  return (
    // min-h-screen: Ekran yüksekliğinin tamamını kapla. 
    // bg-gray-100: Arka planı uçuk gri yap ki beyaz kutular (kartlar) öne çıksın.
    <div className="min-h-screen bg-gray-100 flex flex-col">
    <Toaster position="top-center" reverseOrder={false} />
      
      {/* --- ÜST MENÜ (NAVBAR) --- */}
      {/* justify-between: Sol menüler ile sağ profil arasını açarak iki köşeye yaslar. */}
      <div className="bg-white shadow-sm border-b flex justify-between px-8 py-0 h-16">
        
        {/* SOL TARAF: Menü Linkleri */}
        <div className="flex gap-8">
          <div className="text-red-600 font-bold border-b-4 border-red-600 flex items-center cursor-pointer">
            BELGE YÜKLEME
          </div>
         <div 
            onClick={() => navigate('/raporlar')}
            className="text-gray-500 font-semibold hover:text-gray-800 flex items-center cursor-pointer transition-colors">
              RAPORLAR
        </div>
        </div>

        {/* SAĞ TARAF: Kullanıcı Profili ve Çıkış Yap Butonu */}
        <div className="flex items-center gap-4 py-2">
          {/* İsim ve Rol Yazısı (Sağa Dayalı) */}
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-800 leading-tight">{adSoyad}</p>
            
            {/* ROL VE SİCİL NO YAN YANA YAZIYOR */}
            <p className="text-xs text-gray-500 font-medium">
              {rol} <span className="mx-1 text-gray-300">|</span>{sicil}
            </p>
          </div>
          
          <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-lg border border-red-200">
            {adSoyad ? adSoyad.charAt(0).toUpperCase() : "U"}
          </div>

          <button 
            onClick={cikisYap}
            className="ml-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-2 px-4 rounded-lg transition-colors cursor-pointer border border-gray-200 shadow-sm"
          >
            ÇIKIŞ
          </button>
        </div>

      </div>

      {/* --- ANA İÇERİK --- */}
      {/* flex-1: Kalan tüm yüksekliği bu alan doldursun. 
          p-8: Etrafından 32px boşluk bırak. */}
      <div className="p-8 flex-1 flex flex-col gap-6">
        
        {/* ÜST BÖLÜM: Sol (2 Ayrı Kutu) ve Sağ (Şirket Bilgileri) */}
        {/* grid: İçeriği tablo gibi böl. 
            lg:grid-cols-3: Ekranda 3 eşit sütun varmış gibi davran. */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* SOL KISIM: 1. SÜTUN (İki kutuyu alt alta tutan taşıyıcı) */}
          <div className="flex flex-col gap-6">
            
            {/* SOL 1. KUTU: Sadece Fatura Dönemi */}
            {/* bg-white: Kutu beyaz olsun. rounded-xl: Köşeleri yuvarlak olsun (kurumsal yumuşaklık). */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h2 className="font-bold text-gray-800 text-sm mb-3">FATURA DÖNEMİ</h2>
  
            <div className="flex gap-4">
                  {/* AY İNPUTU */}
                  <input 
                  type="text" 
                  maxLength="2"
                  value={donemAy} 
                  onChange={(e) => setDonemAy(e.target.value.replace(/[^0-9]/g, ''))} 
                  placeholder="Ay" 
                  className="border border-gray-300 p-2.5 rounded-lg w-full focus:ring-2 focus:ring-red-500 outline-none text-sm" />
    
                  {/* YIL İNPUTU */}
                <input 
                  type="text"
                  maxLength="4"
                  value={donemYil} 
                  onChange={(e) => setDonemYil(e.target.value.replace(/[^0-9]/g, ''))} 
                  placeholder="Yıl" 
                  className="border border-gray-300 p-2.5 rounded-lg w-full focus:ring-2 focus:ring-red-500 outline-none text-sm" />
                </div>
              </div>
            {/* SOL 2. KUTU: Dosya Yükleme ve Çocuk Combobox */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-4">

            {/* ÇOCUK SEÇİMİ (İsim ve Doğum Tarihi İç İçe) */}
            <select 
              className="border border-gray-300 p-3 rounded-lg w-full focus:ring-2 focus:ring-red-500 outline-none text-sm text-gray-600 cursor-pointer"
              value={cocukId}
              onChange={(e) => setCocukId(e.target.value)}>
              <option value="">Çocuk Seçiniz...</option>
              
              {gercekCocuklar?.map((cocuk) => {
                const yas = yasHesapla(cocuk.dogumTarihi);
                const yasUygunDegil = yas >= 7; // 7 yaş ve üstü ise true döner

                return (
                  <option 
                    key={cocuk.id} 
                    value={cocuk.id} 
                    disabled={yasUygunDegil} // Eğer 7 yaş veya üstüyse seçilemez (pasif) yap
                    className={yasUygunDegil ? "text-gray-400 bg-gray-50" : "text-gray-700"}
                  >
                    {cocuk.adSoyad} {cocuk.dogumTarihi ? `- ${new Date(cocuk.dogumTarihi).toLocaleDateString('tr-TR')}` : ""}
                    {yasUygunDegil ? " (7 Yaş Üstü - Uygun Değil)" : ""}
                  </option>
                );
              })}
            </select>

            {/* BUTONLAR İÇİN TAŞIYICI (Yan Yana - Grid) */}
            <div className="grid grid-cols-2 gap-4">
              
              {/*GİZLİ DOSYA İNPUTU EKRANDA GOZUKMEZ ARKADA İS YAPAR*/}
              <input 
                type="file"
                ref={fileInputRef}
                onChange={dosyaSecildi}
                className="hidden"
                accept="image/*, .pdf" //sadece resim ya da pdf secebeilir istersen ilerde degistir
              />
              
              {/* bg-red-50: Arka planı çok çok uçuk kırmızı/pembe yap. 
                  text-red-700: Yazı koyu kırmızı. */}
              <button 
                onClick={dosyaSecButonTiklandi}
                className="w-full bg-red-50 border border-red-600 text-red-700 font-bold py-3 px-2 rounded-lg hover:bg-red-600 hover:text-white transition-colors flex justify-center items-center gap-2 cursor-pointer truncate text-sm">
                {secilenDosya ? ` ${secilenDosya.name}` : "DOSYA YÜKLE"}
              </button>

              {/*GÖNDER BUTONU */}
              <button
                onClick={sistemeGonder}
                disabled={yukleniyor}
                className={`w-full py-3 rounded text-white font-bold transition-colors 
                  ${yukleniyor ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}>
                    {yukleniyor ? "GÖNDERİLİYOR..." : "GÖNDER"}
              </button>

            </div>
          </div>

        </div>

          {/* SAĞ KISIM: ŞİRKET BİLGİLERİ (2. ve 3. SÜTUN) */}
          {/* lg:col-span-2: Bu kutuya çok özel bir emir! "Sen 3 sütunluk alanın 2 sütununu tek başına kapla, geniş ol" diyoruz. */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 lg:col-span-2">
            <h2 className="font-bold text-gray-800 text-sm mb-4">ŞİRKET BİLGİLERİ</h2>
            
            {/* İçerideki inputları da 3 sütunlu ayrı bir grid sistemine soktuk */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">FATURA NO</label>
                <input type="text" value={faturaNo} onChange={(e) => setFaturaNo(e.target.value)} className="bg-white border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none p-2.5 rounded-lg w-full text-sm text-gray-700" placeholder="Örn: TR12345" />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">TUTAR</label>
                <input type="text" value={tutar} onChange={(e) => setTutar(e.target.value)} className="bg-white border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none p-2.5 rounded-lg w-full text-sm text-gray-700" placeholder="Örn: 1500" />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">FATURA TARİHİ</label>
                <input type="text" value={faturaTarihi} onChange={(e) => setFaturaTarihi(e.target.value)} className="bg-white border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none p-2.5 rounded-lg w-full text-sm text-gray-700"/>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">VKN / TCKN</label>
                <input type="text" value={vkn} onChange={(e) => setVkn(e.target.value)} className="bg-white border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none p-2.5 rounded-lg w-full text-sm text-gray-700" placeholder="Örn: 1234567890" />
              </div>
              
              {/* md:col-span-2: "Şirket Unvanı çok uzundur, o yüzden bu input satırda 2 kutuluk yer kaplasın" */}
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-gray-500 mb-1 block">ŞİRKET UNVANI</label>
                <input type="text" value={sirketUnvani} onChange={(e) => setSirketUnvani(e.target.value)} className="bg-white border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none p-2.5 rounded-lg w-full text-sm text-gray-700" placeholder="Örn: Ziraat Teknoloji A.Ş." />
              </div>
            </div>
          </div>
        </div>

        {/* --- ALT BÖLÜM: VERİ TABLOSU --- */}
        {/* overflow-hidden: Tablonun içindeki yazılar çok uzarsa sağdan soldan taşmasını engeller. */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden">
          <div className="overflow-x-auto">
            {/* table: Standart HTML tablosu. 
                w-full: Tüm genişliği kapla. 
                text-center: ortala. */}
            <table className="w-full text-sm text-center text-gray-600">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200"> 
                <tr>
                  <th className="px-4 py-4 font-bold">PERSONEL SİCİL NO</th>
                  <th className="px-4 py-4 font-bold">PERSONEL AD</th>
                  <th className="px-4 py-4 font-bold">PERSONEL TC/VKN</th>
                  <th className="px-4 py-4 font-bold">ÇOCUK AD SOYAD</th>
                  <th className="px-4 py-4 font-bold">ÇOCUK TC</th>
                  <th className="px-4 py-4 font-bold">DOĞUM TARİHİ</th>
                  <th className="px-4 py-4 font-bold">FATURA DÖNEMİ</th>
                  <th className="px-4 py-4 font-bold">FATURA TARİHİ</th>
                  <th className="px-4 py-4 font-bold">FATURA NO</th>
                  <th className="px-4 py-4 font-bold">ŞİRKET VKN</th>
                  <th className="px-4 py-4 font-bold">ŞİRKET UNVAN</th>
                  <th className="px-4 py-4 font-bold">ÖDENEN TUTAR</th>
                  <th className="px-4 py-4 font-bold">İŞLEM</th>
                </tr>
              </thead>
              <tbody>
                {faturalar.lenth === 0 ? (
                  <tr>
                    <td colSpan="11" className="px-4 py-8 text-center text-gray-500 font-medium">
                      Henüz yüklenmiş fatura bulunamadı.
                    </td>
                  </tr>
                ) : (
                  faturalar.map((fatura) => (
                    <tr key={fatura.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      {/*şimdilik bilgileri kaydetmedigim iicn genel bilgilere - koyuyom*/}
                      <td className="px-4 py-4 font-medium text-gray-800">{fatura.personelSicilNo}</td>
                      <td className="px-4 py-4 font-medium text-gray-700">{fatura.personelAd}</td>
                      <td className="px-4 py-4 text-gray-700">{fatura.personelTc}</td>
                      <td className="px-4 py-4 font-medium text-gray-700">{fatura.cocukAdSoyad}</td>
                      <td className="px-4 py-4 text-gray-700">{fatura.cocukTc}</td>
                      <td className="px-4 py-4 text-gray-700">
                        {fatura.cocukDogumTarihi ? new Date(fatura.cocukDogumTarihi).toLocaleDateString('tr-TR') : "-"}</td>
                      <td className="px-4 py-4 font-bold text-gray-600">{fatura.faturaDonemAy} / {fatura.faturaDonemYil}</td>
                      {/*sqlden gelecek gercek veriler bunlar*/}
                      <td className="px-4 py-4 font-medium text-gray-700">
                        {new Date(fatura.faturaTarihi).toLocaleDateString('tr-TR')}
                      </td>
                      <td className="px-4 py-4 text-gray-700">{fatura.faturaNo}</td>
                      <td className="px-4 py-4 text-gray-700">{fatura.vkn}</td>
                      <td className="px-4 py-4 text-gray-700">{fatura.sirketUnvani}</td>
                      <td className="px-4 py-4 font-bold text-gray-800">{fatura.tutar} ₺</td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => setSilinecekId(fatura.id)}
                          className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded-lg text-xs transition-colors cursor-pointer shadow-sm">
                            SİL
                          </button>
                      </td>
                    </tr> 
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <div className="flex-1 flex items-center justify-center p-8">
            <p className="text-gray-400 font-medium text-center max-w-lg">
              {/*PANELDEKİ BOŞLUĞA YAZI EKLEMEK İSTERSEN DOLDUR*/}
            </p>
          </div>
        </div>

      </div>
      {/* --- ŞIK SİLME ONAY MODALI --- */}
      {silinecekId && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.6)] flex items-center justify-center z-50 p-4 transition-opacity">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden border border-gray-200 p-6 text-center">
            
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            </div>
            
            <h3 className="text-lg font-bold text-gray-800 mb-2">Emin misiniz?</h3>
            <p className="text-sm text-gray-500 mb-6 font-medium">Bu faturayı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.</p>
            
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setSilinecekId(null)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                İPTAL
              </button>
              <button
                onClick={faturaSil}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors cursor-pointer shadow-md"
              >
                EVET, SİL
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default BelgeYuklemeEkrani;