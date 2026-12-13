import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Dashboard() {
  const [ozet, setOzet] = useState({
    toplamPersonel: 0,
    aktifPersonel: 0,
    pasifPersonel: 0,
    departmanSayisi: 0
  });
  
  const [hata, setHata] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const istatistikleriGetir = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      try {
        const yanit = await axios.get('http://localhost:7225/api/dashboard/ozet', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOzet(yanit.data);
      } catch (err) {
        if (err.response && err.response.status === 401) {
          alert("Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.");
          localStorage.removeItem('token');
          navigate('/login');
        } else {
          setHata("İstatistikler çekilirken bir sorun oluştu.");
        }
      }
    };
    istatistikleriGetir();
  }, [navigate]);

  const cikisYap = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  // YENİ: Glassmorphism (Buzlu Cam) Kart Stili
  const kartStili = (renk) => ({
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    borderTop: `4px solid ${renk}`,
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    borderLeft: '1px solid rgba(255,255,255,0.1)',
    borderRight: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '16px',
    padding: '30px 20px',
    textAlign: 'center',
    boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
    flex: '1',
    minWidth: '220px',
    transition: 'transform 0.3s ease' // CSS ile hover efekti hazırlığı
  });

  // YENİ: Navigasyon Buton Stilleri
  const navLinkStili = {
    color: '#b0c4de', 
    textDecoration: 'none', 
    padding: '12px 20px', 
    background: 'rgba(255,255,255,0.05)', 
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.1)',
    fontSize: '14px',
    fontWeight: '600',
    letterSpacing: '0.5px'
  };

  const aktifNavStili = {
    ...navLinkStili,
    color: '#fff',
    background: 'rgba(52, 152, 219, 0.3)',
    border: '1px solid rgba(52, 152, 219, 0.5)',
  };

  return (
    /* Tam Ekran Arka Plan */
    <div style={{ 
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      minHeight: '100vh',
      padding: '40px 20px',
      boxSizing: 'border-box',
      background: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)', 
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      color: '#fff'
    }}>
      
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* ÜST MENÜ NAVİGASYONU */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
          <div style={aktifNavStili}>📊 Dashboard</div>
          <Link to="/personeller" style={navLinkStili}>👥 Personeller</Link>
          <Link to="/departmanlar" style={navLinkStili}>🏢 Departmanlar</Link>
          <Link to="/profil" style={navLinkStili}>🔒 Profilim</Link>
        </div>
        
        {/* BAŞLIK VE ÇIKIŞ YAP BÖLÜMÜ */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          borderBottom: '1px solid rgba(255,255,255,0.1)', 
          paddingBottom: '20px', 
          marginBottom: '40px' 
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '800', letterSpacing: '1px' }}>Yönetim Paneli</h2>
            <p style={{ margin: '5px 0 0 0', color: '#b0c4de', fontSize: '14px' }}>Sistem genel bakış istatistikleri</p>
          </div>
          <button 
            onClick={cikisYap} 
            style={{ 
              backgroundColor: 'rgba(231, 76, 60, 0.8)', 
              color: '#fff', 
              border: '1px solid rgba(231, 76, 60, 0.5)', 
              padding: '10px 20px', 
              borderRadius: '8px', 
              cursor: 'pointer', 
              fontWeight: 'bold',
              backdropFilter: 'blur(5px)'
            }}>
            Çıkış Yap
          </button>
        </div>

        {hata && (
          <div style={{ 
            background: 'rgba(231, 76, 60, 0.2)', 
            border: '1px solid rgba(231, 76, 60, 0.5)', 
            padding: '15px', 
            borderRadius: '8px', 
            marginBottom: '30px',
            color: '#ffcccc' 
          }}>
            ⚠️ {hata}
          </div>
        )}

        {/* İSTATİSTİK KARTLARI (Flexbox) */}
        <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap' }}>
          
          <div style={kartStili('#3498db')}>
            <h3 style={{ margin: '0 0 15px 0', color: '#b0c4de', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '1px' }}>Toplam Personel</h3>
            <div style={{ fontSize: '48px', fontWeight: '900', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>{ozet.toplamPersonel}</div>
          </div>

          <div style={kartStili('#2ecc71')}>
            <h3 style={{ margin: '0 0 15px 0', color: '#b0c4de', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '1px' }}>Aktif Personel</h3>
            <div style={{ fontSize: '48px', fontWeight: '900', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>{ozet.aktifPersonel}</div>
          </div>

          <div style={kartStili('#e74c3c')}>
            <h3 style={{ margin: '0 0 15px 0', color: '#b0c4de', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '1px' }}>Pasif Personel</h3>
            <div style={{ fontSize: '48px', fontWeight: '900', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>{ozet.pasifPersonel}</div>
          </div>

          <div style={kartStili('#f1c40f')}>
            <h3 style={{ margin: '0 0 15px 0', color: '#b0c4de', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '1px' }}>Departman Sayısı</h3>
            <div style={{ fontSize: '48px', fontWeight: '900', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>{ozet.departmanSayisi}</div>
          </div>

        </div>

      </div>
    </div>
  );
}