# Integrasi Klaim dan Layanan Aduan BPJS

## 📋 Ringkasan

Dokumentasi ini menjelaskan implementasi fitur **Manajemen Klaim** dan **Layanan Aduan** yang telah diintegrasikan dengan backend API SIMA BPJS.

## 🎯 Fitur yang Ditambahkan

### 1. Manajemen Klaim
Fitur untuk mengelola klaim BPJS dari peserta yang menggunakan layanan kesehatan di fasilitas kesehatan (Faskes).

**Fitur Utama:**
- ✅ Lihat semua data klaim dengan detail lengkap
- ✅ Filter klaim berdasarkan status (PENDING, DISETUJUI, DITOLAK)
- ✅ Pencarian klaim berdasarkan No. BPJS, Nama, Faskes, atau Diagnosis
- ✅ Tambah klaim baru (Admin only)
- ✅ Edit data klaim (Admin only)
- ✅ Approve/Setujui klaim (Admin only)
- ✅ Tolak klaim dengan catatan (Admin only)
- ✅ Lihat detail klaim lengkap
- ✅ Dashboard statistik klaim (Total, Pending, Disetujui, Ditolak)

**Data Klaim:**
- ID Klaim
- Peserta BPJS (No. BPJS & Nama)
- Faskes (Fasilitas Kesehatan)
- Tanggal Pengajuan
- Diagnosis
- Tindakan Medis
- Biaya yang Diajukan
- Biaya yang Disetujui
- Status (PENDING/DISETUJUI/DITOLAK)
- Catatan

### 2. Layanan Aduan
Fitur untuk mengelola pengaduan/keluhan dari peserta BPJS terkait pelayanan.

**Fitur Utama:**
- ✅ Lihat semua data aduan
- ✅ Filter aduan berdasarkan status (BARU, DIPROSES, SELESAI)
- ✅ Pencarian aduan berdasarkan Nama, No. Kartu, Kategori, atau Deskripsi
- ✅ Tambah aduan baru (Semua user)
- ✅ Edit data aduan (Admin only)
- ✅ Ubah status aduan (BARU → DIPROSES → SELESAI) (Admin only)
- ✅ Lihat detail aduan lengkap
- ✅ Dashboard statistik aduan (Total, Baru, Diproses, Selesai)
- ✅ Prioritas aduan (RENDAH, NORMAL, TINGGI)

**Data Aduan:**
- ID Aduan
- Nama Pengadu
- No. Kartu BPJS (Opsional)
- Kategori (Pelayanan, Pembayaran, Klaim, Pendaftaran, Faskes, Lainnya)
- Deskripsi Aduan
- Prioritas (RENDAH/NORMAL/TINGGI)
- Status (BARU/DIPROSES/SELESAI)
- Tanggal Dibuat
- Tanggal Selesai

## 📁 File yang Dibuat/Dimodifikasi

### File Baru:
1. **`src/components/KlaimManagement.jsx`**
   - Component React untuk manajemen klaim
   - Fitur CRUD lengkap dengan modal
   - Integrasi dengan API backend

2. **`src/components/AduanManagement.jsx`**
   - Component React untuk layanan aduan
   - Fitur CRUD lengkap dengan modal
   - Integrasi dengan API backend

### File yang Dimodifikasi:
1. **`src/services/api.js`**
   - Menambahkan `klaimService` dengan method:
     - `getAll(filters)` - Get semua klaim dengan filter
     - `getById(id)` - Get klaim by ID
     - `create(klaimData)` - Buat klaim baru
     - `update(id, klaimData)` - Update klaim
     - `approve(id, biayaDisetujui)` - Approve klaim
     - `deny(id, catatan)` - Tolak klaim
   
   - Menambahkan `aduanService` dengan method:
     - `getAll(status)` - Get semua aduan dengan filter status
     - `getById(id)` - Get aduan by ID
     - `create(aduanData)` - Buat aduan baru
     - `update(id, aduanData)` - Update aduan
     - `changeStatus(id, status)` - Ubah status aduan

2. **`src/App.jsx`**
   - Import component KlaimManagement dan AduanManagement
   - Import klaimService dan aduanService
   - Menambahkan tab "Klaim" di sidebar
   - Menambahkan tab "Layanan Aduan" di sidebar
   - Menambahkan quick action buttons di dashboard
   - Mengubah tab "Manajemen Faskes" dari "klaim" menjadi "faskes"

3. **`src/App.css`**
   - Menambahkan styling untuk modal (overlay, content, header, footer)
   - Menambahkan styling untuk form (input, select, textarea)
   - Menambahkan styling untuk detail grid
   - Menambahkan status colors (baru, diproses, selesai, disetujui, ditolak)
   - Menambahkan button variant (btn-danger)
   - Menambahkan responsive design untuk modal

## 🔌 Integrasi Backend API

### Klaim API Endpoints:
```
GET    /api/Klaim                    - Get all klaim (dengan filter)
GET    /api/Klaim/{id}               - Get klaim by ID
POST   /api/Klaim                    - Create klaim baru (Admin only)
PUT    /api/Klaim/{id}               - Update klaim (Admin only)
POST   /api/Klaim/{id}/approve       - Approve klaim (Admin only)
POST   /api/Klaim/{id}/deny          - Deny klaim (Admin only)
```

