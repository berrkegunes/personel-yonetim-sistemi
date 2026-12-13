import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Profil() {
  const [profil, setProfil] = useState(null);
  const [sayfaHatasi, setSayfaHatasi] = useState('');

  const [adSoyad, setAdSoyad] = useState('');
  const [email, setEmail] = useState('');
  
  const [eskiSifre, setEskiSifre] = useState('');
  const [yeniSifre, setYeniSifre] = useState('');

  // Ortak Bildirim Modalı State'i
  const [bildirim, setBildirim] = useState({ acik: false, tip: '', mesaj: '' });

  const navigate = useNavigate();

  const profilGetir = async () => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }

    try {
      const yanit = await axios.get('http://localhost:7225/api/profil', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfil(yanit.data);
      setAdSoyad(yanit.data.adSoyad);
      setEmail(yanit.data.email);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        alert("Oturum süreniz dolmuş.");
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setSayfaHatasi("Profil bilgileri yüklenirken bir sorun oluştu.");
      }
    }
  };

  useEffect(() => { profilGetir(); }, []);

  const handleProfilGuncelle = async (e) => {
    e.preventDefault();
    setBildirim({ acik: false, tip: '', mesaj: '' });
    const token = localStorage.getItem('token');

    try {
      const yanit = await axios.put('http://localhost:7225/api/profil/guncelle', 
        { adSoyad, email },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBildirim({ acik: true, tip: 'basari', mesaj: yanit.data.mesaj });
      profilGetir(); 
    } catch (err) {
      setBildirim({ acik: true, tip: 'hata', mesaj: err.response?.data?.mesaj || "Profil güncellenemedi." });
    }
  };

  const handleSifreDegistir = async (e) => {
    e.preventDefault();
    setBildirim({ acik: false, tip: '', mesaj: '' });
    const token = localStorage.getItem('token');

    try {
      const yanit = await axios.put('http://localhost:7225/api/profil/sifre-degistir', 
        { eskiSifre, yeniSifre },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBildirim({ acik: true, tip: 'basari', mesaj: yanit.data.mesaj });
      setEskiSifre('');
      setYeniSifre('');
    } catch (err) {
      setBildirim({ acik: true, tip: 'hata', mesaj: err.response?.data?.mesaj || "Şifre değiştirilemedi." });
    }
  };

  // --- ORTAK STİLLER ---
  const navLinkStili = { color: '#b0c4de', textDecoration: 'none', padding: '12px 20px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '14px', fontWeight: '600' };
  const aktifNavStili = { ...navLinkStili, color: '#fff', background: 'rgba(52, 152, 219, 0.3)', border: '1px solid rgba(52, 152, 219, 0.5)' };
  
  const inputStili = { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff', fontSize: '15px', outline: 'none', boxSizing: 'border-box' };
  const kartStili = { background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(15px)', borderRadius: '16px', padding: '30px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', flex: '1', minWidth: '300px' };

  if (sayfaHatasi) return <div style={{ background: '#121212', color: '#ff4d4d', minHeight: '100vh', padding: '50px', textAlign: 'center' }}><h2>{sayfaHatasi}</h2></div>;
  if (!profil) return <div style={{ background: '#121212', color: '#aaa', minHeight: '100vh', padding: '50px', textAlign: 'center' }}><h2>Profil yükleniyor...</h2></div>;

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', minHeight: '100vh', padding: '40px 20px', boxSizing: 'border-box', background: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)', fontFamily: "'Segoe UI', sans-serif", color: '#fff' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        
        {/* MENÜ */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
          <Link to="/dashboard" style={navLinkStili}>📊 Dashboard</Link>
          <Link to="/personeller" style={navLinkStili}>👥 Personeller</Link>
          <Link to="/departmanlar" style={navLinkStili}>🏢 Departmanlar</Link>
          <div style={aktifNavStili}>🔒 Profilim</div>
        </div>

        {/* KULLANICI KARŞILAMA KARTI */}
        <div style={{ background: 'rgba(52, 152, 219, 0.1)', backdropFilter: 'blur(10px)', padding: '25px', borderRadius: '16px', marginBottom: '30px', borderLeft: '6px solid #3498db', borderRight: '1px solid rgba(255,255,255,0.1)', borderTop: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', letterSpacing: '0.5px' }}>Profil Ayarları</h2>
          <p style={{ margin: 0, color: '#b0c4de', fontSize: '14px' }}>
            Hesap Rolü: <span style={{ color: '#55efc4', fontWeight: 'bold' }}>{profil.rol}</span> &nbsp;|&nbsp; 
            Kayıt Tarihi: <span style={{ color: '#f1c40f' }}>{new Date(profil.olusturulmaTarihi).toLocaleDateString('tr-TR')}</span>
          </p>
        </div>

        {/* FORM KARTLARI (YANYANA) */}
        <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap' }}>
          
          {/* BİLGİ GÜNCELLEME */}
          <div style={kartStili}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px', fontSize: '18px' }}>Hesap Bilgileri</h3>
            <form onSubmit={handleProfilGuncelle}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#b0c4de', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>Ad Soyad</label>
                <input type="text" required value={adSoyad} onChange={(e) => setAdSoyad(e.target.value)} style={inputStili} />
              </div>
              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#b0c4de', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>E-Posta Adresi</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={inputStili} />
              </div>
              <button type="submit" style={{ width: '100%', padding: '15px', background: 'linear-gradient(90deg, #3498db, #2980b9)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', boxShadow: '0 4px 15px rgba(52, 152, 219, 0.3)', transition: 'all 0.3s ease' }}>
                Değişiklikleri Kaydet
              </button>
            </form>
          </div>

          {/* ŞİFRE DEĞİŞTİRME */}
          <div style={kartStili}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px', fontSize: '18px' }}>Şifre Değiştir</h3>
            <form onSubmit={handleSifreDegistir}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#b0c4de', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>Mevcut Şifre</label>
                <input type="password" required placeholder="••••••" value={eskiSifre} onChange={(e) => setEskiSifre(e.target.value)} style={inputStili} />
              </div>
              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#b0c4de', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>Yeni Şifre</label>
                <input type="password" required placeholder="••••••" value={yeniSifre} onChange={(e) => setYeniSifre(e.target.value)} style={inputStili} />
              </div>
              <button type="submit" style={{ width: '100%', padding: '15px', background: 'linear-gradient(90deg, #e67e22, #d35400)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', boxShadow: '0 4px 15px rgba(230, 126, 34, 0.3)', transition: 'all 0.3s ease' }}>
                Şifreyi Güncelle
              </button>
            </form>
          </div>

        </div>
      </div>

      {/* MERKEZİ BİLDİRİM (MODAL) */}
      {bildirim.acik && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#1e1e1e', padding: '40px', borderRadius: '16px', boxShadow: '0 15px 35px rgba(0,0,0,0.5)', textAlign: 'center', maxWidth: '350px', borderTop: `6px solid ${bildirim.tip === 'basari' ? '#2ecc71' : '#e74c3c'}` }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>{bildirim.tip === 'basari' ? '✅' : '⚠️'}</div>
            <h3 style={{ color: '#fff', margin: '0 0 15px 0', fontSize: '24px' }}>{bildirim.tip === 'basari' ? 'İşlem Başarılı!' : 'Hata Oluştu!'}</h3>
            <p style={{ color: '#aaa', lineHeight: '1.6', marginBottom: '25px', fontSize: '15px' }}>{bildirim.mesaj}</p>
            <button onClick={() => setBildirim({ ...bildirim, acik: false })} style={{ padding: '12px 30px', borderRadius: '25px', border: 'none', background: '#333', color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>
              Kapat
            </button>
          </div>
        </div>
      )}

    </div>
  );
}