# Panduan Setup dan Testing SIMA BPJS

## Prerequisites

### Software yang Diperlukan
- **.NET 9.0 SDK** - untuk backend API
- **Node.js 18+** - untuk frontend React
- **MySQL Server** - untuk database
- **Git** - untuk version control

### Tools Development
- **Visual Studio Code** - editor yang direkomendasikan
- **Postman** - untuk testing API
- **MySQL Workbench** - untuk manajemen database

## Setup Database

### 1. Install MySQL
```bash
# Windows (dengan Chocolatey)
choco install mysql

# Ubuntu/Debian
sudo apt update
sudo apt install mysql-server

# macOS (dengan Homebrew)
brew install mysql
```

### 2. Buat Database
```sql
CREATE DATABASE sima_bpjs;
CREATE USER 'bpjs_user'@'localhost' IDENTIFIED BY 'bpjs_password';
GRANT ALL PRIVILEGES ON sima_bpjs.* TO 'bpjs_user'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Import Database Schema
```bash
cd sima_Bpjs_api/database
mysql -u bpjs_user -p sima_bpjs < sima_bpjs.sql
```

## Setup Backend API

### 1. Navigate ke Folder Backend
```bash
cd sima_Bpjs_api
```

### 2. Restore Dependencies
```bash
dotnet restore
```

### 3. Update Connection String
Edit file `appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "server=localhost;port=3306;database=sima_bpjs;user=bpjs_user;password=bpjs_password;"
  }
}
```

### 4. Run Backend
```bash
dotnet run
```

Backend akan berjalan di `http://localhost:5189`

## Setup Frontend

### 1. Navigate ke Folder Root
```bash
cd ..
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`

## Quick Start (Menggunakan Script)

### Windows
```bash
start.bat
```

### Linux/macOS
```bash
./start.sh
```

## Testing

### 1. Test API Connection
Akses `http://localhost:5189/swagger` untuk melihat dokumentasi API.

### 2. Test Login
Gunakan kredensial berikut untuk testing:

#### Admin Account
```json
{
  "emailOrPhone": "admin_bpjs",
  "password": "admin123"
}
```

#### User Account
```json
{
  "emailOrPhone": "user_biasa", 
  "password": "user123"
}
```

### 3. Create Test Data

#### Register User Baru
```bash
curl -X POST "http://localhost:5189/api/Auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_user",
    "password": "test123",
    "nik": "3201012345670001",
    "role": "USER",
    "email": "test@example.com",
    "phoneNumber": "081234567890"
  }'
```

#### Login
```bash
curl -X POST "http://localhost:5189/api/Auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "emailOrPhone": "test_user",
    "password": "test123"
  }'
```

#### Create BPJS Participant
```bash
curl -X POST "http://localhost:5189/api/Bpjs" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "nik": "3201012345670001",
    "faskesUtama": "RSUD Jakarta",
    "kelasPerawatan": "KELAS III",
    "tanggalDaftar": "2025-01-27T00:00:00"
  }'
```

## Troubleshooting

### Backend Issues

#### Database Connection Error
```
Error: Unable to connect to any of the specified MySQL hosts
```
**Solution:**
1. Pastikan MySQL server berjalan
2. Check connection string di `appsettings.json`
3. Verify database dan user sudah dibuat

#### Port Already in Use
```
Error: Address already in use
```
**Solution:**
1. Kill process yang menggunakan port 5189
2. Atau ganti port di `Properties/launchSettings.json`

### Frontend Issues

#### API Connection Failed
**Solution:**
1. Pastikan backend API berjalan
2. Check CORS configuration di backend
3. Verify API_BASE_URL di `src/services/api.js`

#### Build Errors
**Solution:**
1. Clear node_modules: `rm -rf node_modules && npm install`
2. Clear cache: `npm cache clean --force`
3. Update dependencies: `npm update`

### Database Issues

#### Table Not Found
```
Error: Table 'sima_bpjs.bpjs' doesn't exist
```
**Solution:**
1. Import database schema dari `sima_Bpjs_api/database/sima_bpjs.sql`
2. Atau jalankan migration: `dotnet ef database update`

## Development Workflow

### 1. Development
1. Start backend API
2. Start frontend development server
3. Make changes to code
4. Test in browser

### 2. Testing
1. Test API endpoints dengan Postman
2. Test frontend functionality
3. Test integration antara frontend dan backend

### 3. Debugging
1. Check browser console untuk frontend errors
2. Check backend logs untuk API errors
3. Use browser dev tools untuk network requests

## Production Deployment

### Backend
1. Build: `dotnet build --configuration Release`
2. Publish: `dotnet publish --configuration Release`
3. Deploy ke server

### Frontend
1. Build: `npm run build`
2. Deploy folder `dist` ke web server

### Database
1. Setup production MySQL server
2. Import production data
3. Update connection string

## Monitoring

### Health Checks
- Backend: `http://localhost:5189/api/Auth/test`
- Frontend: Check browser console

### Logs
- Backend logs: Console output saat running
- Frontend logs: Browser dev tools console

## Support

### Dokumentasi
- API Documentation: `sima_Bpjs_api/DOKUMENTASI_API_SIMA_BPJS.md`
- Integration Guide: `INTEGRASI_API.md`

### Common Commands
```bash
# Backend
dotnet run                    # Run backend
dotnet build                  # Build backend
dotnet test                   # Run tests

# Frontend  
npm run dev                   # Development server
npm run build                 # Build for production
npm run preview               # Preview production build
npm run lint                  # Run linter
```

### Reset Everything
```bash
# Stop all processes
# Delete node_modules
rm -rf node_modules
npm install

# Reset database
mysql -u bpjs_user -p -e "DROP DATABASE sima_bpjs; CREATE DATABASE sima_bpjs;"
mysql -u bpjs_user -p sima_bpjs < sima_Bpjs_api/database/sima_bpjs.sql
```
