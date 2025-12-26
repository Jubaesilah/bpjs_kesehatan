import { useState, useEffect } from 'react';
import { klaimService, bpjsService, faskesService } from '../services/api';
import { useApp } from '../contexts/AppContext';

// Helper function to get gender-appropriate placeholder name
const getGenderName = (jenisKelamin) => {
  if (jenisKelamin === 'P') {
    return 'Peserta Wanita';
  } else if (jenisKelamin === 'L') {
    return 'Peserta Pria';
  } else {
    return 'Peserta';
  }
};

// Helper function to get full gender-appropriate name
const getFullName = (jenisKelamin) => {
  const maleNames = ['Budi Santoso', 'Agus Setiawan', 'Dedi Prasetyo', 'Hendra Wijaya', 'Yudi Kurniawan'];
  const femaleNames = ['Siti Rahayu', 'Ani Wulandari', 'Dewi Kartika', 'Rina Permata', 'Yuni Astuti'];
  
  if (jenisKelamin === 'P') {
    return femaleNames[Math.floor(Math.random() * femaleNames.length)];
  } else if (jenisKelamin === 'L') {
    return maleNames[Math.floor(Math.random() * maleNames.length)];
  } else {
    const allNames = [...maleNames, ...femaleNames];
    return allNames[Math.floor(Math.random() * allNames.length)];
  }
};

