import axios from 'axios';

// Backend sunucumuzun çalıştığı ana adresi buraya yazıyoruz.
// NOT: Buradaki adresi, kendi C# terminalinde veya Swagger'da gördüğün adrese göre güncelle!
const BASE_URL = 'http://localhost:7225'; 

const axiosInstance = axios.create({
    baseURL: BASE_URL,
    // Sunucuya 10 saniye içinde bağlanamazsa isteği iptal et (Timeout)
    timeout: 10000, 
    // Giden ve gelen verilerin JSON formatında olacağını belirtiyoruz
    headers: {
        'Content-Type': 'application/json'
    }
});

// (İleride JWT Token işlemlerini tam bu araya ekleyeceğiz)

export default axiosInstance;