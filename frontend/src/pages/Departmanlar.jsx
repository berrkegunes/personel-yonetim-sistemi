import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Departmanlar() {
  const [departmanlar, setDepartmanlar] = useState([]);
  const [kullaniciRolu, setKullaniciRolu] = useState('Personel');

  const [modalAcikMi, setModalAcikMi] = useState(false);
  const [departmanAdi, setDepartmanAdi] = useState('');
  const [duzenlenecekId, setDuzenlenecekId] = useState(null);
  const [islemHatasi, setIslemHatasi] = useState('');

  const [silmeOnayi, setSilmeOnayi] = useState({ acik: false, id: null, ad: '' });
  const [bildirim, setBildirim] = useState({ acik: false, tip: '', mesaj: '' });

  const navigate = useNavigate();

  const rolCozumle = (token) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role || 'Personel';
    } catch {
      return 'Personel';
    }
  };

  const verileriGetir = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }
    
    setKullaniciRolu(rolCozumle(token));

    try {
      const yanit = await axios.get('http://localhost:7225/api/departmanlar', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDepartmanlar(yanit.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token'); navigate('/login');
      }
    }
  }, [navigate]);

  useEffect(() => { verileriGetir(); }, [verileriGetir]);

  const yeniEkleModaliniAc = () => { setDuzenlenecekId(null); setDepartmanAdi(''); setIslemHatasi(''); setModalAcikMi(true); };
  const duzenlemeModaliniAc = (departman) => { setDuzenlenecekId(departman.id); setDepartmanAdi(departman.ad); setIslemHatasi(''); setModalAcikMi(true); };

  const departmanKaydet = async (e) => {
    e.preventDefault(); setIslemHatasi(''); const token = localStorage.getItem('token');
    try {
      if (duzenlenecekId) {
        await axios.put(`http://localhost:7225/api/departmanlar/${duzenlenecekId}`, { ad: departmanAdi }, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post('http://localhost:7225/api/departmanlar', { ad: departmanAdi }, { headers: { Authorization: `Bearer ${token}` } });
      }
      setModalAcikMi(false); verileriGetir();
      setBildirim({ acik: true, tip: 'basari', mesaj: 'Departman başarıyla kaydedildi.' });
    } catch (err) {
      setIslemHatasi(err.response?.data?.mesaj || "İşlem hatası.");
    }
  };

  const silmeOnayiAc = (id, ad) => { setSilmeOnayi({ acik: true, id, ad }); };

  const kesinSil = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:7225/api/departmanlar/${silmeOnayi.id}`, { headers: { Authorization: `Bearer ${token}` } });
      setSilmeOnayi({ acik: false, id: null, ad: '' });
      verileriGetir();
      setBildirim({ acik: true, tip: 'basari', mesaj: 'Departman silindi.' });
    } catch (err) { 
      setSilmeOnayi({ acik: false, id: null, ad: '' });
      setBildirim({ acik: true, tip: 'hata', mesaj: 'Silme işlemi başarısız.' });
    }
  };

  const navLinkStili = { color: '#b0c4de', textDecoration: 'none', padding: '12px 20px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '14px', fontWeight: '600' };
  const aktifNavStili = { ...navLinkStili, color: '#fff', background: 'rgba(52, 152, 219, 0.3)', border: '1px solid rgba(52, 152, 219, 0.5)' };
  const butonStili = (renk) => ({ background: renk, color: '#fff', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' });
  const inputStili = { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff', fontSize: '15px', outline: 'none' };

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', minHeight: '100vh', padding: '40px 20px', boxSizing: 'border-box', background: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)', fontFamily: "'Segoe UI', sans-serif", color: '#fff' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        
        <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
          <Link to="/dashboard" style={navLinkStili}>📊 Dashboard</Link>
          <Link to="/personeller" style={navLinkStili}>👥 Personeller</Link>
          <div style={aktifNavStili}>🏢 Departmanlar</div>
          <Link to="/profil" style={navLinkStili}>🔒 Profilim</Link>
        </div>

        <div style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(15px)', borderRadius: '16px', padding: '30px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px', marginBottom: '20px' }}>
            <h2 style={{ margin: 0, fontSize: '24px' }}>🏢 Departman Listesi</h2>
            {/* YETKİ KONTROLÜ */}
            {kullaniciRolu === 'Admin' && <button onClick={yeniEkleModaliniAc} style={butonStili('linear-gradient(90deg, #27ae60, #2ecc71)')}>+ Yeni Departman</button>}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                  <th style={{ padding: '15px', color: '#b0c4de', fontSize: '13px', textTransform: 'uppercase', borderRadius: '8px 0 0 8px' }}>Departman Adı</th>
                  {/* YETKİ KONTROLÜ */}
                  {kullaniciRolu === 'Admin' && <th style={{ padding: '15px', color: '#b0c4de', fontSize: '13px', textTransform: 'uppercase', borderRadius: '0 8px 8px 0' }}>İşlemler</th>}
                </tr>
              </thead>
              <tbody>
                {departmanlar.map((dep) => (
                  <tr key={dep.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '15px', fontWeight: 'bold', fontSize: '16px' }}>{dep.ad}</td>
                    {/* YETKİ KONTROLÜ */}
                    {kullaniciRolu === 'Admin' && (
                      <td style={{ padding: '15px', display: 'flex', gap: '10px' }}>
                        <button onClick={() => duzenlemeModaliniAc(dep)} style={butonStili('rgba(52, 152, 219, 0.8)')}>Düzenle</button>
                        <button onClick={() => silmeOnayiAc(dep.id, dep.ad)} style={butonStili('rgba(231, 76, 60, 0.8)')}>Sil</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CRUD MODALI */}
      {modalAcikMi && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: '#1e272e', padding: '35px', borderRadius: '16px', width: '100%', maxWidth: '400px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px' }}>{duzenlenecekId ? '✏️ Güncelle' : '✨ Yeni Departman'}</h3>
            {islemHatasi && <p style={{ color: '#ff7675', background: 'rgba(214, 48, 49, 0.2)', padding: '10px', borderRadius: '6px' }}>{islemHatasi}</p>}
            <form onSubmit={departmanKaydet} style={{ marginTop: '20px' }}>
              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#b0c4de', fontSize: '12px' }}>Departman Adı</label>
                <input type="text" required value={departmanAdi} onChange={(e) => setDepartmanAdi(e.target.value)} style={inputStili} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setModalAcikMi(false)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>İptal</button>
                <button type="submit" style={{ padding: '10px 20px', background: 'linear-gradient(90deg, #3498db, #2980b9)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Kaydet</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SİLME ONAY MODALI */}
      {silmeOnayi.acik && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#1e1e1e', padding: '40px', borderRadius: '16px', textAlign: 'center', maxWidth: '350px', borderTop: '6px solid #e74c3c' }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>⚠️</div>
            <h3 style={{ color: '#fff', margin: '0 0 15px 0', fontSize: '24px' }}>Emin misiniz?</h3>
            <p style={{ color: '#aaa', lineHeight: '1.6', marginBottom: '25px' }}>
              <strong style={{color: '#fff'}}>{silmeOnayi.ad}</strong> departmanını kalıcı olarak silmek üzeresiniz.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button onClick={() => setSilmeOnayi({ acik: false, id: null, ad: '' })} style={{ padding: '12px 20px', borderRadius: '8px', border: 'none', background: '#333', color: '#fff', cursor: 'pointer' }}>İptal</button>
              <button onClick={kesinSil} style={{ padding: '12px 20px', borderRadius: '8px', border: 'none', background: '#e74c3c', color: '#fff', cursor: 'pointer' }}>Evet, Sil</button>
            </div>
          </div>
        </div>
      )}

      {/* GENEL BİLDİRİM MODALI */}
      {bildirim.acik && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#1e1e1e', padding: '40px', borderRadius: '16px', textAlign: 'center', maxWidth: '350px', borderTop: `6px solid ${bildirim.tip === 'basari' ? '#2ecc71' : '#e74c3c'}` }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>{bildirim.tip === 'basari' ? '✅' : '❌'}</div>
            <h3 style={{ color: '#fff', margin: '0 0 15px 0', fontSize: '24px' }}>{bildirim.tip === 'basari' ? 'Başarılı' : 'Hata!'}</h3>
            <p style={{ color: '#aaa', marginBottom: '25px' }}>{bildirim.mesaj}</p>
            <button onClick={() => setBildirim({ acik: false, tip: '', mesaj: '' })} style={{ padding: '12px 30px', borderRadius: '8px', background: '#333', color: '#fff', border: 'none', cursor: 'pointer' }}>Kapat</button>
          </div>
        </div>
      )}
    </div>
  );
}