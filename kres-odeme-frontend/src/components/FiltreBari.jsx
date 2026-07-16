import React from 'react';

const FiltreBari = ({
  aramaMetni, setAramaMetni,
  filtreStatu, setFiltreStatu,
  filtreAy, setFiltreAy,
  filtreYil, setFiltreYil
}) => {
  return (
    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex flex-col xl:flex-row justify-between items-center gap-4">
      <h2 className="font-extrabold text-gray-800 text-sm whitespace-nowrap">FATURA LİSTESİ</h2>
      
      <div className="flex flex-wrap xl:flex-nowrap items-center gap-3 w-full xl:w-auto">
        
        <div className="relative w-full sm:w-48">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
          <input 
            type="text" 
            value={aramaMetni}
            onChange={(e) => setAramaMetni(e.target.value)}
            placeholder="İsim, Şirket..." 
            className="bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg focus:ring-2 focus:ring-red-500 outline-none block w-full pl-9 p-2 shadow-sm transition-all"
          />
        </div>

        <select
          value={filtreStatu}
          onChange={(e) => setFiltreStatu(e.target.value)}
          className="border border-gray-300 p-2 rounded-lg text-sm text-gray-700 font-bold bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer shadow-sm transition-all w-full sm:w-auto"
        >
          <option value="Tumu"> Tüm Durumlar</option>
          <option value="0"> Onay Bekleyenler</option>
          <option value="1"> Onaylananlar</option>
          <option value="2"> Reddedilenler</option>
        </select>

        <select 
          value={filtreAy} 
          onChange={(e) => setFiltreAy(e.target.value)}
          className="border border-gray-300 p-2 rounded-lg text-sm text-gray-700 font-bold bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer shadow-sm transition-all w-full sm:w-auto">
          <option value="">Tüm Aylar</option>
          {[...Array(12)].map((_, i) => (
            <option key={i+1} value={i+1}>{i+1}. Ay</option>
          ))}
        </select>

        <select 
          value={filtreYil} 
          onChange={(e) => setFiltreYil(e.target.value)}
          className="border border-gray-300 p-2 rounded-lg text-sm text-gray-700 font-bold bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer shadow-sm transition-all w-full sm:w-auto">
          <option value="">Tüm Yıllar</option>
          <option value="2024">2024</option>
          <option value="2025">2025</option>
          <option value="2026">2026</option>
          <option value="2027">2027</option>
        </select>
        
        <button 
          onClick={() => { setFiltreAy(''); setFiltreYil(''); setFiltreStatu('Tumu'); setAramaMetni(''); }}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 px-3 rounded-lg text-sm transition-colors cursor-pointer w-full sm:w-auto whitespace-nowrap">
          TEMİZLE
        </button>

      </div>
    </div>
  );
};

export default FiltreBari;