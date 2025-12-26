import { useState, useEffect, useMemo, useRef } from 'react'
import './App.css'
import { useApp } from './contexts/AppContext'
import { dashboardService, bpjsService, pembayaranService, faskesService, klaimService, aduanService, ktpService } from './services/api'
import TambahPeserta from './components/TambahPeserta'
import TambahPembayaran from './components/TambahPembayaran'
import KlaimManagement from './components/KlaimManagement'
import AduanManagement from './components/AduanManagement'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

// Helper function to get gender-appropriate name
const getGenderName = (jenisKelamin) => {
  if (jenisKelamin === 'P') {
    return 'Peserta Wanita';
  } else if (jenisKelamin === 'L') {
    return 'Peserta Pria';
  } else {
    return 'Peserta';
  }
};

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function App() {
  const { isAuthenticated, user, logout, authChecked } = useApp()
  const [activeTab, setActiveTab] = useState('dashboard')
  const searchInputRef = useRef(null)
  const [dashboardStats, setDashboardStats] = useState(null)
  const [pesertaData, setPesertaData] = useState([])
  const [pembayaranData, setPembayaranData] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  
  // Tambah state:
  const [searchPeserta, setSearchPeserta] = useState('')
  const [searchFaskes, setSearchFaskes] = useState('')
  const [currentPageFaskes, setCurrentPageFaskes] = useState(1)
  const itemsPerPageFaskes = 10
  
  // Add report filter state
  const [reportFilter, setReportFilter] = useState({
    year: '',
    status: ''
  })

  // Temporary/mock faskes data
  const [faskesData, setFaskesData] = useState([]);
  const [isLoadingFaskes, setIsLoadingFaskes] = useState(false);
  const [faskesError, setFaskesError] = useState(null);

  useEffect(() => {
    // Wait until auth check completed before deciding navigation
    if (!authChecked) return;
    if (!isAuthenticated) {
      window.location.href = '/login.html';
      return;
    }
    
    // Check if user has admin/petugas role
    if (user && user.role) {
      const userRole = user.role.toUpperCase();
      if (userRole !== 'ADMIN' && userRole !== 'PETUGAS') {
        // Clear session and redirect to login with error
        logout();
        alert('⚠️ Akses Ditolak: Anda tidak memiliki izin untuk mengakses dashboard admin. Silakan gunakan aplikasi peserta BPJS.');
        window.location.href = '/login.html';
        return;
      }
    }
  }, [isAuthenticated, authChecked, user, logout]);

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
      loadPesertaData();
      loadPembayaranData();
      loadFaskesData(); // Load faskes data untuk dashboard
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (activeTab === 'klaim') {
      // Data faskes sudah dimuat di dashboard, tidak perlu reload
      // Hanya reset pagination jika diperlukan
      setCurrentPageFaskes(1);
    }
  }, [activeTab]);

  // Add this useEffect to refresh dashboard data when switching to dashboard tab
  useEffect(() => {
    if (activeTab === 'dashboard' && isAuthenticated) {
      loadDashboardData();
    }
  }, [activeTab, isAuthenticated]);

  // Add this useEffect to refresh participant data when switching to report tab
  useEffect(() => {
    if (activeTab === 'laporan' && isAuthenticated) {
      loadPesertaData();
    }
  }, [activeTab, isAuthenticated]);

  // Effect to focus search input when switching to 'peserta' tab via "Cari Peserta"
  useEffect(() => {
    if (activeTab === 'peserta' && searchInputRef.current) {
      // Small timeout to ensure component is mounted and rendered
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [activeTab]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const stats = await dashboardService.getStats();
      setDashboardStats(stats);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
      // Set default stats when there's an error
      setDashboardStats({
        totalPeserta: 0,
        pesertaAktif: 0,
        pesertaPending: 0,
        totalPembayaran: 0,
        pembayaranLunas: 0,
        totalNilaiPembayaran: 0,
        faskesAktif: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadPesertaData = async () => {
    try {
      const response = await bpjsService.getAll();
      // Check if response is already an array
      if (Array.isArray(response)) {
        setPesertaData(response);
      } 
      // Check if response is wrapped in a data object
      else if (response && response.success && Array.isArray(response.data)) {
        setPesertaData(response.data);
      } else {
        setPesertaData([]);
      }
    } catch (error) {
      setPesertaData([]);
    }
  };

  const loadPembayaranData = async () => {
    try {
      const data = await pembayaranService.getAll();
      // Check if data is already an array
      if (Array.isArray(data)) {
        setPembayaranData(data);
      } 
      // Check if data is wrapped in a data object
      else if (data && data.success && Array.isArray(data.data)) {
        setPembayaranData(data.data);
      } else {
        setPembayaranData([]);
      }
    } catch (error) {
      console.error('Error loading pembayaran data:', error);
      setPembayaranData([]);
    }
  };

  const loadFaskesData = async () => {
    try {
      setIsLoadingFaskes(true);
      setFaskesError(null);
      const response = await faskesService.getAll();
      // Check if response is already an array
      if (Array.isArray(response)) {
        setFaskesData(response);
      } 
      // Check if response is still wrapped in data object (fallback)
      else if (response && response.success && Array.isArray(response.data)) {
        setFaskesData(response.data);
      } else {
        setFaskesData([]);
        setFaskesError('Format data tidak valid / bukan array');
      }
    } catch (error) {
      console.error('Error loading faskes data:', error);
      setFaskesData([]);
      setFaskesError('Gagal mengambil data Faskes: ' + (error.message || error));
    } finally {
      setIsLoadingFaskes(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login.html';
  };

  const handleApprovePeserta = async (id) => {
    try {
      await bpjsService.approve(id);
      // Reload data setelah approve
      loadPesertaData();
      loadDashboardData();
      alert('Peserta berhasil disetujui!');
    } catch (error) {
      console.error('Error approving peserta:', error);
      alert('Gagal menyetujui peserta. Silakan coba lagi.');
    }
  };

  const handleDeactivatePeserta = async (id) => {
    try {
      await bpjsService.deactivate(id);
      loadPesertaData();
      loadDashboardData();
    } catch {
      alert('Gagal proses Deactivate. Silakan coba lagi.');
    }
  };

  const handleDetailPeserta = (id) => {
    // Redirect ke halaman card pengguna dengan ID peserta
    window.location.href = `/card_pengguna.html?id=${id}`;
  };

  const handleBayar = async (id) => {
    try {
      const pembayaran = pembayaranData.find(p => p.idPembayaran === id);
      if (!pembayaran) return;

      const updatedPembayaran = {
        ...pembayaran,
        statusPembayaran: 'LUNAS',
        tanggalBayar: new Date().toISOString()
      };

      await pembayaranService.update(id, updatedPembayaran);
      // Reload data setelah pembayaran
      loadPembayaranData();
      loadDashboardData();
      alert('Pembayaran berhasil dicatat!');
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Gagal memproses pembayaran. Silakan coba lagi.');
    }
  };

  // Fungsi filter peserta:
  const filteredPesertaData = pesertaData.filter((p) => {
    const s = searchPeserta.toLowerCase();
    const participantName = p.ktpKk?.namaLengkap || getGenderName(p.ktpKk?.jenisKelamin) || 'Peserta';
    return (
      participantName.toLowerCase().includes(s) ||
      p.nik?.toLowerCase().includes(s) ||
      p.noBpjs?.toLowerCase().includes(s) ||
      p.faskesUtama?.toLowerCase().includes(s) ||
      p.kelasPerawatan?.toLowerCase().includes(s) ||
      p.statusPeserta?.toLowerCase().includes(s)
    );
  });

  // Fungsi filter faskes:
const filteredFaskesData = faskesData.filter((f) => {
  const s = searchFaskes.toLowerCase();
  return (
    (f.nama ?? '').toLowerCase().includes(s) ||
    (f.tipe ?? '').toLowerCase().includes(s) ||
    (f.alamat ?? '').toLowerCase().includes(s) ||
    (f.kota ?? '').toLowerCase().includes(s) ||
    (f.provinsi ?? '').toLowerCase().includes(s) ||
    (f.status ?? '').toLowerCase().includes(s)
  );
});

  // Pagination logic untuk Faskes
  const totalPagesFaskes = Math.ceil(filteredFaskesData.length / itemsPerPageFaskes);
  const startIndexFaskes = (currentPageFaskes - 1) * itemsPerPageFaskes;
  const endIndexFaskes = startIndexFaskes + itemsPerPageFaskes;
  const currentFaskesData = filteredFaskesData.slice(startIndexFaskes, endIndexFaskes);

  // Reset page when search changes
  useEffect(() => {
    setCurrentPageFaskes(1);
  }, [searchFaskes]);

  // Hitung faskes aktif dari data faskes
  const faskesAktifCount = useMemo(() => {
    return faskesData.filter(f => f.status && f.status.toUpperCase() === 'AKTIF').length;
  }, [faskesData]);

  // Fungsi bantu hitung laporan bulan & tahun
  const laporanPerTahun = useMemo(() => {
    // Apply filters if they exist
    let filteredData = pesertaData;
    
    if (reportFilter.year) {
      filteredData = filteredData.filter(p => 
        p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
      );
    }
    
    if (reportFilter.status) {
      filteredData = filteredData.filter(p => 
        p.statusPeserta && p.statusPeserta === reportFilter.status
      );
    }
    
    const tahunCount = {};
    filteredData.forEach((p) => {
      if (!p.tanggalDaftar) return;
      const tahun = new Date(p.tanggalDaftar).getFullYear();
      tahunCount[tahun] = (tahunCount[tahun] || 0) + 1;
    });
    return tahunCount;
  }, [pesertaData, reportFilter]);

  const tahunTerbaru = useMemo(() => {
    const tahunArray = Object.keys(laporanPerTahun).map(Number);
    return tahunArray.length > 0 ? Math.max(...tahunArray) : new Date().getFullYear();
  }, [laporanPerTahun]);

  const laporanPerBulan = useMemo(() => {
    // Apply filters if they exist
    let filteredData = pesertaData;
    
    if (reportFilter.year) {
      filteredData = filteredData.filter(p => 
        p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
      );
    }
    
    if (reportFilter.status) {
      filteredData = filteredData.filter(p => 
        p.statusPeserta && p.statusPeserta === reportFilter.status
      );
    }
    
    const bulanCount = Array(12).fill(0);
    filteredData.forEach(p => {
      if (!p.tanggalDaftar) return;
      const tgl = new Date(p.tanggalDaftar);
      if (tgl.getFullYear() === tahunTerbaru) {
        bulanCount[tgl.getMonth()]++;
      }
    });
    return bulanCount;
  }, [pesertaData, tahunTerbaru, reportFilter]);

  const namaBulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  // Chart.js options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#2563eb',
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          color: '#666',
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#666',
        },
      },
    },
  };

  // Data untuk chart bulanan
  const chartDataBulanan = {
    labels: namaBulan,
    datasets: [
      {
        label: 'Pendaftaran per Bulan',
        data: laporanPerBulan,
        backgroundColor: 'rgba(37, 99, 235, 0.8)',
        borderColor: 'rgba(37, 99, 235, 1)',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  // Data untuk chart tahunan
  const chartDataTahunan = {
    labels: Object.keys(laporanPerTahun).sort(),
    datasets: [
      {
        label: 'Pendaftaran per Tahun',
        data: Object.keys(laporanPerTahun).sort().map(year => laporanPerTahun[year]),
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  if (!authChecked) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)'
      }}>
        <div style={{ 
          color: 'white', 
          textAlign: 'center',
          padding: '2rem',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          backdropFilter: 'blur(10px)'
        }}>
          <h2>Memeriksa sesi...</h2>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)'
      }}>
        <div style={{ 
          color: 'white', 
          textAlign: 'center',
          padding: '2rem',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          backdropFilter: 'blur(10px)'
        }}>
          <h2>Memverifikasi autentikasi...</h2>
          <p>Mohon tunggu sebentar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <img 
            src="https://web.bpjs-kesehatan.go.id/assets/images/logo-color.svg" 
            alt="BPJS Kesehatan Logo"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <div className="logo-fallback" style={{display: 'none'}}>
            <h2>BPJS Kesehatan</h2>
            <span>Dashboard Petugas</span>
          </div>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span>Petugas: {user?.username || 'Admin'}</span>
            <span className="user-role">({user?.role || 'ADMIN'})</span>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Sidebar */}
        <aside className="sidebar">
          <nav className="nav-menu">
            <ul>
              <li className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>
                <span className="icon">📊</span>
                Dashboard
              </li>
              <li className={activeTab === 'peserta' ? 'active' : ''} onClick={() => setActiveTab('peserta')}>
                <span className="icon">👥</span>
                Data Peserta
              </li>
              <li className={activeTab === 'faskes' ? 'active' : ''} onClick={() => setActiveTab('faskes')}>
                <span className="icon">🏥</span>
                Manajemen Faskes
              </li>
              <li className={activeTab === 'klaim' ? 'active' : ''} onClick={() => setActiveTab('klaim')}>
                <span className="icon">📋</span>
                Klaim
              </li>
              <li className={activeTab === 'aduan' ? 'active' : ''} onClick={() => setActiveTab('aduan')}>
                <span className="icon">📝</span>
                Layanan Aduan
              </li>
              <li className={activeTab === 'pembayaran' ? 'active' : ''} onClick={() => setActiveTab('pembayaran')}>
                <span className="icon">💳</span>
                Pembayaran
              </li>
              <li className={activeTab === 'laporan' ? 'active' : ''} onClick={() => setActiveTab('laporan')}>
                <span className="icon">📈</span>
                Laporan
              </li>
           
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {activeTab === 'dashboard' && (
            <div className="dashboard-tab">
              <h1>Dashboard BPJS Kesehatan</h1>
              
              {/* Stats Cards */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-content">
                    <h3>Total Peserta</h3>
                    <p className="stat-number">
                      {isLoading ? '...' : dashboardStats?.totalPeserta?.toLocaleString() || '0'}
                    </p>
                    <span className="stat-change positive">
                      Aktif: {dashboardStats?.pesertaAktif || 0}
                    </span>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">⏳</div>
                  <div className="stat-content">
                    <h3>Menunggu Persetujuan</h3>
                    <p className="stat-number">
                      {isLoading ? '...' : dashboardStats?.pesertaPending || 0}
                    </p>
                    <span className="stat-change warning">
                      Perlu Review
                    </span>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">💳</div> {/* icon pembayaran diganti dari 💰 menjadi 💳 */}
                  <div className="stat-content">
                    <h3>Total Pembayaran</h3>
                    <p className="stat-number">
                      {isLoading ? '...' : `Rp ${(dashboardStats?.totalNilaiPembayaran || 0).toLocaleString()}`}
                    </p>
                    <span className="stat-change positive">
                      Lunas: {dashboardStats?.pembayaranLunas || 0}
                    </span>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">🏥</div>
                  <div className="stat-content">
                    <h3>Faskes Aktif</h3>
                    <p className="stat-number">
                      {isLoadingFaskes ? '...' : faskesAktifCount.toLocaleString()}
                    </p>
                    <span className="stat-change positive">Terintegrasi</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="quick-actions">
                <h2>Aksi Cepat</h2>
                <div className="action-buttons">
                  <button className="action-btn" onClick={() => setActiveTab('tambah-peserta')}>
                    <span className="btn-icon">➕</span>
                    Tambah Peserta
                  </button>
                  <button className="action-btn" onClick={() => setActiveTab('peserta')}>
                    <span className="btn-icon">🔍</span>
                    Cari Peserta
                  </button>
                  <button className="action-btn" onClick={() => setActiveTab('faskes')}>
                    <span className="btn-icon">🏥</span>
                    Manajemen Faskes
                  </button>
                  <button className="action-btn" onClick={() => setActiveTab('klaim')}>
                    <span className="btn-icon">📋</span>
                    Klaim
                  </button>
                  <button className="action-btn" onClick={() => setActiveTab('aduan')}>
                    <span className="btn-icon">📝</span>
                    Layanan Aduan
                  </button>
                  <button className="action-btn">
                    <span className="btn-icon">📊</span>
                    Generate Laporan
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="recent-activity">
                <h2>Aktivitas Terbaru</h2>
                <div className="activity-list">
                  <div className="activity-item">
                    <div className="activity-icon">✅</div>
                    <div className="activity-content">
                      <p>Klaim baru dari Faskes RS Siloam</p>
                      <span className="activity-time">2 menit yang lalu</span>
                    </div>
                  </div>
                  <div className="activity-item">
                    <div className="activity-icon">👤</div>
                    <div className="activity-content">
                      <p>Peserta baru terdaftar: Ahmad Rizki</p>
                      <span className="activity-time">15 menit yang lalu</span>
                    </div>
                  </div>
                  <div className="activity-item">
                    <div className="activity-icon">💰</div>
                    <div className="activity-content">
                      <p>Pembayaran iuran bulanan diterima</p>
                      <span className="activity-time">1 jam yang lalu</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'peserta' && (
            <div className="peserta-tab">
              <h1>Data Peserta</h1>
              <div className="search-section">
                <input
                  type="text"
                  placeholder="Cari peserta..."
                  className="search-input"
                  ref={searchInputRef}
                  value={searchPeserta}
                  onChange={e => setSearchPeserta(e.target.value)}
                />
                <button
                  className="search-btn"
                  onClick={e => {e.preventDefault();}}
                  type="button"
                >
                  Cari
                </button>
                <button className="btn-primary" onClick={() => setActiveTab('tambah-peserta')}>
                  + Tambah Peserta
                </button>
                <button 
                  className="btn-secondary" 
                  onClick={async () => {
                    try {
                      // Create sample KTP/KK data first
                      const sampleKtp = [
                        {
                          nik: "3201011505950001",
                          noKk: "3201011505950001",
                          namaLengkap: "Budi Santoso",
                          tempatLahir: "Bandung",
                          tanggalLahir: "1995-05-15",
                          jenisKelamin: "L",
                          alamat: "Jl. Merdeka No. 123",
                          agama: "Islam",
                          statusPerkawinan: "Belum Kawin",
                          pekerjaan: "Programmer",
                          kewarganegaraan: "WNI"
                        },
                        {
                          nik: "3201012345670001",
                          noKk: "3201012345670001",
                          namaLengkap: "Siti Rahayu",
                          tempatLahir: "Jakarta",
                          tanggalLahir: "1990-10-20",
                          jenisKelamin: "P",
                          alamat: "Jl. Sudirman No. 456",
                          agama: "Islam",
                          statusPerkawinan: "Kawin",
                          pekerjaan: "Designer",
                          kewarganegaraan: "WNI"
                        },
                        {
                          nik: "3201011111111111",
                          noKk: "3201011111111111",
                          namaLengkap: "Agus Setiawan",
                          tempatLahir: "Surabaya",
                          tanggalLahir: "1985-03-10",
                          jenisKelamin: "L",
                          alamat: "Jl. Diponegoro No. 789",
                          agama: "Kristen",
                          statusPerkawinan: "Kawin",
                          pekerjaan: "Manager",
                          kewarganegaraan: "WNI"
                        },
                        {
                          nik: "3201012222222222",
                          noKk: "3201012222222222",
                          namaLengkap: "Dewi Kartika",
                          tempatLahir: "Medan",
                          tanggalLahir: "1992-12-05",
                          jenisKelamin: "P",
                          alamat: "Jl. Gatot Subroto No. 321",
                          agama: "Buddha",
                          statusPerkawinan: "Belum Kawin",
                          pekerjaan: "Dokter",
                          kewarganegaraan: "WNI"
                        }
                      ];
                      
                      // Add sample KTP data
                      for (const ktp of sampleKtp) {
                        await ktpService.create(ktp);
                      }
                      
                      // Create sample BPJS data
                      const samplePeserta = [
                        {
                          nik: "3201011505950001",
                          noBpjs: "1234567890123",
                          faskesUtama: "RSUD Kota Bandung",
                          kelasPerawatan: "KELAS II",
                          statusPeserta: "AKTIF",
                          tanggalDaftar: new Date().toISOString().split('T')[0]
                        },
                        {
                          nik: "3201012345670001",
                          noBpjs: "2345678901234",
                          faskesUtama: "RS Hermina Pasteur",
                          kelasPerawatan: "KELAS I",
                          statusPeserta: "AKTIF",
                          tanggalDaftar: new Date().toISOString().split('T')[0]
                        },
                        // Add some pending participants for "Menunggu Persetujuan" count
                        {
                          nik: "3201011111111111",
                          noBpjs: "3456789012345",
                          faskesUtama: "RS Premier Jatinegara",
                          kelasPerawatan: "KELAS III",
                          statusPeserta: "PENDING",
                          tanggalDaftar: new Date().toISOString().split('T')[0]
                        },
                        {
                          nik: "3201012222222222",
                          noBpjs: "4567890123456",
                          faskesUtama: "Klinik Pratama Sehat",
                          kelasPerawatan: "KELAS II",
                          statusPeserta: "PENDING",
                          tanggalDaftar: new Date().toISOString().split('T')[0]
                        }
                      ];
                      
                      // Add sample peserta
                      for (const peserta of samplePeserta) {
                        await bpjsService.create(peserta);
                      }
                      
                      alert('Data KTP/KK dan peserta sample berhasil ditambahkan!');
                      // Reload data
                      loadPesertaData();
                      loadDashboardData();
                    } catch (e) {
                      alert('Gagal menambahkan data sample: ' + e.message);
                    }
                  }}
                >
                  + Tambah Data Sample
                </button>
              </div>
              <div className="table-container">
                {isLoading ? (
                  <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Memuat data peserta...</p>
                  </div>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>No. BPJS</th>
                        <th>NIK</th>
                        <th>Nama</th>
                        <th>Faskes Utama</th>
                        <th>Kelas</th>
                        <th>Status</th>
                        <th>Tanggal Daftar</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPesertaData.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="no-data">Data tidak ditemukan</td>
                        </tr>
                      ) : (
                        filteredPesertaData.map((peserta) => (
                          <tr key={peserta.idBpjs}>
                            <td>{peserta.noBpjs}</td>
                            <td>{peserta.nik}</td>
                            <td>{peserta.ktpKk?.namaLengkap || getGenderName(peserta.ktpKk?.jenisKelamin) || 'Peserta'}</td>
                            <td>{peserta.faskesUtama}</td>
                            <td>{peserta.kelasPerawatan}</td>
                            <td>
                              <span className={`status ${peserta.statusPeserta.toLowerCase()}`}>
                                {peserta.statusPeserta}
                              </span>
                            </td>
                            <td>
                              {new Date(peserta.tanggalDaftar).toLocaleDateString('id-ID')}
                            </td>
                            <td>
                              {user?.role === 'ADMIN' && (
                                <>
                                  {(peserta.statusPeserta === 'PENDING' || peserta.statusPeserta === 'NONAKTIF') ? (
                                    <button
                                      className="btn-small btn-success"
                                      disabled={isLoading && approveLoadingId === peserta.idBpjs}
                                      onClick={async () => {
                                        setApproveLoadingId(peserta.idBpjs);
                                        await handleApprovePeserta(peserta.idBpjs);
                                        setApproveLoadingId(null);
                                      }}
                                    >
                                      Approve
                                    </button>
                                  ) : null}
                                  {peserta.statusPeserta === 'AKTIF' ? (
                                    <button
                                      className="btn-small btn-warning"
                                      disabled={isLoading && deactivateLoadingId === peserta.idBpjs}
                                      onClick={async () => {
                                        setDeactivateLoadingId(peserta.idBpjs);
                                        await handleDeactivatePeserta(peserta.idBpjs);
                                        setDeactivateLoadingId(null);
                                      }}
                                    >
                                      Deactivate
                                    </button>
                                  ) : null}
                                  <button
                                    className="btn-small"
                                    onClick={() => handleDetailPeserta(peserta.idBpjs)}
                                  >
                                    Detail
                                  </button>
                                </>
                              )}
                              {user?.role !== 'ADMIN' && (
                                <button className="btn-small" onClick={() => handleDetailPeserta(peserta.idBpjs)}>
                                  Detail
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'tambah-peserta' && (
            <TambahPeserta 
              onBack={() => setActiveTab('peserta')}
              onSuccess={() => {
                loadPesertaData();
                loadDashboardData();
              }}
            />
          )}

          {activeTab === 'faskes' && (
            <div className="klaim-tab">
              <h1>Manajemen Faskes</h1>
              <div className="search-section">
                <input
                  type="text"
                  placeholder="Cari faskes..."
                  className="search-input"
                  value={searchFaskes}
                  onChange={e => setSearchFaskes(e.target.value)}
                />
                <button
                  className="search-btn"
                  onClick={e => {e.preventDefault();}}
                  type="button"
                >
                  Cari
                </button>
                <button 
                  className="btn-primary" 
                  onClick={async () => {
                    try {
                      const response = await fetch('/api/Faskes/seed-sample', { method: 'POST' });
                      const result = await response.json();
                      if (result.success) {
                        alert(result.message);
                        // Reload data
                        setIsLoadingFaskes(true);
                        const data = await faskesService.getAll();
                        // Check if response is already an array (after our fix)
                        if (Array.isArray(data)) {
                          setFaskesData(data);
                        }
                        // Check if response is still wrapped in data object (fallback)
                        else if (data && data.success && Array.isArray(data.data)) {
                          setFaskesData(data.data);
                        }
                        setIsLoadingFaskes(false);
                      }
                    } catch (e) {
                      alert('Gagal menambahkan data sample: ' + e.message);
                    }
                  }}
                >
                  + Tambah Data Sample
                </button>
              </div>
              <div className="table-container">
                {isLoadingFaskes ? (
                  <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Memuat data faskes...</p>
                  </div>
                ) : faskesError ? (
                  <div style={{color:'#b00', fontWeight:600, padding:'18px 0'}}>Terjadi error: {faskesError}</div>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Logo</th>
                        <th>Nama</th>
                        <th>Tipe</th>
                        <th>Alamat</th>
                        <th>Kota</th>
                        <th>Provinsi</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentFaskesData.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="no-data">Data tidak ditemukan</td>
                        </tr>
                      ) : (
          currentFaskesData.map((faskes, index) => (
            <tr key={faskes.idFaskes ?? faskes.id ?? Math.random()}>
              <td>
                {faskes.imageUrl
                  ? <img src={faskes.imageUrl} alt="logo" style={{width:36,height:36, borderRadius:'6px',objectFit:'cover', background:'#e2e8f0'}} />
                  : <div style={{width:36,height:36, borderRadius:'6px',background:'#e2e8f0',display:'flex',alignItems:'center',justifyContent:'center',color:'#789'}}>🏥</div>
                }
              </td>
              <td>{faskes.nama ?? '-'}</td>
              <td>{faskes.tipe ?? '-'}</td>
              <td>{faskes.alamat ?? '-'}</td>
              <td>{faskes.kota ?? '-'}</td>
              <td>{faskes.provinsi ?? '-'}</td>
              <td><span className={`status ${faskes.status?.toLowerCase()}`}>{faskes.status ?? '-'}</span></td>
            </tr>
          ))
                      )}
                    </tbody>
                  </table>
                )}
                
                {/* Pagination Controls */}
                {filteredFaskesData.length > itemsPerPageFaskes && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '20px',
                    padding: '16px',
                    background: '#f8f9fa',
                    borderRadius: '8px',
                    border: '1px solid #e9ecef'
                  }}>
                    <div style={{ fontSize: '14px', color: '#6c757d' }}>
                      Menampilkan {startIndexFaskes + 1} - {Math.min(endIndexFaskes, filteredFaskesData.length)} dari {filteredFaskesData.length} data
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <button
                        onClick={() => setCurrentPageFaskes(currentPageFaskes - 1)}
                        disabled={currentPageFaskes === 1}
                        style={{
                          padding: '8px 16px',
                          border: '1px solid #dee2e6',
                          background: currentPageFaskes === 1 ? '#f8f9fa' : 'white',
                          color: currentPageFaskes === 1 ? '#6c757d' : '#495057',
                          borderRadius: '6px',
                          cursor: currentPageFaskes === 1 ? 'not-allowed' : 'pointer',
                          fontSize: '14px',
                          fontWeight: '500'
                        }}
                      >
                        Previous
                      </button>
                      <span style={{
                        padding: '8px 12px',
                        background: '#2563eb',
                        color: 'white',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>
                        {currentPageFaskes} / {totalPagesFaskes}
                      </span>
                      <button
                        onClick={() => setCurrentPageFaskes(currentPageFaskes + 1)}
                        disabled={currentPageFaskes === totalPagesFaskes}
                        style={{
                          padding: '8px 16px',
                          border: '1px solid #dee2e6',
                          background: currentPageFaskes === totalPagesFaskes ? '#f8f9fa' : 'white',
                          color: currentPageFaskes === totalPagesFaskes ? '#6c757d' : '#495057',
                          borderRadius: '6px',
                          cursor: currentPageFaskes === totalPagesFaskes ? 'not-allowed' : 'pointer',
                          fontSize: '14px',
                          fontWeight: '500'
                        }}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'pembayaran' && (
            <div className="pembayaran-tab">
              <h1>Manajemen Pembayaran</h1>
              <div className="search-section">
                <input type="text" placeholder="Cari pembayaran..." className="search-input" />
                <button className="search-btn">Cari</button>
                <button className="btn-primary" onClick={() => setActiveTab('tambah-pembayaran')}>
                  + Tambah Pembayaran
                </button>
                <button 
                  className="btn-secondary" 
                  onClick={async () => {
                    try {
                      // First check if we have BPJS data
                      const bpjsData = await bpjsService.getAll();
                      
                      // If no BPJS data, create sample data first
                      if (!bpjsData || bpjsData.length === 0) {
                        // Create sample KTP/KK data first
                        const sampleKtp = [
                          {
                            nik: "3201011505950001",
                            noKk: "3201011505950001",
                            namaLengkap: "Budi Santoso",
                            tempatLahir: "Bandung",
                            tanggalLahir: "1995-05-15",
                            jenisKelamin: "L",
                            alamat: "Jl. Merdeka No. 123",
                            agama: "Islam",
                            statusPerkawinan: "Belum Kawin",
                            pekerjaan: "Programmer",
                            kewarganegaraan: "WNI"
                          },
                          {
                            nik: "3201012345670001",
                            noKk: "3201012345670001",
                            namaLengkap: "Siti Rahayu",
                            tempatLahir: "Jakarta",
                            tanggalLahir: "1990-10-20",
                            jenisKelamin: "P",
                            alamat: "Jl. Sudirman No. 456",
                            agama: "Islam",
                            statusPerkawinan: "Kawin",
                            pekerjaan: "Designer",
                            kewarganegaraan: "WNI"
                          },
                          {
                            nik: "3201011111111111",
                            noKk: "3201011111111111",
                            namaLengkap: "Agus Setiawan",
                            tempatLahir: "Surabaya",
                            tanggalLahir: "1985-03-10",
                            jenisKelamin: "L",
                            alamat: "Jl. Diponegoro No. 789",
                            agama: "Kristen",
                            statusPerkawinan: "Kawin",
                            pekerjaan: "Manager",
                            kewarganegaraan: "WNI"
                          },
                          {
                            nik: "3201012222222222",
                            noKk: "3201012222222222",
                            namaLengkap: "Dewi Kartika",
                            tempatLahir: "Medan",
                            tanggalLahir: "1992-12-05",
                            jenisKelamin: "P",
                            alamat: "Jl. Gatot Subroto No. 321",
                            agama: "Buddha",
                            statusPerkawinan: "Belum Kawin",
                            pekerjaan: "Dokter",
                            kewarganegaraan: "WNI"
                          }
                        ];
                        
                        // Add sample KTP data
                        for (const ktp of sampleKtp) {
                          await ktpService.create(ktp);
                        }
                        
                        // Create sample BPJS data
                        const samplePeserta = [
                          {
                            nik: "3201011505950001",
                            noBpjs: "1234567890123",
                            faskesUtama: "RSUD Kota Bandung",
                            kelasPerawatan: "KELAS II",
                            statusPeserta: "AKTIF",
                            tanggalDaftar: new Date().toISOString().split('T')[0]
                          },
                          {
                            nik: "3201012345670001",
                            noBpjs: "2345678901234",
                            faskesUtama: "RS Hermina Pasteur",
                            kelasPerawatan: "KELAS I",
                            statusPeserta: "AKTIF",
                            tanggalDaftar: new Date().toISOString().split('T')[0]
                          }
                        ];
                        
                        // Add sample peserta
                        for (const peserta of samplePeserta) {
                          await bpjsService.create(peserta);
                        }
                      }
                      
                      // Now create sample payment data
                      // Get fresh BPJS data
                      const freshBpjsData = await bpjsService.getAll();
                      
                      if (freshBpjsData && freshBpjsData.length >= 2) {
                        const samplePayments = [
                          {
                            idBpjs: freshBpjsData[0].idBpjs,
                            bulan: "Januari",
                            tahun: 2025,
                            jumlah: 150000,
                            statusPembayaran: "LUNAS",
                            tanggalBayar: new Date().toISOString()
                          },
                          {
                            idBpjs: freshBpjsData[1].idBpjs,
                            bulan: "Februari",
                            tahun: 2025,
                            jumlah: 150000,
                            statusPembayaran: "BELUM LUNAS",
                            tanggalBayar: null
                          },
                          // Add more payments to show variety
                          {
                            idBpjs: freshBpjsData[0].idBpjs,
                            bulan: "Maret",
                            tahun: 2025,
                            jumlah: 150000,
                            statusPembayaran: "LUNAS",
                            tanggalBayar: new Date().toISOString()
                          },
                          {
                            idBpjs: freshBpjsData[1].idBpjs,
                            bulan: "April",
                            tahun: 2025,
                            jumlah: 150000,
                            statusPembayaran: "LUNAS",
                            tanggalBayar: new Date().toISOString()
                          }
                        ];
                        
                        // Add sample payments
                        for (const payment of samplePayments) {
                          await pembayaranService.create(payment);
                        }
                        
                        alert('Data pembayaran sample berhasil ditambahkan!');
                      } else {
                        alert('Tidak cukup data peserta BPJS untuk membuat pembayaran sample!');
                      }
                      
                      // Reload data
                      loadPembayaranData();
                      loadDashboardData();
                    } catch (e) {
                      alert('Gagal menambahkan data sample: ' + e.message);
                    }
                  }}
                >
                  + Tambah Data Sample
                </button>
              </div>
              
              <div className="table-container">
                {isLoading ? (
                  <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Memuat data pembayaran...</p>
                  </div>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>No. BPJS</th>
                        <th>Nama Peserta</th>
                        <th>Bulan/Tahun</th>
                        <th>Jumlah</th>
                        <th>Status</th>
                        <th>Tanggal Bayar</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pembayaranData.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="no-data">
                            Belum ada data pembayaran
                          </td>
                        </tr>
                      ) : (
                        pembayaranData.map((pembayaran) => (
                          <tr key={pembayaran.idPembayaran}>
                            <td>{pembayaran.idPembayaran}</td>
                            <td>{pembayaran.bpjs?.noBpjs || '-'}</td>
                            <td>{pembayaran.bpjs?.ktpKk?.namaLengkap || getGenderName(pembayaran.bpjs?.ktpKk?.jenisKelamin) || 'Peserta'}</td>
                            <td>{pembayaran.bulan} {pembayaran.tahun}</td>
                            <td>Rp {pembayaran.jumlah.toLocaleString()}</td>
                            <td>
                              <span className={`status ${pembayaran.statusPembayaran.toLowerCase().replace(' ', '-')}`}>
                                {pembayaran.statusPembayaran}
                              </span>
                            </td>
                            <td>
                              {pembayaran.tanggalBayar 
                                ? new Date(pembayaran.tanggalBayar).toLocaleDateString('id-ID')
                                : '-'
                              }
                            </td>
                            <td>
                              <button className="btn-small">Detail</button>
                              <button className="btn-small">Edit</button>
                              {pembayaran.statusPembayaran === 'BELUM LUNAS' && (
                                <button 
                                  className="btn-small btn-success"
                                  onClick={() => handleBayar(pembayaran.idPembayaran)}
                                >
                                  Bayar
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'klaim' && (
            <KlaimManagement />
          )}

          {activeTab === 'aduan' && (
            <AduanManagement />
          )}

          {activeTab === 'tambah-pembayaran' && (
            <TambahPembayaran 
              onBack={() => setActiveTab('pembayaran')}
              onSuccess={() => {
                loadPembayaranData();
                loadDashboardData();
              }}
            />
          )}

          {activeTab === 'laporan' && (
            <div className="laporan-tab">
              {/* Print Header - Hidden by default, shown only when printing */}
              <div className="print-only" style={{ 
                textAlign: 'center', 
                marginBottom: '2rem', 
                display: 'none',
                borderBottom: '2px solid #1e3a8a',
                paddingBottom: '1rem'
              }}>
                <h1 style={{ fontSize: '2rem', color: '#1e3a8a', margin: '0 0 0.5rem 0' }}>
                  LAPORAN PENDAFTARAN BPJS
                </h1>
                <p style={{ fontSize: '1rem', color: '#374151', margin: 0 }}>
                  Dicetak pada: {new Date().toLocaleDateString('id-ID')}
                </p>
                {(reportFilter.year || reportFilter.status) && (
                  <p style={{ fontSize: '0.9rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                    Filter: 
                    {reportFilter.year && ` Tahun ${reportFilter.year}`}
                    {reportFilter.status && ` Status ${reportFilter.status}`}
                  </p>
                )}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h1 style={{fontSize:'2.1em',fontWeight:900, letterSpacing: '-1px', color:'#163e6c', margin: 0}}>Laporan Pendaftaran BPJS</h1>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    className="btn-primary" 
                    onClick={() => {
                      // Print report
                      window.print();
                    }}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Cetak
                  </button>
                  <button 
                    className="btn-primary" 
                    onClick={() => {
                      // Export to CSV
                      let filteredData = [...pesertaData];
                      
                      if (reportFilter.year) {
                        filteredData = filteredData.filter(p => 
                          p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                        );
                      }
                      
                      if (reportFilter.status) {
                        filteredData = filteredData.filter(p => 
                          p.statusPeserta && p.statusPeserta === reportFilter.status
                        );
                      }
                      
                      const csvContent = [
                        ['No. BPJS', 'Nama Peserta', 'Tanggal Daftar', 'Status', 'Faskes Utama', 'Kelas Perawatan'],
                        ...filteredData.map(p => [
                          p.noBpjs,
                          p.ktpKk?.namaLengkap || 'N/A',
                          p.tanggalDaftar ? new Date(p.tanggalDaftar).toLocaleDateString('id-ID') : 'N/A',
                          p.statusPeserta || 'PENDING',
                          p.faskesUtama || 'N/A',
                          p.kelasPerawatan || 'N/A'
                        ])
                      ].map(row => row.join(',')).join('\n');
                      
                      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement('a');
                      link.setAttribute('href', url);
                      link.setAttribute('download', `laporan_pendaftaran_${new Date().toISOString().split('T')[0]}.csv`);
                      link.style.visibility = 'hidden';
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Ekspor CSV
                  </button>
                  <button 
                    className="btn-primary" 
                    onClick={loadPesertaData}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Segarkan Data
                  </button>
                </div>
              </div>
              
              {/* Filter Controls */}
              <div style={{ 
                background: 'white', 
                padding: '1rem', 
                borderRadius: '8px', 
                marginBottom: '24px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '500', marginBottom: '0.25rem', color: '#6b7280' }}>
                      Tahun:
                    </label>
                    <select
                      value={reportFilter.year}
                      onChange={(e) => setReportFilter({...reportFilter, year: e.target.value})}
                      style={{
                        padding: '0.5rem',
                        borderRadius: '6px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.9rem',
                        minWidth: '120px'
                      }}
                    >
                      <option value="">Semua Tahun</option>
                      {Object.keys(laporanPerTahun).sort((a, b) => b - a).map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '500', marginBottom: '0.25rem', color: '#6b7280' }}>
                      Status:
                    </label>
                    <select
                      value={reportFilter.status}
                      onChange={(e) => setReportFilter({...reportFilter, status: e.target.value})}
                      style={{
                        padding: '0.5rem',
                        borderRadius: '6px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.9rem',
                        minWidth: '120px'
                      }}
                    >
                      <option value="">Semua Status</option>
                      <option value="AKTIF">Aktif</option>
                      <option value="PENDING">Pending</option>
                      <option value="NONAKTIF">Nonaktif</option>
                    </select>
                  </div>
                  
                  {(reportFilter.year || reportFilter.status) && (
                    <button
                      onClick={() => setReportFilter({ year: '', status: '' })}
                      style={{
                        alignSelf: 'flex-end',
                        padding: '0.5rem 1rem',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        height: 'fit-content'
                      }}
                    >
                      Reset Filter
                    </button>
                  )}
                </div>
              </div>
              
              {/* Report Summary */}
              <div style={{ 
                background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)', 
                color: 'white', 
                padding: '1.5rem', 
                borderRadius: '12px', 
                marginBottom: '24px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', fontWeight: '700' }}>
                  Ringkasan Laporan
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.25rem' }}>
                      {(() => {
                        let filteredData = pesertaData;
                        if (reportFilter.year) {
                          filteredData = filteredData.filter(p => 
                            p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                          );
                        }
                        if (reportFilter.status) {
                          filteredData = filteredData.filter(p => 
                            p.statusPeserta && p.statusPeserta === reportFilter.status
                          );
                        }
                        return filteredData.length;
                      })()}
                    </div>
                    <div style={{ fontSize: '0.9rem', opacity: '0.9' }}>Total Pendaftar</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.25rem' }}>
                      {(() => {
                        let filteredData = pesertaData.filter(p => p.statusPeserta === 'AKTIF');
                        if (reportFilter.year) {
                          filteredData = filteredData.filter(p => 
                            p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                          );
                        }
                        if (reportFilter.status && reportFilter.status !== 'AKTIF') {
                          return 0;
                        }
                        return filteredData.length;
                      })()}
                    </div>
                    <div style={{ fontSize: '0.9rem', opacity: '0.9' }}>Peserta Aktif</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.25rem' }}>
                      {(() => {
                        let filteredData = pesertaData.filter(p => p.statusPeserta === 'PENDING');
                        if (reportFilter.year) {
                          filteredData = filteredData.filter(p => 
                            p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                          );
                        }
                        if (reportFilter.status && reportFilter.status !== 'PENDING') {
                          return 0;
                        }
                        return filteredData.length;
                      })()}
                    </div>
                    <div style={{ fontSize: '0.9rem', opacity: '0.9' }}>Menunggu Persetujuan</div>
                  </div>
                </div>
              </div>
              
              {/* Summary cards */}
              <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-content">
                    <h3>Total Pendaftar</h3>
                    <p className="stat-number">
                      {(() => {
                        let filteredData = pesertaData;
                        if (reportFilter.year) {
                          filteredData = filteredData.filter(p => 
                            p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                          );
                        }
                        if (reportFilter.status) {
                          filteredData = filteredData.filter(p => 
                            p.statusPeserta && p.statusPeserta === reportFilter.status
                          );
                        }
                        return filteredData.length;
                      })()}
                    </p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">✅</div>
                  <div className="stat-content">
                    <h3>Aktif</h3>
                    <p className="stat-number">
                      {(() => {
                        let filteredData = pesertaData.filter(p => p.statusPeserta === 'AKTIF');
                        if (reportFilter.year) {
                          filteredData = filteredData.filter(p => 
                            p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                          );
                        }
                        if (reportFilter.status && reportFilter.status !== 'AKTIF') {
                          return 0;
                        }
                        return filteredData.length;
                      })()}
                    </p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">⏳</div>
                  <div className="stat-content">
                    <h3>Pending</h3>
                    <p className="stat-number">
                      {(() => {
                        let filteredData = pesertaData.filter(p => p.statusPeserta === 'PENDING');
                        if (reportFilter.year) {
                          filteredData = filteredData.filter(p => 
                            p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                          );
                        }
                        if (reportFilter.status && reportFilter.status !== 'PENDING') {
                          return 0;
                        }
                        return filteredData.length;
                      })()}
                    </p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🔒</div>
                  <div className="stat-content">
                    <h3>Nonaktif</h3>
                    <p className="stat-number">
                      {(() => {
                        let filteredData = pesertaData.filter(p => p.statusPeserta === 'NONAKTIF');
                        if (reportFilter.year) {
                          filteredData = filteredData.filter(p => 
                            p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                          );
                        }
                        if (reportFilter.status && reportFilter.status !== 'NONAKTIF') {
                          return 0;
                        }
                        return filteredData.length;
                      })()}
                    </p>
                  </div>
                </div>
              </div>
              
              {pesertaData.length === 0 ? (
                <p style={{fontSize:17, color:'#8B98B7'}}>Tidak ada data laporan</p>
              ) : (
                <>
                  <section style={{ marginBottom: '40px', background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ fontSize: '1.4em', fontWeight: 700, marginBottom: '16px', color: '#183e84' }}>
                      Laporan Pendaftaran per Bulan <span style={{color:'#2563eb',fontWeight:800}}>({tahunTerbaru})</span>
                    </h2>
                    <div style={{ color:'#1a4166', fontWeight: 600, fontSize:'15px', margin:'0 0 20px 0' }}>
                      Total pendaftar tahun ini: {laporanPerBulan.reduce((a,b)=>a+b,0)}
                    </div>
                    <div style={{ height: '300px', position: 'relative' }}>
                      <Bar data={chartDataBulanan} options={chartOptions} />
                    </div>
                  </section>
                  
                  <section style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ fontSize: '1.4em', fontWeight: 700, marginBottom: '16px', color: '#183e84' }}>
                      Laporan Pendaftaran per Tahun
                    </h2>
                    <div style={{ color:'#1a4166', fontWeight: 600, fontSize:'15px', margin:'0 0 20px 0' }}>
                      Total pendaftar semua tahun: {Object.values(laporanPerTahun).reduce((a,b)=>a+b,0)}
                    </div>
                    <div style={{ height: '300px', position: 'relative' }}>
                      <Bar data={chartDataTahunan} options={chartOptions} />
                    </div>
                  </section>
                  
                  {/* New section: Detailed registration data */}
                  <section style={{ marginTop: '40px', background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ fontSize: '1.4em', fontWeight: 700, marginBottom: '16px', color: '#183e84' }}>
                      Data Pendaftaran Terbaru
                    </h2>
                    <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                      <table className="data-table" style={{ width: '100%' }}>
                        <thead>
                          <tr>
                            <th>No. BPJS</th>
                            <th>Nama Peserta</th>
                            <th>Tanggal Daftar</th>
                            <th>Status</th>
                            <th>Faskes Utama</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            // Apply filters
                            let filteredData = [...pesertaData];
                            
                            if (reportFilter.year) {
                              filteredData = filteredData.filter(p => 
                                p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                              );
                            }
                            
                            if (reportFilter.status) {
                              filteredData = filteredData.filter(p => 
                                p.statusPeserta && p.statusPeserta === reportFilter.status
                              );
                            }
                            
                            return filteredData
                              .sort((a, b) => new Date(b.tanggalDaftar) - new Date(a.tanggalDaftar))
                              .slice(0, 10)
                              .map((peserta) => (
                                <tr key={peserta.idBpjs}>
                                  <td>{peserta.noBpjs}</td>
                                  <td>{peserta.ktpKk?.namaLengkap || 'N/A'}</td>
                                  <td>{new Date(peserta.tanggalDaftar).toLocaleDateString('id-ID')}</td>
                                  <td>
                                    <span className={`status ${peserta.statusPeserta?.toLowerCase() || 'pending'}`}>
                                      {peserta.statusPeserta || 'PENDING'}
                                    </span>
                                  </td>
                                  <td>{peserta.faskesUtama || 'N/A'}</td>
                                </tr>
                              ));
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </section>
                  
                  {/* Registration Trends Section */}
                  <section style={{ marginTop: '40px', background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ fontSize: '1.4em', fontWeight: 700, marginBottom: '16px', color: '#183e84' }}>
                      Tren Pendaftaran
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1em', fontWeight: 600, marginBottom: '12px', color: '#374151' }}>
                          Berdasarkan Status Peserta
                        </h3>
                        <div style={{ 
                          background: '#f9fafb', 
                          padding: '16px', 
                          borderRadius: '8px',
                          border: '1px solid #e5e7eb'
                        }}>
                          {(() => {
                            const statusCounts = {
                              AKTIF: 0,
                              PENDING: 0,
                              NONAKTIF: 0
                            };
                            
                            // Apply filters
                            let filteredData = [...pesertaData];
                            
                            if (reportFilter.year) {
                              filteredData = filteredData.filter(p => 
                                p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                              );
                            }
                            
                            if (reportFilter.status) {
                              filteredData = filteredData.filter(p => 
                                p.statusPeserta && p.statusPeserta === reportFilter.status
                              );
                            }
                            
                            filteredData.forEach(p => {
                              const status = p.statusPeserta || 'PENDING';
                              if (statusCounts.hasOwnProperty(status)) {
                                statusCounts[status]++;
                              }
                            });
                            
                            const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);
                            
                            return Object.entries(statusCounts).map(([status, count]) => (
                              <div key={status} style={{ marginBottom: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                  <span style={{ fontSize: '0.9rem', color: '#6b7280' }}>{status}</span>
                                  <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{count} ({total > 0 ? ((count/total)*100).toFixed(1) : 0}%)</span>
                                </div>
                                <div style={{ 
                                  height: '8px', 
                                  backgroundColor: '#e5e7eb', 
                                  borderRadius: '4px',
                                  overflow: 'hidden'
                                }}>
                                  <div 
                                    style={{ 
                                      height: '100%', 
                                      width: `${total > 0 ? (count/total)*100 : 0}%`,
                                      backgroundColor: status === 'AKTIF' ? '#10b981' : 
                                                     status === 'PENDING' ? '#f59e0b' : 
                                                     '#ef4444',
                                      borderRadius: '4px'
                                    }}
                                  ></div>
                                </div>
                              </div>
                            ));
                          })()}
                        </div>
                      </div>
                      
                      <div>
                        <h3 style={{ fontSize: '1.1em', fontWeight: 600, marginBottom: '12px', color: '#374151' }}>
                          Berdasarkan Kelas Perawatan
                        </h3>
                        <div style={{ 
                          background: '#f9fafb', 
                          padding: '16px', 
                          borderRadius: '8px',
                          border: '1px solid #e5e7eb'
                        }}>
                          {(() => {
                            const classCounts = {};
                            
                            // Apply filters
                            let filteredData = [...pesertaData];
                            
                            if (reportFilter.year) {
                              filteredData = filteredData.filter(p => 
                                p.tanggalDaftar && new Date(p.tanggalDaftar).getFullYear().toString() === reportFilter.year
                              );
                            }
                            
                            if (reportFilter.status) {
                              filteredData = filteredData.filter(p => 
                                p.statusPeserta && p.statusPeserta === reportFilter.status
                              );
                            }
                            
                            filteredData.forEach(p => {
                              const kelas = p.kelasPerawatan || 'Tidak Ditentukan';
                              classCounts[kelas] = (classCounts[kelas] || 0) + 1;
                            });
                            
                            const total = Object.values(classCounts).reduce((a, b) => a + b, 0);
                            
                            return Object.entries(classCounts).map(([kelas, count]) => (
                              <div key={kelas} style={{ marginBottom: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                  <span style={{ fontSize: '0.9rem', color: '#6b7280' }}>{kelas}</span>
                                  <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{count} ({total > 0 ? ((count/total)*100).toFixed(1) : 0}%)</span>
                                </div>
                                <div style={{ 
                                  height: '8px', 
                                  backgroundColor: '#e5e7eb', 
                                  borderRadius: '4px',
                                  overflow: 'hidden'
                                }}>
                                  <div 
                                    style={{ 
                                      height: '100%', 
                                      width: `${total > 0 ? (count/total)*100 : 0}%`,
                                      backgroundColor: kelas.includes('I') ? '#3b82f6' : 
                                                     kelas.includes('II') ? '#8b5cf6' : 
                                                     kelas.includes('III') ? '#ec4899' : 
                                                     '#9ca3af',
                                      borderRadius: '4px'
                                    }}
                                  ></div>
                                </div>
                              </div>
                            ));
                          })()}
                        </div>
                      </div>
                    </div>
                  </section>
                </>
              )}
            </div>
          )}

          
        </main>
      </div>
    </div>
  )
}

export default App
