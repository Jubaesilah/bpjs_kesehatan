import { useState, useEffect } from 'react';
import { aduanService, bpjsService } from '../services/api';
import { useApp } from '../contexts/AppContext';

function AduanManagement() {
  const { user } = useApp();
  const [aduanData, setAduanData] = useState([]);
  const [pesertaList, setPesertaList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // create, edit, detail
  const [selectedAduan, setSelectedAduan] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    idBpjs: '',
    namaPengadu: '',
    noKartu: '',
    kategori: 'PELAYANAN',
    deskripsi: '',
    status: 'BARU',
    prioritas: 'NORMAL'
  });

  useEffect(() => {
    loadAduanData();
    loadPesertaData();
  }, [statusFilter]);

  const loadAduanData = async () => {
    try {
      setIsLoading(true);
      const response = await aduanService.getAll(statusFilter || null);
      setAduanData(response.data || []);
    } catch (error) {
      console.error('Error loading aduan data:', error);
      alert('Gagal memuat data aduan: ' + error.message);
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

  const handleCreate = () => {
    setModalMode('create');
    setFormData({
      idBpjs: '',
      namaPengadu: '',
      noKartu: '',
      kategori: 'PELAYANAN',
      deskripsi: '',
      status: 'BARU',
      prioritas: 'NORMAL'
    });
    setShowModal(true);
  };

  const handleEdit = (aduan) => {
    setModalMode('edit');
    setSelectedAduan(aduan);
    setFormData({
      idBpjs: aduan.idBpjs || '',
      namaPengadu: aduan.namaPengadu,
      noKartu: aduan.noKartu || '',
      kategori: aduan.kategori || 'PELAYANAN',
      deskripsi: aduan.deskripsi || '',
      status: aduan.status,
      prioritas: aduan.prioritas || 'NORMAL'
    });
    setShowModal(true);
  };

  const handleDetail = (aduan) => {
    setModalMode('detail');
    setSelectedAduan(aduan);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const submitData = {
        ...formData,
        idBpjs: formData.idBpjs ? parseInt(formData.idBpjs) : null
      };

      if (modalMode === 'create') {
        await aduanService.create(submitData);
        alert('Aduan berhasil dibuat!');
      } else {
        await aduanService.update(selectedAduan.idAduan, submitData);
        alert('Aduan berhasil diupdate!');
      }
      
      setShowModal(false);
      loadAduanData();
    } catch (error) {
      console.error('Error submitting aduan:', error);
      alert('Gagal menyimpan aduan: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeStatus = async (aduan, newStatus) => {
    if (!window.confirm(`Ubah status aduan menjadi ${newStatus}?`)) return;

    try {
      setIsLoading(true);
      await aduanService.changeStatus(aduan.idAduan, newStatus);
      alert('Status aduan berhasil diubah!');
      loadAduanData();
    } catch (error) {
      console.error('Error changing status:', error);
      alert('Gagal mengubah status: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredAduan = aduanData.filter(aduan => {
    const search = searchTerm.toLowerCase();
    return (
      aduan.namaPengadu?.toLowerCase().includes(search) ||
      aduan.noKartu?.toLowerCase().includes(search) ||
      aduan.kategori?.toLowerCase().includes(search) ||
      aduan.deskripsi?.toLowerCase().includes(search)
    );
  });

  const getPriorityColor = (prioritas) => {
    switch (prioritas) {
      case 'TINGGI': return '#dc2626';
      case 'NORMAL': return '#f59e0b';
      case 'RENDAH': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div className="aduan-management">
      <h1>Layanan Aduan BPJS</h1>
      
      {/* Filter & Search Section */}
      <div className="search-section">
        <input
          type="text"
          placeholder="Cari aduan (Nama, No. Kartu, Kategori, Deskripsi)..."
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
          <option value="BARU">Baru</option>
          <option value="DIPROSES">Diproses</option>
          <option value="SELESAI">Selesai</option>
        </select>
        <button className="btn-primary" onClick={handleCreate}>
          + Tambah Aduan
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <h3>Total Aduan</h3>
            <p className="stat-number">{aduanData.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🆕</div>
          <div className="stat-content">
            <h3>Baru</h3>
            <p className="stat-number">{aduanData.filter(a => a.status === 'BARU').length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚙️</div>
          <div className="stat-content">
            <h3>Diproses</h3>
            <p className="stat-number">{aduanData.filter(a => a.status === 'DIPROSES').length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Selesai</h3>
            <p className="stat-number">{aduanData.filter(a => a.status === 'SELESAI').length}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        {isLoading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Memuat data aduan...</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Pengadu</th>
                <th>No. Kartu</th>
                <th>Kategori</th>
                <th>Deskripsi</th>
                <th>Prioritas</th>
                <th>Status</th>
                <th>Tanggal Dibuat</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredAduan.length === 0 ? (
                <tr>
                  <td colSpan="9" className="no-data">Belum ada data aduan</td>
                </tr>
              ) : (
                filteredAduan.map((aduan) => (
                  <tr key={aduan.idAduan}>
                    <td>{aduan.idAduan}</td>
                    <td>{aduan.namaPengadu}</td>
                    <td>{aduan.noKartu || '-'}</td>
                    <td>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        background: '#e0f2fe',
                        color: '#0369a1',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {aduan.kategori || 'UMUM'}
                      </span>
                    </td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {aduan.deskripsi || '-'}
                    </td>
                    <td>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        background: getPriorityColor(aduan.prioritas) + '20',
                        color: getPriorityColor(aduan.prioritas),
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {aduan.prioritas || 'NORMAL'}
                      </span>
                    </td>
                    <td>
                      <span className={`status ${aduan.status.toLowerCase()}`}>
                        {aduan.status}
                      </span>
                    </td>
                    <td>{new Date(aduan.createdAt).toLocaleDateString('id-ID')}</td>
                    <td>
                      <button className="btn-small" onClick={() => handleDetail(aduan)}>
                        Detail
                      </button>
                      {user?.role === 'ADMIN' && (
                        <>
                          {aduan.status === 'BARU' && (
                            <button 
                              className="btn-small btn-warning" 
                              onClick={() => handleChangeStatus(aduan, 'DIPROSES')}
                            >
                              Proses
                            </button>
                          )}
                          {aduan.status === 'DIPROSES' && (
                            <button 
                              className="btn-small btn-success" 
                              onClick={() => handleChangeStatus(aduan, 'SELESAI')}
                            >
                              Selesai
                            </button>
                          )}
                          <button className="btn-small" onClick={() => handleEdit(aduan)}>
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

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modalMode === 'create' && 'Tambah Aduan Baru'}
                {modalMode === 'edit' && 'Edit Aduan'}
                {modalMode === 'detail' && 'Detail Aduan'}
              </h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            {modalMode === 'detail' ? (
              <div className="modal-body">
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>ID Aduan:</label>
                    <span>{selectedAduan.idAduan}</span>
                  </div>
                  <div className="detail-item">
                    <label>Nama Pengadu:</label>
                    <span>{selectedAduan.namaPengadu}</span>
                  </div>
                  <div className="detail-item">
                    <label>No. Kartu:</label>
                    <span>{selectedAduan.noKartu || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Kategori:</label>
                    <span>{selectedAduan.kategori || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Prioritas:</label>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: getPriorityColor(selectedAduan.prioritas) + '20',
                      color: getPriorityColor(selectedAduan.prioritas),
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      {selectedAduan.prioritas || 'NORMAL'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <label>Status:</label>
                    <span className={`status ${selectedAduan.status.toLowerCase()}`}>
                      {selectedAduan.status}
                    </span>
                  </div>
                  <div className="detail-item">
                    <label>Tanggal Dibuat:</label>
                    <span>{new Date(selectedAduan.createdAt).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="detail-item">
                    <label>Tanggal Selesai:</label>
                    <span>{selectedAduan.tanggalSelesai ? new Date(selectedAduan.tanggalSelesai).toLocaleString('id-ID') : '-'}</span>
                  </div>
                  <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                    <label>Deskripsi:</label>
                    <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{selectedAduan.deskripsi || '-'}</p>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Nama Pengadu *</label>
                    <input
                      type="text"
                      required
                      value={formData.namaPengadu}
                      onChange={(e) => setFormData({ ...formData, namaPengadu: e.target.value })}
                      placeholder="Masukkan nama pengadu"
                    />
                  </div>

                  <div className="form-group">
                    <label>No. Kartu BPJS</label>
                    <input
                      type="text"
                      value={formData.noKartu}
                      onChange={(e) => setFormData({ ...formData, noKartu: e.target.value })}
                      placeholder="Masukkan no. kartu (opsional)"
                    />
                  </div>

                  <div className="form-group">
                    <label>Peserta BPJS (Opsional)</label>
                    <select
                      value={formData.idBpjs}
                      onChange={(e) => setFormData({ ...formData, idBpjs: e.target.value })}
                    >
                      <option value="">Pilih Peserta (Opsional)</option>
                      {pesertaList.map(p => (
                        <option key={p.idBpjs} value={p.idBpjs}>
                          {p.noBpjs} - {p.ktpKk?.namaLengkap}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Kategori *</label>
                    <select
                      required
                      value={formData.kategori}
                      onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                    >
                      <option value="PELAYANAN">Pelayanan</option>
                      <option value="PEMBAYARAN">Pembayaran</option>
                      <option value="KLAIM">Klaim</option>
                      <option value="PENDAFTARAN">Pendaftaran</option>
                      <option value="FASKES">Faskes</option>
                      <option value="LAINNYA">Lainnya</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Prioritas *</label>
                    <select
                      required
                      value={formData.prioritas}
                      onChange={(e) => setFormData({ ...formData, prioritas: e.target.value })}
                    >
                      <option value="RENDAH">Rendah</option>
                      <option value="NORMAL">Normal</option>
                      <option value="TINGGI">Tinggi</option>
                    </select>
                  </div>

                  {modalMode === 'edit' && (
                    <div className="form-group">
                      <label>Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="BARU">Baru</option>
                        <option value="DIPROSES">Diproses</option>
                        <option value="SELESAI">Selesai</option>
                      </select>
                    </div>
                  )}

                  <div className="form-group">
                    <label>Deskripsi Aduan *</label>
                    <textarea
                      required
                      rows="5"
                      value={formData.deskripsi}
                      onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                      placeholder="Jelaskan aduan Anda secara detail..."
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

export default AduanManagement;
