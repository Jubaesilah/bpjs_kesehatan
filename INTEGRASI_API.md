# Dokumentasi Integrasi API SIMA BPJS dengan Frontend

## Deskripsi
Dokumen ini menjelaskan integrasi antara API backend `sima_Bpjs_api` dengan frontend React `bpjs_kesehatan`.

## Struktur Integrasi

### 1. Service Layer (`src/services/api.js`)
File ini berisi semua service untuk komunikasi dengan API backend:

- **authService**: Menangani autentikasi (login, register, test API)
- **bpjsService**: Menangani data peserta BPJS (CRUD, approve, deactivate)
- **ktpService**: Menangani data KTP/KK
- **pembayaranService**: Menangani data pembayaran
- **dashboardService**: Menangani statistik dashboard

### 2. Context Management (`src/contexts/AppContext.jsx`)
Menggunakan React Context untuk manajemen state global:

- State autentikasi
- User information
- Loading states
- Error handling

### 3. Komponen Utama

#### Login (`src/login/login.jsx`)
- Integrasi dengan API login
- Validasi kredensial
- Error handling
- Redirect setelah login berhasil

#### Dashboard (`src/App.jsx`)
- Menampilkan statistik real-time dari API
- Data peserta dengan status
- Data pembayaran
- Aksi approve peserta (untuk admin)

#### Tambah Peserta (`src/components/TambahPeserta.jsx`)
- Form untuk menambah peserta baru
- Validasi NIK
- Integrasi dengan API create BPJS

## Fitur yang Sudah Diintegrasikan

### ✅ Autentikasi
- Login dengan username/email/phone
- JWT token management
- Auto-redirect jika tidak terautentikasi
- Logout functionality

### ✅ Dashboard
- Statistik peserta (total, aktif, pending)
- Statistik pembayaran
- Data real-time dari API

### ✅ Data Peserta
- Menampilkan semua peserta
- Approve peserta (admin only)
- Tambah peserta baru
- Status tracking (PENDING → AKTIF → NONAKTIF)

### ✅ Data Pembayaran
- Menampilkan semua pembayaran
- Update status pembayaran
- Mark as paid functionality

## Konfigurasi

### API Base URL
```javascript
const API_BASE_URL = 'http://localhost:5189/api';
```

### Authentication
Menggunakan JWT Bearer Token yang disimpan di localStorage:
- `bpjs_token`: JWT token dari API
- `bpjs_user`: Data user yang login
- `bpjs_authenticated`: Flag autentikasi

## Endpoints yang Digunakan

### Authentication
- `POST /api/Auth/login` - Login user
- `POST /api/Auth/register` - Register user
- `GET /api/Auth/test` - Test API connection

### BPJS
- `GET /api/Bpjs` - Get all participants
- `POST /api/Bpjs` - Create new participant
- `POST /api/Bpjs/{id}/approve` - Approve participant (Admin)
- `POST /api/Bpjs/{id}/deactivate` - Deactivate participant (Admin)

### Pembayaran
- `GET /api/Pembayaran` - Get all payments
- `POST /api/Pembayaran` - Create new payment
- `PUT /api/Pembayaran/{id}` - Update payment

## Error Handling

### API Connection Error
```javascript
const apiTest = await testApi();
if (!apiTest.success) {
  setError('Tidak dapat terhubung ke server. Pastikan backend API berjalan.');
  return;
}
```

### Login Error
```javascript
const result = await login(formData.emailOrPhone, formData.password);
if (!result.success) {
  setError(result.error || 'Login gagal. Periksa kredensial Anda.');
}
```

## Security Features

### JWT Token Management
- Token disimpan di localStorage
- Automatic token inclusion dalam header
- Token validation pada setiap request

### Role-based Access Control
- Admin dapat approve/deactivate peserta
- User biasa hanya dapat melihat data
- Role checking di frontend dan backend

## Testing

### Manual Testing
1. Start backend API: `dotnet run` di folder `sima_Bpjs_api`
2. Start frontend: `npm run dev` di folder root
3. Test login dengan kredensial yang ada di database
4. Test semua fitur CRUD

### Test Data
Gunakan data testing yang tersedia di `sima_Bpjs_api/CONTOH_DATA_JSON_REAL.json`

## Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Pastikan backend API berjalan di port 5189
   - Check CORS configuration
   - Verify API_BASE_URL

2. **Authentication Failed**
   - Check JWT token validity
   - Verify user credentials
   - Check localStorage data

3. **Data Not Loading**
   - Check network requests di browser dev tools
   - Verify API response format
   - Check error handling

## Next Steps

### Fitur yang Bisa Ditambahkan
1. **Search & Filter**: Implementasi pencarian dan filter data
2. **Pagination**: Untuk data yang banyak
3. **Export Data**: Export ke Excel/PDF
4. **Notifications**: Real-time notifications
5. **Audit Log**: Log semua aktivitas user
6. **Dashboard Charts**: Visualisasi data dengan charts

### Performance Optimization
1. **Lazy Loading**: Load komponen saat diperlukan
2. **Caching**: Cache data API untuk performa lebih baik
3. **Debouncing**: Untuk search input
4. **Virtual Scrolling**: Untuk tabel dengan data banyak

## Dependencies

### Frontend
- React 19.1.1
- Vite 7.1.2
- ESLint untuk code quality

### Backend
- .NET 9.0
- Entity Framework Core
- MySQL Database
- JWT Authentication

## Support

Untuk pertanyaan atau issues, silakan:
1. Check dokumentasi API di `sima_Bpjs_api/DOKUMENTASI_API_SIMA_BPJS.md`
2. Review error logs di browser console
3. Check backend logs