function KlaimManagement() {
  const { user } = useApp();
  const [klaimData, setKlaimData] = useState([]);
  const [pesertaList, setPesertaList] = useState([]);
  const [faskesList, setFaskesList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // create, edit, detail
  const [selectedKlaim, setSelectedKlaim] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('list'); // list, stats, settings

  // Form state
  const [formData, setFormData] = useState({
    idBpjs: '',
    idFaskes: '',
    tanggalPengajuan: new Date().toISOString().split('T')[0],
    diagnosis: '',
    tindakan: '',
    biayaDiajukan: '',
    biayaDisetujui: '',
    status: 'PENDING',
    catatan: ''
  });

  useEffect(() => {
    loadKlaimData();
    loadPesertaData();
    loadFaskesData();
  }, [statusFilter]);

  const loadKlaimData = async () => {
    try {
      setIsLoading(true);
      const filters = statusFilter ? { status: statusFilter } : {};
      const response = await klaimService.getAll(filters);
      setKlaimData(response.data || []);
    } catch (error) {
      console.error('Error loading klaim data:', error);
      alert('Gagal memuat data klaim: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPesertaData = async () => {
    try {
      const data = await bpjsService.getAll();
      setPesertaList(data || []);
    } catch (error) {
      console.error('Error loading peserta data:', error);
    }
  };

  const loadFaskesData = async () => {
    try {
      const response = await faskesService.getAll();
      setFaskesList(Array.isArray(response) ? response : response.data || []);
    } catch (error) {
      console.error('Error loading faskes data:', error);
    }
  };

  const handleCreate = () => {
    setModalMode('create');
    setFormData({
      idBpjs: '',
      idFaskes: '',
      tanggalPengajuan: new Date().toISOString().split('T')[0],
      diagnosis: '',
      tindakan: '',
      biayaDiajukan: '',
      biayaDisetujui: '',
      status: 'PENDING',
      catatan: ''
    });
    setShowModal(true);
  };

  // Data seeder function for claims
  const handleSeedClaims = async () => {
    try {
      setIsLoading(true);
      
      // First, ensure we have BPJS participants and Faskes data
      if (pesertaList.length === 0) {
        alert('Tidak ada data peserta BPJS. Silakan tambahkan data peserta terlebih dahulu.');
        return;
      }
      
      if (faskesList.length === 0) {
        alert('Tidak ada data faskes. Silakan tambahkan data faskes terlebih dahulu.');
        return;
      }
      
      // Sample claim data with more diverse diagnoses and treatments
      const sampleClaims = [
        {
          idBpjs: pesertaList[0]?.idBpjs || 1,
          idFaskes: faskesList[0]?.idFaskes || 1,
          tanggalPengajuan: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
          diagnosis: 'Demam Berdarah',
          tindakan: 'Rawat Inap',
          biayaDiajukan: 5000000,
          biayaDisetujui: 4500000,
          status: 'DISETUJUI',
          catatan: 'Dokumen lengkap'
        },
        {
          idBpjs: pesertaList[Math.min(1, pesertaList.length - 1)]?.idBpjs || 2,
          idFaskes: faskesList[Math.min(1, faskesList.length - 1)]?.idFaskes || 2,
          tanggalPengajuan: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
          diagnosis: 'Fraktura Tibia',
          tindakan: 'Operasi Bedah',
          biayaDiajukan: 8000000,
          biayaDisetujui: null,
          status: 'PENDING',
          catatan: ''
        },
        {
          idBpjs: pesertaList[Math.min(2, pesertaList.length - 1)]?.idBpjs || 3,
          idFaskes: faskesList[Math.min(2, faskesList.length - 1)]?.idFaskes || 3,
          tanggalPengajuan: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
          diagnosis: 'Pneumonia',
          tindakan: 'Rawat Jalan',
          biayaDiajukan: 1500000,
          biayaDisetujui: 1200000,
          status: 'DITOLAK',
          catatan: 'Dokumen tidak lengkap'
        },
        {
          idBpjs: pesertaList[Math.min(3, pesertaList.length - 1)]?.idBpjs || 4,
          idFaskes: faskesList[Math.min(3, faskesList.length - 1)]?.idFaskes || 1,
          tanggalPengajuan: new Date().toISOString(), // Today
          diagnosis: 'Hipertensi',
          tindakan: 'Konsultasi',
          biayaDiajukan: 300000,
          biayaDisetujui: null,
          status: 'PENDING',
          catatan: ''
        },
        {
          idBpjs: pesertaList[Math.min(4, pesertaList.length - 1)]?.idBpjs || 5,
          idFaskes: faskesList[Math.min(4, faskesList.length - 1)]?.idFaskes || 2,
          tanggalPengajuan: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
          diagnosis: 'Diabetes Melitus',
          tindakan: 'Rawat Inap',
          biayaDiajukan: 6500000,
          biayaDisetujui: 6000000,
          status: 'DISETUJUI',
          catatan: 'Dokumen lengkap'
        },
        {
          idBpjs: pesertaList[Math.min(0, pesertaList.length - 1)]?.idBpjs || 1,
          idFaskes: faskesList[Math.min(2, faskesList.length - 1)]?.idFaskes || 3,
          tanggalPengajuan: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
          diagnosis: 'Migren',
          tindakan: 'Rawat Jalan',
          biayaDiajukan: 750000,
          biayaDisetujui: 700000,
          status: 'DISETUJUI',
          catatan: 'Peserta wanita, usia 35 tahun'
        },
        {
          idBpjs: pesertaList[Math.min(1, pesertaList.length - 1)]?.idBpjs || 2,
          idFaskes: faskesList[Math.min(0, faskesList.length - 1)]?.idFaskes || 1,
          tanggalPengajuan: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
          diagnosis: 'Gastritis',
          tindakan: 'Rawat Jalan',
          biayaDiajukan: 1200000,
          biayaDisetujui: null,
          status: 'PENDING',
          catatan: 'Peserta pria, usia 42 tahun'
        }
      ];

      // Create each sample claim
      for (const claim of sampleClaims) {
        await klaimService.create(claim);
      }
      
      alert('Data klaim sample berhasil ditambahkan!');
      loadKlaimData(); // Refresh the claim data
    } catch (error) {
      console.error('Error seeding claims:', error);
      alert('Gagal menambahkan data klaim sample: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (klaim) => {
    setModalMode('edit');
    setSelectedKlaim(klaim);
    setFormData({
      idBpjs: klaim.idBpjs,
      idFaskes: klaim.idFaskes,
      tanggalPengajuan: klaim.tanggalPengajuan.split('T')[0],
      diagnosis: klaim.diagnosis || '',
      tindakan: klaim.tindakan || '',
      biayaDiajukan: klaim.biayaDiajukan,
      biayaDisetujui: klaim.biayaDisetujui || '',
      status: klaim.status,
      catatan: klaim.catatan || ''
    });
    setShowModal(true);
  };

  const handleDetail = (klaim) => {
    setModalMode('detail');
    setSelectedKlaim(klaim);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const submitData = {
        ...formData,
        idBpjs: parseInt(formData.idBpjs),
        idFaskes: parseInt(formData.idFaskes),
        biayaDiajukan: parseFloat(formData.biayaDiajukan),
        biayaDisetujui: formData.biayaDisetujui ? parseFloat(formData.biayaDisetujui) : null,
        tanggalPengajuan: new Date(formData.tanggalPengajuan).toISOString()
      };

      if (modalMode === 'create') {
        await klaimService.create(submitData);
        alert('Klaim berhasil dibuat!');
      } else {
        await klaimService.update(selectedKlaim.idKlaim, submitData);
        alert('Klaim berhasil diupdate!');
      }
      
      setShowModal(false);
      loadKlaimData();
    } catch (error) {
      console.error('Error submitting klaim:', error);
      alert('Gagal menyimpan klaim: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (klaim) => {
    const biayaDisetujui = prompt('Masukkan biaya yang disetujui:', klaim.biayaDiajukan);
    if (biayaDisetujui === null) return;

    try {
      setIsLoading(true);
      await klaimService.approve(klaim.idKlaim, parseFloat(biayaDisetujui));
      alert('Klaim berhasil disetujui!');
      loadKlaimData();
    } catch (error) {
      console.error('Error approving klaim:', error);
      alert('Gagal menyetujui klaim: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeny = async (klaim) => {
    const catatan = prompt('Masukkan alasan penolakan:');
    if (catatan === null) return;

    try {
      setIsLoading(true);
      await klaimService.deny(klaim.idKlaim, catatan);
      alert('Klaim berhasil ditolak!');
      loadKlaimData();
    } catch (error) {
      console.error('Error denying klaim:', error);
      alert('Gagal menolak klaim: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredKlaim = klaimData.filter(klaim => {
    const search = searchTerm.toLowerCase();
    const participantName = klaim.bpjs?.ktpKk?.namaLengkap || getGenderName(klaim.bpjs?.ktpKk?.jenisKelamin) || 'Peserta';
    return (
      klaim.bpjs?.noBpjs?.toLowerCase().includes(search) ||
      klaim.faskes?.nama?.toLowerCase().includes(search) ||
      klaim.diagnosis?.toLowerCase().includes(search)
    );
  });

  // Calculate statistics
  const stats = {
    total: klaimData.length,
    pending: klaimData.filter(k => k.status === 'PENDING').length,
    approved: klaimData.filter(k => k.status === 'DISETUJUI').length,
    rejected: klaimData.filter(k => k.status === 'DITOLAK').length
  };

  return (
    <div className="klaim-management">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Manajemen Klaim BPJS</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className={activeSubTab === 'list' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveSubTab('list')}
            style={{ padding: '8px 16px' }}
          >
            Daftar Klaim
          </button>
          <button 
            className={activeSubTab === 'stats' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveSubTab('stats')}
            style={{ padding: '8px 16px' }}
          >
            Statistik
          </button>
        </div>
      </div>

      {activeSubTab === 'list' && (
        <>
          {/* Filter & Search Section */}
          <div className="search-section">
            <input
              type="text"
              placeholder="Cari klaim (No. BPJS, Faskes, Diagnosis)..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Semua Status</option>
              <option value="PENDING">Pending</option>
              <option value="DISETUJUI">Disetujui</option>
              <option value="DITOLAK">Ditolak</option>
            </select>
            {user?.role === 'ADMIN' && (
              <>
                <button className="btn-primary" onClick={handleCreate}>
                  + Tambah Klaim
                </button>
                <button className="btn-secondary" onClick={handleSeedClaims} style={{ marginLeft: '10px' }}>
                  + Tambah Data Sample
                </button>
              </>
            )}
          </div>

          {/* Statistics Cards */}
          <div className="stats-grid" style={{ marginBottom: '24px' }}>
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-content">
                <h3>Total Klaim</h3>
                <p className="stat-number">{stats.total}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⏳</div>
              <div className="stat-content">
                <h3>Pending</h3>
                <p className="stat-number">{stats.pending}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <h3>Disetujui</h3>
                <p className="stat-number">{stats.approved}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">❌</div>
              <div className="stat-content">
                <h3>Ditolak</h3>
                <p className="stat-number">{stats.rejected}</p>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="table-container">
            {isLoading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Memuat data klaim...</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>No. BPJS</th>
                    <th>Faskes</th>
                    <th>Tanggal Pengajuan</th>
                    <th>Diagnosis</th>
                    <th>Biaya Diajukan</th>
                    <th>Biaya Disetujui</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredKlaim.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="no-data">Belum ada data klaim</td>
                    </tr>
                  ) : (
                    filteredKlaim.map((klaim) => (
                      <tr key={klaim.idKlaim}>
                        <td>{klaim.idKlaim}</td>
                        <td>{klaim.bpjs?.noBpjs || '-'}</td>
                        <td>{klaim.faskes?.nama || 'Faskes Tidak Ditemukan'}</td>
                        <td>{new Date(klaim.tanggalPengajuan).toLocaleDateString('id-ID')}</td>
                        <td>{klaim.diagnosis || '-'}</td>
                        <td>Rp {klaim.biayaDiajukan?.toLocaleString()}</td>
                        <td>{klaim.biayaDisetujui ? `Rp ${klaim.biayaDisetujui.toLocaleString()}` : '-'}</td>
                        <td>
                          <span className={`status ${klaim.status.toLowerCase()}`}>
                            {klaim.status}
                          </span>
                        </td>
                        <td>
                          <button className="btn-small" onClick={() => handleDetail(klaim)}>
                            Detail
                          </button>
                          {user?.role === 'ADMIN' && (
                            <>
                              {klaim.status === 'PENDING' && (
                                <>
                                  <button 
                                    className="btn-small btn-success" 
                                    onClick={() => handleApprove(klaim)}
                                  >
                                    Setujui
                                  </button>
                                  <button 
                                    className="btn-small btn-danger" 
                                    onClick={() => handleDeny(klaim)}
                                  >
                                    Tolak
                                  </button>
                                </>
                              )}
                              <button className="btn-small" onClick={() => handleEdit(klaim)}>
                                Edit
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {activeSubTab === 'stats' && (
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)', border: '1px solid #e5e7eb' }}>
          <h2 style={{ marginBottom: '24px', color: '#1e3a8a' }}>Statistik Klaim BPJS</h2>
          
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-content">
                <h3>Total Klaim</h3>
                <p className="stat-number">{stats.total}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⏳</div>
              <div className="stat-content">
                <h3>Pending</h3>
                <p className="stat-number">{stats.pending}</p>
                <span className="stat-change warning">
                  {stats.total > 0 ? ((stats.pending/stats.total)*100).toFixed(1) + '%' : '0%'} dari total
                </span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <h3>Disetujui</h3>
                <p className="stat-number">{stats.approved}</p>
                <span className="stat-change positive">
                  {stats.total > 0 ? ((stats.approved/stats.total)*100).toFixed(1) + '%' : '0%'} dari total
                </span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">❌</div>
              <div className="stat-content">
                <h3>Ditolak</h3>
                <p className="stat-number">{stats.rejected}</p>
                <span className="stat-change negative">
                  {stats.total > 0 ? ((stats.rejected/stats.total)*100).toFixed(1) + '%' : '0%'} dari total
                </span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '32px' }}>
            <h3 style={{ marginBottom: '16px', color: '#374151' }}>Ringkasan Klaim</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ color: '#1e3a8a', marginBottom: '12px' }}>Klaim Berdasarkan Status</h4>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  <li style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                    <span>Pending</span>
                    <span style={{ fontWeight: '600' }}>{stats.pending} klaim</span>
                  </li>
                  <li style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                    <span>Disetujui</span>
                    <span style={{ fontWeight: '600' }}>{stats.approved} klaim</span>
                  </li>
                  <li style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                    <span>Ditolak</span>
                    <span style={{ fontWeight: '600' }}>{stats.rejected} klaim</span>
                  </li>
                </ul>
              </div>

              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ color: '#1e3a8a', marginBottom: '12px' }}>Informasi Penting</h4>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                    <span>⚠️</span>
                    <span>Klaim pending harus diproses dalam waktu 2x24 jam</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                    <span>📊</span>
                    <span>Rata-rata waktu penyelesaian klaim: 3 hari kerja</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '8px 0' }}>
                    <span>🔔</span>
                    <span>Notifikasi otomatis dikirim untuk klaim yang belum diproses lebih dari 24 jam</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modalMode === 'create' && 'Tambah Klaim Baru'}
                {modalMode === 'edit' && 'Edit Klaim'}
                {modalMode === 'detail' && 'Detail Klaim'}
              </h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            {modalMode === 'detail' ? (
              <div className="modal-body">
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>ID Klaim:</label>
                    <span>{selectedKlaim.idKlaim}</span>
                  </div>
                  <div className="detail-item">
                    <label>No. BPJS:</label>
                    <span>{selectedKlaim.bpjs?.noBpjs || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Faskes:</label>
                    <span>{selectedKlaim.faskes?.nama || 'Faskes Tidak Ditemukan'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Tanggal Pengajuan:</label>
                    <span>{new Date(selectedKlaim.tanggalPengajuan).toLocaleDateString('id-ID')}</span>
                  </div>
                  <div className="detail-item">
                    <label>Diagnosis:</label>
                    <span>{selectedKlaim.diagnosis || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Tindakan:</label>
                    <span>{selectedKlaim.tindakan || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Biaya Diajukan:</label>
                    <span>Rp {selectedKlaim.biayaDiajukan?.toLocaleString()}</span>
                  </div>
                  <div className="detail-item">
                    <label>Biaya Disetujui:</label>
                    <span>{selectedKlaim.biayaDisetujui ? `Rp ${selectedKlaim.biayaDisetujui.toLocaleString()}` : '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Status:</label>
                    <span className={`status ${selectedKlaim.status.toLowerCase()}`}>
                      {selectedKlaim.status}
                    </span>
                  </div>
                  <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                    <label>Catatan:</label>
                    <span>{selectedKlaim.catatan || '-'}</span>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Peserta BPJS *</label>
                    <select
                      required
                      value={formData.idBpjs}
                      onChange={(e) => setFormData({ ...formData, idBpjs: e.target.value })}
                    >
                      <option value="">Pilih Peserta</option>
                      {pesertaList.map(p => (
                        <option key={p.idBpjs} value={p.idBpjs}>
                          {p.noBpjs || 'No BPJS Tidak Ada'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Faskes *</label>
                    <select
                      required
                      value={formData.idFaskes}
                      onChange={(e) => setFormData({ ...formData, idFaskes: e.target.value })}
                    >
                      <option value="">Pilih Faskes</option>
                      {faskesList.map(f => (
                        <option key={f.idFaskes} value={f.idFaskes}>
                          {f.nama || 'Nama Faskes Tidak Ada'} - {f.tipe || 'Tipe Tidak Ada'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Tanggal Pengajuan *</label>
                    <input
                      type="date"
                      required
                      value={formData.tanggalPengajuan}
                      onChange={(e) => setFormData({ ...formData, tanggalPengajuan: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Diagnosis</label>
                    <textarea
                      rows="3"
                      value={formData.diagnosis}
                      onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                      placeholder="Masukkan diagnosis..."
                    />
                  </div>

                  <div className="form-group">
                    <label>Tindakan</label>
                    <textarea
                      rows="3"
                      value={formData.tindakan}
                      onChange={(e) => setFormData({ ...formData, tindakan: e.target.value })}
                      placeholder="Masukkan tindakan yang dilakukan..."
                    />
                  </div>

                  <div className="form-group">
                    <label>Biaya Diajukan *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.biayaDiajukan}
                      onChange={(e) => setFormData({ ...formData, biayaDiajukan: e.target.value })}
                      placeholder="0"
                    />
                  </div>

                  <div className="form-group">
                    <label>Biaya Disetujui</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.biayaDisetujui}
                      onChange={(e) => setFormData({ ...formData, biayaDisetujui: e.target.value })}
                      placeholder="0"
                    />
                  </div>

                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="DISETUJUI">Disetujui</option>
                      <option value="DITOLAK">Ditolak</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Catatan</label>
                    <textarea
                      rows="3"
                      value={formData.catatan}
                      onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                      placeholder="Catatan tambahan..."
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                    Batal
                  </button>
                  <button type="submit" className="btn-primary" disabled={isLoading}>
                    {isLoading ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default KlaimManagement;