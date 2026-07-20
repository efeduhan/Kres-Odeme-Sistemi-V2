import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import IstatistikKartlari from "../components/IstatistikKartlari";
import FiltreBari from "../components/FiltreBari";
import FaturaTablosu from "../components/FaturaTablosu";

const RaporlarEkrani = () => {
  const [adSoyad, setAdSoyad] = useState('');
  const [rol, setRol] = useState('');
  const [sicil, setSicil] = useState('');
  
  const [faturalar, setFaturalar] = useState([]); 
  const [yukleniyor, setYukleniyor] = useState(false);
  
  const [filtreStatu, setFiltreStatu] = useState('Tumu');
  const [aramaMetni, setAramaMetni] = useState(''); 
  const [mevcutSayfa, setMevcutSayfa] = useState(1);
  const faturaSayisi = 6; 

  // --- YENİ: SEKME DURUMUNU TUTAN STATE ---
  const [aktifSekme, setAktifSekme] = useState('ONAY_BEKLEYENLER');

  const [incelemeModalAcik, setIncelemeModalAcik] = useState(false);
  const [secilenFatura, setSecilenFatura] = useState(null);
  const [islemNedeni, setIslemNedeni] = useState("");
  
  const [buyukResimAcik, setBuyukResimAcik] = useState(false); 
  const [filtreAy, setFiltreAy] = useState('');
  const [filtreYil, setFiltreYil] = useState('');
  const [silinecekId, setSilinecekId] = useState(null);

  const navigate = useNavigate();

  const faturalariCek = async () => {
    setYukleniyor(true);
    try {
      const aktifKullaniciId = localStorage.getItem("kullaniciId");
      const aktifRol = localStorage.getItem("kullaniciRol") || "Personel"; 
      
      const link = aktifRol === "Admin" 
        ? "http://localhost:5242/api/fatura/tum-faturalar" 
        : `http://localhost:5242/api/fatura/listele/${aktifKullaniciId}`;

      const response = await fetch(link); 
      
      if (response.ok) {
        const data = await response.json();
        setFaturalar(data);
      } else {
        toast.error("Faturalar çekilirken bir hata oluştu.");
      }
    } catch (error) {
      console.error("Bağlantı hatası:", error);
      toast.error("Backend şu an kapalı veya ulaşılamıyor!");
    } finally {
      setYukleniyor(false);
    }
  };

  useEffect(() => {
    setAdSoyad(localStorage.getItem("kullaniciAdSoyad") || "Bilinmeyen Kullanıcı");
    const gelenRol = localStorage.getItem("kullaniciRol") || "Personel"; 
    setRol(gelenRol);
    setSicil(localStorage.getItem("sicilNo") || "");
    faturalariCek();
  }, []);

  useEffect(() => {
    setMevcutSayfa(1);
  }, [filtreStatu, aramaMetni, filtreAy, filtreYil, aktifSekme]);

  const cikisYap = () => {
    localStorage.clear(); 
    toast.success("Çıkış yapılıyor...");
    setTimeout(() => navigate("/"), 1500);
  };

  const gercektenSil = async () => {
    if (!silinecekId) return;
    try {
      const response = await fetch (`http://localhost:5242/api/fatura/sil/${silinecekId}`, {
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
      toast.error("Backend'e ulaşılamıyor.");
    } finally {
      setSilinecekId(null);
    }
  };

  const detayAc = (fatura) => {
    setSecilenFatura(fatura);
    setIslemNedeni(fatura.retNedeni || ""); 
    setIncelemeModalAcik(true); 
  };

  const statuGuncelle = async (yeniStatu) => {
    if (yeniStatu === 2 && !islemNedeni.trim()) {
      toast.error("Lütfen reddetme nedenini giriniz!");
      return;
    }
    try {
      const adminId = localStorage.getItem("kullaniciId") || 0;
      const url = `http://localhost:5242/api/fatura/statu-guncelle/${secilenFatura.id}/${yeniStatu}?adminId=${adminId}&retNedeni=${encodeURIComponent(islemNedeni)}`;

      const response = await fetch(url, { method: "PUT" });
      if (response.ok) {
        toast.success(yeniStatu === 1 ? "Fatura ONAYLANDI!" : "Fatura REDDEDİLDİ!");
        faturalariCek(); 
        setIncelemeModalAcik(false); 
      } else {
        toast.error("İşlem başarısız oldu.");
      }
    } catch (error) {
      console.error("Bağlantı hatası:", error);
      toast.error("Backend şu an kapalı.");
    }
  };

  const statuRozetiGetir = (statu) => {
    switch (statu) {
      case 0: return <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Onay Bekliyor</span>;
      case 1: return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Onaylandı</span>;
      case 2: return <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Reddedildi</span>;
      default: return <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Bilinmiyor</span>;
    }
  };

  // --- SEKMELERE GÖRE VERİLERİ BÖLME ---
  const sekmeİcinFaturalar = faturalar.filter(f => {
    if (rol !== 'Admin') return true; 
    
    // ZIRH: Tipleri eşitleyip boşlukları silerek %100 garantiye alıyoruz
    const fSicil = String(f.personelSicilNo || "").trim().toUpperCase();
    const pSicil = String(sicil || "").trim().toUpperCase();

    return aktifSekme === 'ONAY_BEKLEYENLER' 
      ? fSicil !== pSicil 
      : fSicil === pSicil;
  });

  const istatistikler = {
    bekleyen: sekmeİcinFaturalar.filter(f => f.onayDurumu === 0).length,
    onaylanan: sekmeİcinFaturalar.filter(f => f.onayDurumu === 1).length,
    reddedilen: sekmeİcinFaturalar.filter(f => f.onayDurumu === 2).length,
    toplamTutar: sekmeİcinFaturalar
      .filter(f => f.onayDurumu === 1) 
      .reduce((toplam, f) => toplam + (f.tutar || 0), 0)
  };

  const filtrelenmisFaturalar = sekmeİcinFaturalar.filter(f => {
    const statuUyuyorMu = filtreStatu === 'Tumu' || f.onayDurumu === parseInt(filtreStatu);
    const aramaKucukHarf = aramaMetni.toLowerCase();
    const aramaUyuyorMu = !aramaMetni || 
      (f.personelAd && f.personelAd.toLowerCase().includes(aramaKucukHarf)) ||
      (f.personelSicilNo && f.personelSicilNo.toLowerCase().includes(aramaKucukHarf)) ||
      (f.cocukAdSoyad && f.cocukAdSoyad.toLowerCase().includes(aramaKucukHarf)) ||
      (f.faturaNo && f.faturaNo.toLowerCase().includes(aramaKucukHarf)) ||
      (f.sirketUnvani && f.sirketUnvani.toLowerCase().includes(aramaKucukHarf));

    const ayUygunMu = filtreAy ? f.faturaDonemAy?.toString() === filtreAy : true;
    const yilUygunMu = filtreYil ? f.faturaDonemYil?.toString() === filtreYil : true;

    return statuUyuyorMu && aramaUyuyorMu && ayUygunMu && yilUygunMu;
  });

  const sonFaturaIndex = mevcutSayfa * faturaSayisi; 
  const ilkFaturaIndex = sonFaturaIndex - faturaSayisi; 
  const gosterilecekFaturalar = filtrelenmisFaturalar.slice(ilkFaturaIndex, sonFaturaIndex);
  const toplamSayfa = Math.ceil(filtrelenmisFaturalar.length / faturaSayisi);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col relative">
      <Toaster position="top-center" reverseOrder={false} />
      
      {/* ÜST MENÜ */}
      <div className="bg-white shadow-sm border-b flex justify-between px-8 py-0 h-16">
        <div className="flex gap-8">
          <div onClick={() => navigate('/panel')} className="text-gray-500 font-semibold hover:text-gray-800 flex items-center cursor-pointer transition-colors">
            BELGE YÜKLEME
          </div>
          <div className="text-red-600 font-bold border-b-4 border-red-600 flex items-center cursor-pointer">
            RAPORLAR
          </div>
        </div>

        <div className="flex items-center gap-4 py-2">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-800 leading-tight">{adSoyad}</p>
            <p className="text-xs text-gray-500 font-medium">{rol} <span className="mx-1 text-gray-300">|</span>{sicil}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-lg border border-red-200">
            {adSoyad ? adSoyad.charAt(0).toUpperCase() : "U"}
          </div>
          <button onClick={cikisYap} className="ml-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-2 px-4 rounded-lg transition-colors cursor-pointer border border-gray-200 shadow-sm">
            ÇIKIŞ
          </button>
        </div>
      </div>

      <div className="p-8 flex-1 flex flex-col gap-6">

        {/* SEKME (TAB) MENÜSÜ - SADECE ADMİNLER GÖRÜR */}
        {rol === 'Admin' && (
          <div className="flex gap-6 border-b border-gray-300">
            <button
              onClick={() => setAktifSekme('ONAY_BEKLEYENLER')}
              className={`py-3 px-2 font-bold text-sm border-b-4 transition-colors cursor-pointer ${aktifSekme === 'ONAY_BEKLEYENLER' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
            >
              DİĞER PERSONEL BELGELERİ (ONAY)
            </button>
            <button
              onClick={() => setAktifSekme('BENIM_RAPORLARIM')}
              className={`py-3 px-2 font-bold text-sm border-b-4 transition-colors cursor-pointer ${aktifSekme === 'BENIM_RAPORLARIM' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
            >
              BENİM YÜKLEDİKLERİM
            </button>
          </div>
        )}

        <IstatistikKartlari istatistikler={istatistikler} rol={rol} />

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden">
          
          <FiltreBari 
            aramaMetni={aramaMetni} setAramaMetni={setAramaMetni}
            filtreStatu={filtreStatu} setFiltreStatu={setFiltreStatu}
            filtreAy={filtreAy} setFiltreAy={setFiltreAy}
            filtreYil={filtreYil} setFiltreYil={setFiltreYil}
          />

          <FaturaTablosu 
            yukleniyor={yukleniyor}
            gosterilecekFaturalar={gosterilecekFaturalar}
            rol={rol}
            sicil={sicil} // Sicil'i tabloya da yolluyoruz ki SİL butonunu yönetsin
            statuRozetiGetir={statuRozetiGetir}
            detayAc={detayAc}
            faturaSil={(id) => setSilinecekId(id)}
            toplamSayfa={toplamSayfa}
            toplamFaturaSayisi={filtrelenmisFaturalar.length}
            ilkFaturaIndex={ilkFaturaIndex}
            sonFaturaIndex={sonFaturaIndex}
            mevcutSayfa={mevcutSayfa}
            setMevcutSayfa={setMevcutSayfa}
          />

        </div>
      </div>

      {/* İNCELEME MODALI */}
      {incelemeModalAcik && secilenFatura && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.6)] flex items-center justify-center z-50 p-4 transition-opacity">
          
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col overflow-hidden border border-gray-200">
            
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h2 className="text-lg font-extrabold text-gray-800">FATURA İNCELEME DETAYI</h2>
              <button onClick={() => setIncelemeModalAcik(false)} className="text-gray-400 hover:text-red-500 font-bold text-xl cursor-pointer">&times;</button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border-2 border-gray-100 rounded-xl p-5 bg-white">
                <h3 className="text-sm font-bold text-gray-500 mb-4 border-b pb-2">GENEL BİLGİLER</h3>
                <div className="space-y-3 text-sm text-gray-700">
                  <p><span className="font-bold">Personel:</span> {secilenFatura.personelAd} ({secilenFatura.personelSicilNo})</p>
                  <p><span className="font-bold">Çocuk Adı:</span> {secilenFatura.cocukAdSoyad}</p>
                  <p><span className="font-bold">Şirket:</span> {secilenFatura.sirketUnvani}</p>
                  <p><span className="font-bold">Fatura No:</span> {secilenFatura.faturaNo}</p>
                  <p><span className="font-bold">Fatura Tarihi:</span> {secilenFatura.faturaTarihi ? new Date(secilenFatura.faturaTarihi).toLocaleDateString('tr-TR') : "-"}</p>
                  <p className="text-lg font-extrabold text-gray-900 mt-2 border-t pt-2">Tutar: {secilenFatura.tutar} ₺</p>
                  
                  <div className="mt-4">
                    <span className="font-bold mr-2">Mevcut Statü:</span>
                    {statuRozetiGetir(secilenFatura.onayDurumu)}
                  </div>
                </div>
              </div>

              <div className="border-2 border-gray-100 rounded-xl p-5 bg-gray-50 flex flex-col items-center justify-center relative overflow-hidden group">
                <h3 className="text-sm font-bold text-gray-500 mb-2 w-full text-left">YÜKLENEN BELGE</h3>
                {secilenFatura.kaydedilenDosyaAdi ? (
                  secilenFatura.kaydedilenDosyaAdi.toLowerCase().endsWith('.pdf') ? (
                    <div 
                      onClick={() => setBuyukResimAcik(true)}
                      className="w-full h-40 flex flex-col items-center justify-center bg-red-50 text-red-600 rounded-lg cursor-pointer border border-red-200 shadow-sm transition-transform hover:scale-105"
                    >
                      <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                      <span className="font-bold text-sm">PDF DOSYASI</span>
                      <span className="text-[10px] mt-1 text-red-400">Görüntülemek için tıklayın</span>
                    </div>
                  ) : (
                    <img 
                      src={`http://localhost:5242/Uploads/${secilenFatura.kaydedilenDosyaAdi}`} 
                      alt="Fatura Belgesi" 
                      onClick={() => setBuyukResimAcik(true)}
                      className="max-h-48 object-contain rounded cursor-pointer border border-gray-200 shadow-sm transition-transform hover:scale-105"
                      onError={(e) => { e.target.src = "https://via.placeholder.com/300x200?text=Hatalı+Dosya"; }}
                    />
                  )
                ) : (
                  <div className="text-gray-400 text-sm flex flex-col items-center">
                    <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    Belge Bulunamadı
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-5 bg-gray-50 border-t border-gray-100 flex flex-col gap-4">
              <div className="w-full">
                <label className="text-xs font-bold text-gray-600 mb-1 block">İŞLEM NEDENİ / AÇIKLAMA</label>
                <textarea
                  value={islemNedeni}
                  onChange={(e) => setIslemNedeni(e.target.value)}
                  // Admin kendi faturasına bakıyorsa burası kilitli olur
                  disabled={rol !== 'Admin' || secilenFatura.onayDurumu !== 0 || String(secilenFatura.personelSicilNo || "").trim() === String(sicil || "").trim()} 
                  placeholder={
                    rol === 'Admin' && secilenFatura.onayDurumu === 0 && String(secilenFatura.personelSicilNo || "").trim() !== String(sicil || "").trim()
                      ? "Eğer reddedecekseniz lütfen buraya bir neden girin..." 
                      : (secilenFatura.retNedeni ? "Bu fatura için girilen not yukarıdadır." : "Bu faturada ek bir açıklama yok.")
                  }
                  className={`w-full border rounded-lg p-3 text-sm focus:outline-none resize-none transition-colors
                    ${(rol !== 'Admin' || secilenFatura.onayDurumu !== 0 || String(secilenFatura.personelSicilNo || "").trim() === String(sicil || "").trim()) ? "bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed" : "bg-white border-gray-300 focus:ring-2 focus:ring-gray-400"}`}
                  rows="2"
                ></textarea>
              </div>

              {/* Adminse ve Fatura Kendisinin DEĞİLSE Butonları Göster */}
              {rol === 'Admin' && secilenFatura.onayDurumu === 0 && String(secilenFatura.personelSicilNo || "").trim().toUpperCase() !== String(sicil || "").trim().toUpperCase() && (
                <div className="flex justify-between gap-4 mt-2">
                  <button
                    onClick={() => statuGuncelle(2)}
                    className="flex-1 py-3 bg-red-50 text-red-600 border border-red-200 font-bold rounded-xl text-sm hover:bg-red-600 hover:text-white transition-all shadow-sm cursor-pointer"
                  >
                    REDDET
                  </button>
                  <button
                    onClick={() => statuGuncelle(1)}
                    className="flex-1 py-3 bg-green-500 text-white font-bold rounded-xl text-sm hover:bg-green-600 transition-all shadow-md cursor-pointer"
                  >
                    ONAYLA
                  </button>
                </div>
              )}

              {/* Normal personelse veya Admin kendi faturasına bakıyorsa sadece KAPAT butonu göster */}
              {(rol !== 'Admin' || secilenFatura.onayDurumu !== 0 || String(secilenFatura.personelSicilNo || "").trim().toUpperCase() === String(sicil || "").trim().toUpperCase()) && (
                 <div className="flex justify-end mt-2">
                   <button
                    onClick={() => setIncelemeModalAcik(false)}
                    className="py-2 px-6 bg-gray-200 text-gray-700 font-bold rounded-xl text-sm hover:bg-gray-300 transition-all shadow-sm cursor-pointer"
                  >
                    KAPAT
                  </button>
                 </div>
              )}
            </div>

          </div>
        </div>
      )}

      {buyukResimAcik && secilenFatura && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.75)] flex items-center justify-center z-[60] p-4 transition-opacity">
          <div className="relative w-full max-w-5xl max-h-screen flex flex-col items-center justify-center">
            <button 
              className="absolute -top-12 right-0 text-white bg-red-600 rounded-full w-10 h-10 flex items-center justify-center font-bold text-xl hover:bg-red-700 shadow-lg z-50 cursor-pointer"
              onClick={() => setBuyukResimAcik(false)}
            >
              &times;
            </button>
            {secilenFatura.kaydedilenDosyaAdi?.toLowerCase().endsWith('.pdf') ? (
              <iframe src={`http://localhost:5242/Uploads/${secilenFatura.kaydedilenDosyaAdi}`} className="w-full h-[85vh] rounded-lg shadow-2xl bg-white" title="PDF Görüntüleyici" />
            ) : (
              <img src={`http://localhost:5242/Uploads/${secilenFatura.kaydedilenDosyaAdi}`} alt="Büyük Fatura Belgesi" className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl border-4 border-gray-800" />
            )}
          </div>
        </div>
      )}

      {silinecekId && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.6)] flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Emin misiniz?</h3>
            <p className="text-sm text-gray-500 mb-6">Bu faturayı silmek istediğinize emin misiniz?</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setSilinecekId(null)} className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg font-bold transition-colors cursor-pointer text-gray-700">İPTAL</button>
              <button onClick={gercektenSil} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold transition-colors cursor-pointer">EVET, SİL</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RaporlarEkrani;