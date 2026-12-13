import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Personeller() {
  const [personeller, setPersoneller] = useState([]); 
  const [sayfalama, setSayfalama] = useState({ mevcutSayfa: 1, toplamSayfa: 1, toplamKayit: 0, sayfaBoyutu: 5 });
  const [hata, setHata] = useState('');
  
  // YENİ: Aktif kullanıcı rolü ve e-postası
  const [kullaniciRolu, setKullaniciRolu] = useState('Personel');
  const [aktifKullaniciEmail, setAktifKullaniciEmail] = useState('');

  const [aramaMetni, setAramaMetni] = useState('');
  const [aktifFiltreler, setAktifFiltreler] = useState({ arama: '', aktiflik: 'hepsi', siralama: 'ad_asc', sayfa: 1 });

  const [modalAcikMi, setModalAcikMi] = useState(false);
  const [yeniPersonel, setYeniPersonel] = useState({ adSoyad: '', email: '', sifre: '', rol: 'Personel' });
  const [eklemeHatasi, setEklemeHatasi] = useState('');
  const [duzenlenecekId, setDuzenlenecekId] = useState(null); 
  
  const [silmeOnayi, setSilmeOnayi] = useState({ acik: false, id: null, adSoyad: '' });
  const [bildirim, setBildirim] = useState({ acik: false, tip: '', mesaj: '' });

  const navigate = useNavigate();

  // YENİ: Token içinden hem rolü hem de e-postayı çözen fonksiyon
  const tokenCozumle = (token) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return {
        rol: payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role || 'Personel',
        email: payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || payload.email || ''
      };
    } catch {
      return { rol: 'Personel', email: '' };
    }
  };

  const verileriGetir = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }
    
    // Çözümlenen verileri State'lere kaydediyoruz
    const tokenBilgisi = tokenCozumle(token);
    setKullaniciRolu(tokenBilgisi.rol);
    setAktifKullaniciEmail(tokenBilgisi.email);

    try {
      const yanit = await axios.get('http://localhost:7225/api/personeller', {
        headers: { Authorization: `Bearer ${token}` }, params: aktifFiltreler
      });
      setPersoneller(yanit.data.veriler);
      setSayfalama(yanit.data.sayfalama);
    } catch (err) {
      if (err.response?.status === 401) {
        alert("Oturum süreniz dolmuş."); localStorage.removeItem('token'); navigate('/login');
      } else { setHata("Veriler çekilemedi."); }
    }
  }, [navigate, aktifFiltreler]);

  useEffect(() => { verileriGetir(); }, [verileriGetir]);

  const filtreUygula = (key, value) => { setAktifFiltreler(prev => ({ ...prev, [key]: value, sayfa: 1 })); };
  const aramaYap = (e) => { e.preventDefault(); filtreUygula('arama', aramaMetni); };
  const sayfaDegistir = (yeniSayfa) => { if (yeniSayfa >= 1 && yeniSayfa <= sayfalama.toplamSayfa) { setAktifFiltreler(prev => ({ ...prev, sayfa: yeniSayfa })); } };

  const yeniEkleModaliniAc = () => { setDuzenlenecekId(null); setYeniPersonel({ adSoyad: '', email: '', sifre: '', rol: 'Personel' }); setEklemeHatasi(''); setModalAcikMi(true); };
  const duzenlemeModaliniAc = (kisi) => { setDuzenlenecekId(kisi.id); setYeniPersonel({ adSoyad: kisi.adSoyad, email: kisi.email, sifre: '', rol: kisi.rol }); setEklemeHatasi(''); setModalAcikMi(true); };
  
  const personelKaydet = async (e) => {
    e.preventDefault(); setEklemeHatasi(''); const token = localStorage.getItem('token');
    try {
      if (duzenlenecekId) {
        await axios.put(`http://localhost:7225/api/personeller/${duzenlenecekId}`, { adSoyad: yeniPersonel.adSoyad, email: yeniPersonel.email, rol: yeniPersonel.rol }, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post('http://localhost:7225/api/personeller', yeniPersonel, { headers: { Authorization: `Bearer ${token}` } });
      }
      setModalAcikMi(false); verileriGetir(); 
      setBildirim({ acik: true, tip: 'basari', mesaj: 'İşlem başarıyla tamamlandı.' });
    } catch (err) { setEklemeHatasi(err.response?.data?.mesaj || "İşlem hatası."); }
  };

  const silmeOnayiAc = (id, adSoyad) => {
    setSilmeOnayi({ acik: true, id, adSoyad });
  };

  const kesinSil = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:7225/api/personeller/${silmeOnayi.id}`, { headers: { Authorization: `Bearer ${token}` } });
      setSilmeOnayi({ acik: false, id: null, adSoyad: '' });
      verileriGetir(); 
      setBildirim({ acik: true, tip: 'basari', mesaj: 'Personel sistemden silindi.' });
    } catch (err) { 
      setSilmeOnayi({ acik: false, id: null, adSoyad: '' });
      setBildirim({ acik: true, tip: 'hata', mesaj: err.response?.data?.mesaj || 'Silme işlemi başarısız oldu.' });
    }
  };

  const navLinkStili = { color: '#b0c4de', textDecoration: 'none', padding: '12px 20px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '14px', fontWeight: '600' };
  const aktifNavStili = { ...navLinkStili, color: '#fff', background: 'rgba(52, 152, 219, 0.3)', border: '1px solid rgba(52, 152, 219, 0.5)' };
  const butonStili = (renk) => ({ background: renk, color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' });
  const inputStili = { padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box' };

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', minHeight: '100vh', padding: '40px 20px', boxSizing: 'border-box', background: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)', fontFamily: "'Segoe UI', sans-serif", color: '#fff' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
          <Link to="/dashboard" style={navLinkStili}>📊 Dashboard</Link>
          <div style={aktifNavStili}>👥 Personeller</div>
          <Link to="/departmanlar" style={navLinkStili}>🏢 Departmanlar</Link>
          <Link to="/profil" style={navLinkStili}>🔒 Profilim</Link>
        </div>

        <div style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(15px)', borderRadius: '16px', padding: '30px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px', marginBottom: '20px' }}>
            <h2 style={{ margin: 0, fontSize: '24px', letterSpacing: '0.5px' }}>👥 Personel Listesi</h2>
            {kullaniciRolu === 'Admin' && (
              <button onClick={yeniEkleModaliniAc} style={{ ...butonStili('linear-gradient(90deg, #27ae60, #2ecc71)'), padding: '10px 20px', fontSize: '14px' }}>+ Yeni Personel</button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', flexWrap: 'wrap', background: 'rgba(0,0,0,0.15)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <form onSubmit={aramaYap} style={{ display: 'flex', flex: '1', minWidth: '250px' }}>
              <input type="text" placeholder="Ad, Soyad veya E-Posta Ara..." value={aramaMetni} onChange={(e) => setAramaMetni(e.target.value)} style={{ ...inputStili, flex: '1', borderRadius: '8px 0 0 8px' }} />
              <button type="submit" style={{ padding: '0 20px', background: 'rgba(52, 152, 219, 0.8)', color: '#fff', border: 'none', borderRadius: '0 8px 8px 0', cursor: 'pointer', fontWeight: 'bold' }}>Ara</button>
            </form>
            <select value={aktifFiltreler.aktiflik} onChange={(e) => filtreUygula('aktiflik', e.target.value)} style={{ ...inputStili, width: 'auto', cursor: 'pointer' }}>
              <option value="hepsi" style={{ color: '#000' }}>Tümü</option>
              <option value="aktif" style={{ color: '#000' }}>Aktifler</option>
              <option value="pasif" style={{ color: '#000' }}>Pasifler</option>
            </select>
          </div>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                  <th style={{ padding: '15px', color: '#b0c4de', fontSize: '12px', textTransform: 'uppercase', borderRadius: '8px 0 0 8px' }}>Ad Soyad</th>
                  <th style={{ padding: '15px', color: '#b0c4de', fontSize: '12px', textTransform: 'uppercase' }}>E-Posta</th>
                  <th style={{ padding: '15px', color: '#b0c4de', fontSize: '12px', textTransform: 'uppercase' }}>Yetki Rolü</th>
                  <th style={{ padding: '15px', color: '#b0c4de', fontSize: '12px', textTransform: 'uppercase' }}>Kayıt Tarihi</th>
                  <th style={{ padding: '15px', color: '#b0c4de', fontSize: '12px', textTransform: 'uppercase', borderRadius: kullaniciRolu !== 'Admin' ? '0 8px 8px 0' : '0' }}>Durum</th>
                  {kullaniciRolu === 'Admin' && <th style={{ padding: '15px', color: '#b0c4de', fontSize: '12px', textTransform: 'uppercase', borderRadius: '0 8px 8px 0' }}>İşlemler</th>}
                </tr>
              </thead>
              <tbody>
                {personeller.map((kisi) => (
                  <tr key={kisi.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '15px', fontWeight: 'bold' }}>{kisi.adSoyad}</td>
                    <td style={{ padding: '15px', color: '#b0c4de' }}>{kisi.email}</td>
                    <td style={{ padding: '15px' }}>
                      <span style={{ background: kisi.rol === 'Admin' ? 'rgba(231, 76, 60, 0.2)' : 'rgba(46, 204, 113, 0.2)', color: kisi.rol === 'Admin' ? '#ff7675' : '#55efc4', padding: '5px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>{kisi.rol}</span>
                    </td>
                    <td style={{ padding: '15px', color: '#f1c40f', fontSize: '13px' }}>
                      {kisi.olusturulmaTarihi ? new Date(kisi.olusturulmaTarihi).toLocaleDateString('tr-TR') : '-'}
                    </td>
                    <td style={{ padding: '15px' }}>
                      {kisi.aktifMi ? <span style={{ color: '#55efc4', fontWeight: 'bold', fontSize: '13px' }}>🟢 Aktif</span> : <span style={{ color: '#ff7675', fontWeight: 'bold', fontSize: '13px' }}>🔴 Pasif</span>}
                    </td>
                    {kullaniciRolu === 'Admin' && (
                      <td style={{ padding: '15px', display: 'flex', gap: '8px' }}>
                        <button onClick={() => duzenlemeModaliniAc(kisi)} style={butonStili('rgba(52, 152, 219, 0.8)')}>Düzenle</button>
                        
                        {/* YENİ: Sadece e-postası bizimkiyle eşleşmeyen kişilere Sil butonu çıkar */}
                        {kisi.email !== aktifKullaniciEmail && (
                          <button onClick={() => silmeOnayiAc(kisi.id, kisi.adSoyad)} style={butonStili('rgba(231, 76, 60, 0.8)')}>Sil</button>
                        )}
                        
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {sayfalama.toplamSayfa > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '25px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ color: '#b0c4de', fontSize: '13px' }}>Toplam <strong>{sayfalama.toplamKayit}</strong> kayıt.</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => sayfaDegistir(sayfalama.mevcutSayfa - 1)} disabled={sayfalama.mevcutSayfa === 1} style={{ ...butonStili('rgba(255,255,255,0.1)'), opacity: sayfalama.mevcutSayfa === 1 ? 0.5 : 1 }}>&laquo; Önceki</button>
                <div style={{ display: 'flex', alignItems: 'center', padding: '0 15px', fontWeight: 'bold', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', fontSize: '13px' }}>{sayfalama.mevcutSayfa} / {sayfalama.toplamSayfa}</div>
                <button onClick={() => sayfaDegistir(sayfalama.mevcutSayfa + 1)} disabled={sayfalama.mevcutSayfa === sayfalama.toplamSayfa} style={{ ...butonStili('rgba(255,255,255,0.1)'), opacity: sayfalama.mevcutSayfa === sayfalama.toplamSayfa ? 0.5 : 1 }}>Sonraki &raquo;</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {modalAcikMi && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: '#1e272e', padding: '35px', borderRadius: '16px', width: '100%', maxWidth: '420px', boxShadow: '0 15px 35px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px' }}>{duzenlenecekId ? '✏️ Personel Güncelle' : '✨ Yeni Personel'}</h3>
            {eklemeHatasi && <p style={{ color: '#ff7675', background: 'rgba(214, 48, 49, 0.2)', padding: '10px', borderRadius: '6px' }}>{eklemeHatasi}</p>}
            <form onSubmit={personelKaydet} style={{ marginTop: '20px' }}>
              <div style={{ marginBottom: '15px' }}><label style={{ display: 'block', color: '#b0c4de', fontSize: '12px' }}>Ad Soyad</label><input type="text" required value={yeniPersonel.adSoyad} onChange={(e) => setYeniPersonel({...yeniPersonel, adSoyad: e.target.value})} style={{...inputStili, width: '100%'}} /></div>
              <div style={{ marginBottom: '15px' }}><label style={{ display: 'block', color: '#b0c4de', fontSize: '12px' }}>E-Posta</label><input type="email" required value={yeniPersonel.email} onChange={(e) => setYeniPersonel({...yeniPersonel, email: e.target.value})} style={{...inputStili, width: '100%'}} /></div>
              {!duzenlenecekId && (<div style={{ marginBottom: '15px' }}><label style={{ display: 'block', color: '#b0c4de', fontSize: '12px' }}>Geçici Şifre</label><input type="password" required value={yeniPersonel.sifre} onChange={(e) => setYeniPersonel({...yeniPersonel, sifre: e.target.value})} style={{...inputStili, width: '100%'}} /></div>)}
              
              {/* YENİ: Eğer kişi kendini düzenliyorsa rolünü değiştirmesine izin verme! */}
              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', color: '#b0c4de', fontSize: '12px' }}>Yetki Rolü</label>
                <select 
                  value={yeniPersonel.rol} 
                  onChange={(e) => setYeniPersonel({...yeniPersonel, rol: e.target.value})} 
                  disabled={duzenlenecekId && yeniPersonel.email === aktifKullaniciEmail}
                  style={{...inputStili, width: '100%', opacity: (duzenlenecekId && yeniPersonel.email === aktifKullaniciEmail) ? 0.5 : 1}}
                >
                  <option value="Personel" style={{color: '#000'}}>Personel</option>
                  <option value="Admin" style={{color: '#000'}}>Admin</option>
                </select>
                {(duzenlenecekId && yeniPersonel.email === aktifKullaniciEmail) && <small style={{color: '#f1c40f', display: 'block', marginTop: '5px'}}>* Kendi rolünüzü değiştiremezsiniz.</small>}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setModalAcikMi(false)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>İptal</button>
                <button type="submit" style={{ padding: '10px 20px', background: 'linear-gradient(90deg, #3498db, #2980b9)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>{duzenlenecekId ? 'Güncelle' : 'Kaydet'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {silmeOnayi.acik && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#1e1e1e', padding: '40px', borderRadius: '16px', boxShadow: '0 15px 35px rgba(0,0,0,0.5)', textAlign: 'center', maxWidth: '350px', borderTop: '6px solid #e74c3c' }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>⚠️</div>
            <h3 style={{ color: '#fff', margin: '0 0 15px 0', fontSize: '24px' }}>Emin misiniz?</h3>
            <p style={{ color: '#aaa', lineHeight: '1.6', marginBottom: '25px', fontSize: '15px' }}>
              <strong style={{color: '#fff'}}>{silmeOnayi.adSoyad}</strong> isimli personeli sistemden kalıcı olarak silmek üzeresiniz.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button onClick={() => setSilmeOnayi({ acik: false, id: null, adSoyad: '' })} style={{ padding: '12px 20px', borderRadius: '8px', border: 'none', background: '#333', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>İptal</button>
              <button onClick={kesinSil} style={{ padding: '12px 20px', borderRadius: '8px', border: 'none', background: '#e74c3c', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>Evet, Sil</button>
            </div>
          </div>
        </div>
      )}

      {bildirim.acik && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#1e1e1e', padding: '40px', borderRadius: '16px', textAlign: 'center', maxWidth: '350px', borderTop: `6px solid ${bildirim.tip === 'basari' ? '#2ecc71' : '#e74c3c'}` }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>{bildirim.tip === 'basari' ? '✅' : '❌'}</div>
            <h3 style={{ color: '#fff', margin: '0 0 15px 0', fontSize: '24px' }}>{bildirim.tip === 'basari' ? 'İşlem Başarılı' : 'Hata!'}</h3>
            <p style={{ color: '#aaa', marginBottom: '25px' }}>{bildirim.mesaj}</p>
            <button onClick={() => setBildirim({ acik: false, tip: '', mesaj: '' })} style={{ padding: '12px 30px', borderRadius: '8px', background: '#333', color: '#fff', border: 'none', cursor: 'pointer' }}>Kapat</button>
          </div>
        </div>
      )}

    </div>
  );
}