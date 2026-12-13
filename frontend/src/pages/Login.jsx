import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  
  const [bildirim, setBildirim] = useState({ acik: false, tip: '', mesaj: '' }); 
  const [yukleniyor, setYukleniyor] = useState(false);
  
  const navigate = useNavigate();

  const girisYap = async (e) => {
    e.preventDefault();
    setYukleniyor(true);
    setBildirim({ acik: false, tip: '', mesaj: '' }); 

    try {
      const yanit = await axios.post('http://localhost:7225/api/auth/login', { email, sifre });
      
      localStorage.setItem('token', yanit.data.token);
      
      setBildirim({ 
        acik: true, 
        tip: 'basari', 
        mesaj: 'Giriş başarılı! Yönetim paneline yönlendiriliyorsunuz...' 
      });
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);

    } catch (err) {
      setBildirim({
        acik: true,
        tip: 'hata',
        mesaj: err.response?.data?.mesaj || 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.'
      });
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    /* Kenar boşluklarını sıfırlayan tam ekran arka plan */
    <div style={{ 
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      minHeight: '100vh', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      background: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)', 
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif" 
    }}>
      
      <div style={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        backdropFilter: 'blur(15px)', 
        padding: '50px', 
        borderRadius: '20px', 
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)', 
        width: '100%', 
        maxWidth: '400px', 
        border: '1px solid rgba(255,255,255,0.1)' 
      }}>
        
        {/* Başlık Alanı Sadeleştirildi */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ color: '#fff', margin: '0 0 10px 0', fontSize: '28px', letterSpacing: '1px', fontWeight: '800' }}>
            Personel Yönetim Sistemi
          </h1>
          <p style={{ color: '#b0c4de', margin: 0, fontSize: '15px', letterSpacing: '0.5px' }}>
            Güvenli Giriş Paneli
          </p>
        </div>

        <form onSubmit={girisYap} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          
          <div>
            <label style={{ color: '#ccc', fontSize: '12px', fontWeight: '600', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>
              E-Posta Adresi
            </label>
            <input 
              type="email" 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              style={{ 
                width: '100%', 
                padding: '15px', 
                borderRadius: '8px', 
                border: '1px solid rgba(255,255,255,0.2)', 
                background: 'rgba(0,0,0,0.2)', 
                color: '#fff', 
                fontSize: '15px', 
                outline: 'none', 
                boxSizing: 'border-box' 
              }} 
              placeholder="ornek@sirket.com" 
            />
          </div>
          
          <div>
            <label style={{ color: '#ccc', fontSize: '12px', fontWeight: '600', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Şifre
            </label>
            <input 
              type="password" 
              required 
              value={sifre} 
              onChange={(e) => setSifre(e.target.value)} 
              style={{ 
                width: '100%', 
                padding: '15px', 
                borderRadius: '8px', 
                border: '1px solid rgba(255,255,255,0.2)', 
                background: 'rgba(0,0,0,0.2)', 
                color: '#fff', 
                fontSize: '15px', 
                outline: 'none', 
                boxSizing: 'border-box' 
              }} 
              placeholder="••••••••" 
            />
          </div>

          <button 
            type="submit" 
            disabled={yukleniyor} 
            style={{ 
              marginTop: '10px', 
              padding: '15px', 
              borderRadius: '8px', 
              border: 'none', 
              background: 'linear-gradient(90deg, #3498db, #2980b9)', 
              color: '#fff', 
              fontSize: '16px', 
              fontWeight: 'bold', 
              cursor: yukleniyor ? 'wait' : 'pointer', 
              boxShadow: '0 4px 15px rgba(52, 152, 219, 0.4)',
              transition: 'all 0.3s ease'
            }}
          >
            {yukleniyor ? 'Giriş Yapılıyor...' : 'Sisteme Giriş Yap'}
          </button>
        </form>
      </div>

      {/* Merkezi Bildirim (Modal) */}
      {bildirim.acik && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          width: '100vw', 
          height: '100vh', 
          background: 'rgba(0,0,0,0.7)', 
          backdropFilter: 'blur(8px)', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          zIndex: 9999 
        }}>
          <div style={{ 
            background: '#1e1e1e', 
            padding: '40px', 
            borderRadius: '16px', 
            boxShadow: '0 15px 35px rgba(0,0,0,0.5)', 
            textAlign: 'center', 
            maxWidth: '350px', 
            borderTop: `6px solid ${bildirim.tip === 'basari' ? '#2ecc71' : '#e74c3c'}` 
          }}>
            
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>
              {bildirim.tip === 'basari' ? '' : ''}
            </div>
            
            <h3 style={{ color: '#fff', margin: '0 0 15px 0', fontSize: '24px' }}>
              {bildirim.tip === 'basari' ? 'Harika!' : 'Hata Oluştu!'}
            </h3>
            
            <p style={{ color: '#aaa', lineHeight: '1.6', marginBottom: '25px', fontSize: '15px' }}>
              {bildirim.mesaj}
            </p>

            {bildirim.tip === 'hata' && (
              <button 
                onClick={() => setBildirim({ ...bildirim, acik: false })} 
                style={{ 
                  padding: '12px 30px', 
                  borderRadius: '25px', 
                  border: 'none', 
                  background: '#333', 
                  color: '#fff', 
                  fontWeight: 'bold', 
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Tekrar Dene
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
}