### Aduan API Endpoints:
```
GET    /api/Aduan                    - Get all aduan (dengan filter)
GET    /api/Aduan/{id}               - Get aduan by ID
POST   /api/Aduan                    - Create aduan baru
PUT    /api/Aduan/{id}               - Update aduan (Admin only)
POST   /api/Aduan/{id}/status        - Change status aduan (Admin only)
```

## 🎨 UI/UX Features

### Modal Dialog
- Animasi slide-in yang smooth
- Backdrop blur effect
- Responsive design untuk mobile
- Close button dengan animasi rotate
- Form validation

### Statistics Cards
- Real-time counting dari data
- Color-coded untuk status berbeda
- Icon yang intuitif

### Data Table
- Sortable columns
- Search & filter functionality
- Pagination ready
- Responsive overflow

### Status Badges
- Color-coded berdasarkan status
- Visual feedback yang jelas
- Consistent design

### Priority Indicators
- Color-coded (Tinggi: Red, Normal: Orange, Rendah: Green)
- Visual hierarchy yang jelas

## 🔐 Role-Based Access Control

### Admin:
- ✅ Lihat semua klaim dan aduan
- ✅ Tambah, edit, approve/deny klaim
- ✅ Tambah, edit, ubah status aduan
- ✅ Akses penuh ke semua fitur

### Petugas:
- ✅ Lihat semua klaim dan aduan
- ✅ Lihat detail klaim dan aduan
- ❌ Tidak bisa approve/deny klaim
- ❌ Tidak bisa ubah status aduan

### User Biasa:
- ✅ Bisa submit aduan baru
- ✅ Lihat detail aduan sendiri
- ❌ Tidak bisa akses dashboard admin

## 🚀 Cara Menggunakan

### Mengelola Klaim:

1. **Lihat Daftar Klaim:**
   - Klik tab "Klaim" di sidebar
   - Gunakan search box untuk mencari klaim
   - Gunakan filter status untuk menyaring data

2. **Tambah Klaim Baru (Admin):**
   - Klik tombol "+ Tambah Klaim"
   - Isi form dengan data lengkap
   - Pilih peserta BPJS dan Faskes
   - Masukkan diagnosis, tindakan, dan biaya
   - Klik "Simpan"

3. **Approve/Deny Klaim (Admin):**
   - Klik tombol "Setujui" untuk approve
   - Masukkan biaya yang disetujui
   - Atau klik "Tolak" dan masukkan alasan

4. **Lihat Detail Klaim:**
   - Klik tombol "Detail" pada baris klaim
   - Modal akan menampilkan semua informasi lengkap

### Mengelola Aduan:

1. **Lihat Daftar Aduan:**
   - Klik tab "Layanan Aduan" di sidebar
   - Gunakan search box untuk mencari aduan
   - Gunakan filter status untuk menyaring data

2. **Tambah Aduan Baru:**
   - Klik tombol "+ Tambah Aduan"
   - Isi nama pengadu dan deskripsi aduan
   - Pilih kategori dan prioritas
   - No. Kartu BPJS opsional
   - Klik "Simpan"

3. **Proses Aduan (Admin):**
   - Klik "Proses" untuk mengubah status BARU → DIPROSES
   - Klik "Selesai" untuk mengubah status DIPROSES → SELESAI

4. **Lihat Detail Aduan:**
   - Klik tombol "Detail" pada baris aduan
   - Modal akan menampilkan semua informasi lengkap

## 📊 Dashboard Integration

Dashboard utama sekarang menampilkan:
- Quick action buttons untuk Klaim dan Layanan Aduan
- Statistik real-time dari semua modul
- Akses cepat ke semua fitur

## 🎯 Testing

Untuk testing fitur ini:

1. **Start Backend API:**
   ```bash
   cd d:\react.js\tugas_security\sima_Bpjs_api
   dotnet run
   ```

2. **Start Frontend:**
   ```bash
   cd d:\react.js\tugas_security\bpjs_kesehatan
   npm run dev
   ```

3. **Login sebagai Admin:**
   - Email/Phone: admin credentials
   - Password: admin password

4. **Test Klaim:**
   - Buat klaim baru
   - Approve/deny klaim
   - Filter dan search

5. **Test Aduan:**
   - Submit aduan baru
   - Ubah status aduan
   - Filter dan search

## 🔧 Troubleshooting

### Error: "Failed to fetch"
- Pastikan backend API sudah running
- Check proxy configuration di `vite.config.js`
- Verify API base URL di `src/services/api.js`

### Error: "Unauthorized"
- Pastikan sudah login
- Check token di localStorage
- Verify role permissions

### Data tidak muncul
- Check console untuk error messages
- Verify API response format
- Check network tab di browser DevTools

## 📝 Notes

- Semua form memiliki validasi client-side
- API calls menggunakan async/await dengan error handling
- Loading states ditampilkan saat fetch data
- Modal dapat ditutup dengan klik overlay atau tombol close
- Responsive design untuk mobile dan tablet

## 🎉 Kesimpulan

Fitur Manajemen Klaim dan Layanan Aduan telah berhasil diintegrasikan dengan backend API. Kedua fitur ini memberikan kemampuan lengkap untuk mengelola klaim kesehatan dan menangani pengaduan peserta BPJS dengan interface yang modern dan user-friendly.
