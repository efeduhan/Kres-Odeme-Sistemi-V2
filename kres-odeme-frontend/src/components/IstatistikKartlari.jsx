    import React from 'react';

const IstatistikKartlari = ({ istatistikler, rol }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center justify-between hover:shadow-md transition-shadow">
        <div>
          <p className="text-sm font-bold text-gray-500 mb-1">Onay Bekleyen</p>
          <h3 className="text-2xl font-extrabold text-gray-800">{istatistikler.bekleyen} </h3>
        </div>
        <div className="w-12 h-12 rounded-full bg-yellow-50 text-yellow-600 flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center justify-between hover:shadow-md transition-shadow">
        <div>
          <p className="text-sm font-bold text-gray-500 mb-1">Onaylanan İşlem</p>
          <h3 className="text-2xl font-extrabold text-gray-800">{istatistikler.onaylanan} </h3>
        </div>
        <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center justify-between hover:shadow-md transition-shadow">
        <div>
          <p className="text-sm font-bold text-gray-500 mb-1">Reddedilen İşlem</p>
          <h3 className="text-2xl font-extrabold text-gray-800">{istatistikler.reddedilen}</h3>
        </div>
        <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center justify-between hover:shadow-md transition-shadow relative overflow-hidden">
        <div className="absolute right-0 top-0 w-24 h-24 bg-blue-50 rounded-bl-full opacity-50 z-0"></div>
        <div className="z-10">
          <p className="text-sm font-bold text-gray-500 mb-1">
            {rol === 'Admin' ? "Şirket Toplam Ödemesi" : "Onaylanan Toplam Tutar"}
          </p>
          <h3 className="text-2xl font-extrabold text-blue-700">{istatistikler.toplamTutar.toLocaleString('tr-TR')} ₺</h3>
        </div>
        <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center z-10">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599-1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
      </div>

    </div>
  );
};

export default IstatistikKartlari;