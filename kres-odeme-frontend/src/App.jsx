import { Routes, Route, Navigate } from "react-router-dom";
import LoginEkrani from "./pages/LoginEkrani";
import BelgeYuklemeEkrani from "./pages/BelgeYuklemeEkrani";
import RaporlarEkrani from "./pages/RaporlarEkrani"; // Eğer adını değiştirmediysen klasör yolu böyle olmalı

// bekci
const ProtectedRoute = ({ children }) => {
  const aktifKullaniciId = localStorage.getItem("kullaniciId");

  // eger aktif id yoksa logine yolla
  if (!aktifKullaniciId || aktifKullaniciId === "undefined") {
    return <Navigate to="/" replace />
  }

  return children;
};

// ANA YÖNLENDİRİCİ
function App() {
  return (
    <Routes>
      {/* path="/": Adam localhost adresine girdiğinde LoginEkrani'ni göster. */}
      <Route path="/" element={<LoginEkrani />} />
      
      {/* path="/panel": Adam localhost/panel adresine girdiğinde BelgeYuklemeEkrani'ni göster. */}
      <Route path="/panel" element={<ProtectedRoute><BelgeYuklemeEkrani /></ProtectedRoute>} />
      
      {/* Raporlar Ekranı */}
      <Route path="/raporlar" element={<ProtectedRoute><RaporlarEkrani /></ProtectedRoute>} />
    </Routes>
  );
}

export default App;