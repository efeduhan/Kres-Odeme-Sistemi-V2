import { Navigate } from "react-router-dom";

const ProtectedRoute = ({children}) => {
    
    //tarayıcı hafızasında gecerli bir kullancı var mı kontrol et
    const aktifKullaniciId = localStorage.getItem("kullaniciId");

    //eger id yoksa direkt login ekranına gonder
    //replace ile geri tusuna basıp geri gelmesini engelle
    if (!aktifKullaniciId) {
        return <Navigate to="/" replace />;
    }

    //eger kimligi varsa devam
    return children;
};

export default ProtectedRoute;