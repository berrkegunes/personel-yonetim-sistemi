import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import Login from './pages/Login.jsx' // 1. YENİ EKLENEN SATIR: Bileşenimizi içeri aktarıyoruz
import './index.css'
import Personeller from './pages/Personeller.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Departmanlar from './pages/Departmanlar.jsx'
import Profil from './pages/Profil.jsx';

// 1. Rotalarımızı (Linklerimizi) Tanımlıyoruz
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />, // Ana linke girilince App bileşeni açılsın
  },
  {
    path: "/login",
    element: <Login />, // 2. DEĞİŞEN SATIR: Artık geçici div değil, kendi sayfamız çalışacak
  },
  {
    path: "/personeller",
    element: <Personeller/>,
  },
  {
    path: "/dashboard",
    element: <Dashboard/>,
  },
  {
  path: "/departmanlar",
  element: <Departmanlar />,
  },
  {
  path: "/profil",
  element: <Profil />,
  }
  
]);

// 2. Projeyi Router ile Birlikte Çalıştırıyoruz
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)