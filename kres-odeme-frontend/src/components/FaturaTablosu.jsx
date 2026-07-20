import React from 'react';

const FaturaTablosu = ({
  yukleniyor,
  gosterilecekFaturalar,
  rol,
  sicil,
  statuRozetiGetir,
  detayAc,
  faturaSil,
  toplamSayfa,
  toplamFaturaSayisi,
  ilkFaturaIndex,
  sonFaturaIndex,
  mevcutSayfa,
  setMevcutSayfa
}) => {
  // Sadece sayı formatlaması yap (nokta ve virgülü ayarla), otomatik ₺ Ekleme!
  const formatTutar = (tutar) => {
    if (!tutar) return "0,00";
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(tutar);
  };
  
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="overflow-x-auto min-h-[350px]">
        <table className="w-full text-sm text-center text-gray-600">
          <thead className="text-xs text-gray-700 uppercase bg-white border-b border-gray-200"> 
            <tr>
              <th className="px-4 py-4 font-bold">PERSONEL</th>
              <th className="px-4 py-4 font-bold">ÇOCUK ADI</th>
              <th className="px-4 py-4 font-bold">FATURA NO</th>
              <th className="px-4 py-4 font-bold">FATURA DÖNEMİ</th>
              <th className="px-4 py-4 font-bold">TARİH</th>
              <th className="px-4 py-4 font-bold">TUTAR</th>
              <th className="px-4 py-4 font-bold">STATÜ</th>
              <th className="px-4 py-4 font-bold text-center">İŞLEM</th>
            </tr>
          </thead>
          <tbody>
            {yukleniyor ? (
              <tr><td colSpan="8" className="px-4 py-8 text-center text-gray-500 font-medium">Veriler çekiliyor...</td></tr>
            ) : gosterilecekFaturalar.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-4 py-10 text-center text-gray-400 font-medium">
                   Arama kriterinize veya filtrenize uygun fatura bulunamadı.
                </td>
              </tr>
            ) : gosterilecekFaturalar.map((fatura) => (
              <tr key={fatura.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4 font-medium text-gray-800">{fatura.personelAd}<div className="text-gray-400 text-xs">({fatura.personelSicilNo})</div></td>
                <td className="px-4 py-4 font-bold text-gray-700">{fatura.cocukAdSoyad}</td>
                <td className="px-4 py-4 text-gray-600">{fatura.faturaNo}</td>
                <td className="px-4 py-4 font-bold text-gray-600">{fatura.faturaDonemAy} / {fatura.faturaDonemYil}</td>
                <td className="px-4 py-4 font-bold text-gray-700">{new Date(fatura.faturaTarihi).toLocaleDateString('tr-TR')}</td>
                <td className="px-4 py-4 font-extrabold text-gray-800 text-base">{formatTutar(fatura.tutar)} ₺</td>
                <td className="px-4 py-4">{statuRozetiGetir(fatura.onayDurumu)}</td>
                
                <td className="px-4 py-4 flex items-center justify-center gap-2">
                  <button 
                    onClick={() => detayAc(fatura)}
                    className="bg-gray-800 hover:bg-gray-900 text-white font-bold py-1.5 px-4 rounded-lg text-xs transition-colors cursor-pointer shadow-sm">
                    İNCELE
                  </button>

                  {/* Eğer personel normal çalışansa VEYA admin kendi faturasına bakıyorsa ve fatura onaylanmamışsa SİL butonu çıkar */}
                  {(rol !== 'Admin' || fatura.personelSicilNo === sicil) && fatura.onayDurumu !== 1 && (
                    <button
                      onClick={() => faturaSil(fatura.id)}
                      className="bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white font-bold py-1.5 px-4 rounded-lg text-xs transition-colors cursor-pointer shadow-sm">
                      SİL
                    </button>
                  )}
                </td>
              </tr> 
            ))}
          </tbody>
        </table>
      </div>

      {toplamSayfa > 1 && (
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
          <span className="text-sm text-gray-500 font-medium">
            Toplam <span className="font-bold text-gray-800">{toplamFaturaSayisi}</span> faturadan <span className="font-bold text-gray-800">{ilkFaturaIndex + 1}-{Math.min(sonFaturaIndex, toplamFaturaSayisi)}</span> arası gösteriliyor.
          </span>
          
          <div className="flex gap-2">
            <button
              onClick={() => setMevcutSayfa(prev => Math.max(prev - 1, 1))}
              disabled={mevcutSayfa === 1}
              className={`px-4 py-2 rounded-lg font-bold text-xs transition-colors shadow-sm cursor-pointer
                ${mevcutSayfa === 1 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 hover:text-red-600'}`}
            >
              ÖNCEKİ
            </button>
            
            <span className="px-4 py-2 text-sm font-bold text-gray-700 border border-gray-200 bg-white rounded-lg shadow-sm">
              Sayfa {mevcutSayfa} / {toplamSayfa}
            </span>
            
            <button
              onClick={() => setMevcutSayfa(prev => Math.min(prev + 1, toplamSayfa))}
              disabled={mevcutSayfa === toplamSayfa}
              className={`px-4 py-2 rounded-lg font-bold text-xs transition-colors shadow-sm cursor-pointer
                ${mevcutSayfa === toplamSayfa ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 hover:text-red-600'}`}
            >
              SONRAKİ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FaturaTablosu;