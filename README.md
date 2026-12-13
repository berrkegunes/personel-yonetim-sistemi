# Personel Yönetim Sistemi (Staj Projesi)

> **Staj Projesi (Internship Project):** Yazılım stajı sürecinde geliştirilen, JWT tabanlı kimlik doğrulama destekli, ASP.NET Core Web API ve React (Vite) tabanlı kurumsal personel ve departman yönetim uygulamasıdır.

## Özellikler

- **Kimlik Doğrulama (JWT Auth):** Güvenli kullanıcı girişi, token tabanlı yetkilendirme ve şifre değiştirme/profil yönetimi (`AuthController`, `ProfilController`).
- **Dashboard:** Personel ve departman özet metrikleri (`DashboardController`).
- **Personel Yönetimi (CRUD):** Personel ekleme, güncelleme, silme ve ad/soyad/e-posta ile anlık arama (`PersonellerController`).
- **Departman Yönetimi:** Departman listeleme, oluşturma ve düzenleme (`DepartmanlarController`).
- **API Dokümantasyonu:** Swagger / OpenAPI entegrasyonu.

## Teknoloji Yığını

- **Backend:** ASP.NET Core Web API (C# / .NET), Entity Framework Core, SQL Server, JWT Bearer Authentication, Swagger
- **Frontend:** React 19, Vite, React Router, Axios

## Kurulum

### 1. Backend
Örnek yapılandırma dosyasını kopyalayın ve kendi veritabanı bağlantı bilginiz ile güçlü bir JWT anahtarı belirleyin:

```bash
cp backend/personel-yonetim-api/personel-yonetim-api/appsettings.example.json backend/personel-yonetim-api/personel-yonetim-api/appsettings.json
```

Ardından veritabanı migration'larını uygulayıp API'yi başlatın:

```bash
cd backend/personel-yonetim-api/personel-yonetim-api
dotnet ef database update
dotnet run
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
