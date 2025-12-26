import { useState, useEffect } from 'react';
import { pembayaranService, bpjsService } from '../services/api';

const TambahPembayaran = ({ onBack, onSuccess }) => {
  const [formData, setFormData] = useState({
    idBpjs: '',
    bulan: getCurrentMonthName(),
    tahun: new Date().getFullYear(),
    jumlah: '150000',
    statusPembayaran: 'BELUM LUNAS',
    tanggalBayar: ''
  });
  const [bpjsOptions, setBpjsOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBpjsLoading, setIsBpjsLoading] = useState(false);
  const [error, setError] = useState('');

  // Helper function to get current month name in Indonesian
  function getCurrentMonthName() {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return months[new Date().getMonth()];
  }

  // Load BPJS options when component mounts
  useEffect(() => {
    loadBpjsOptions();
  }, []);

  const loadBpjsOptions = async () => {
    setIsBpjsLoading(true);
    try {
      const data = await bpjsService.getAll();
      setBpjsOptions(data || []);
    } catch (error) {
      console.error('Error loading BPJS data:', error);
      setBpjsOptions([]);
    } finally {
      setIsBpjsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleStatusChange = (e) => {
    const status = e.target.value;
    setFormData({
      ...formData,
      statusPembayaran: status,
      tanggalBayar: status === 'LUNAS' ? new Date().toISOString().split('T')[0] : ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Validate required fields
      if (!formData.idBpjs || !formData.bulan || !formData.tahun || !formData.jumlah) {
        throw new Error('Semua field wajib diisi');
      }

      // Validate numeric values
      const tahun = parseInt(formData.tahun);
      const jumlah = parseFloat(formData.jumlah);
      
      if (isNaN(tahun) || tahun < 2000 || tahun > 2100) {
        throw new Error('Tahun harus antara 2000 dan 2100');
      }
      
      if (isNaN(jumlah) || jumlah <= 0) {
        throw new Error('Jumlah harus lebih besar dari 0');
      }

      const dataToSubmit = {
        idBpjs: parseInt(formData.idBpjs),
        bulan: formData.bulan,
        tahun: tahun,
        jumlah: jumlah,
        statusPembayaran: formData.statusPembayaran,
        tanggalBayar: formData.statusPembayaran === 'LUNAS' && formData.tanggalBayar 
          ? new Date(formData.tanggalBayar).toISOString() 
          : null
      };
      
      await pembayaranService.create(dataToSubmit);
      onSuccess?.();
      alert('Pembayaran berhasil ditambahkan!');
      onBack();
    } catch (error) {
      setError(error.message || 'Gagal menambah pembayaran. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="tambah-pembayaran-tab">
      <div className="page-header">
        <button className="btn-back" onClick={onBack}>
          ← Kembali
        </button>
        <h1>Tambah Pembayaran BPJS</h1>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="pembayaran-form">
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="idBpjs">Peserta BPJS *</label>
              {isBpjsLoading ? (
                <div className="loading-select">
                  <span>Memuat data peserta...</span>
                </div>
              ) : (
                <select
                  id="idBpjs"
                  name="idBpjs"
                  value={formData.idBpjs}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih Peserta BPJS</option>
                  {bpjsOptions.map((bpjs) => (
                    <option key={bpjs.idBpjs} value={bpjs.idBpjs}>
                      {bpjs.noBpjs} - {bpjs.ktpKk?.namaLengkap || 'N/A'}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bulan">Bulan *</label>
              <select
                id="bulan"
                name="bulan"
                value={formData.bulan}
                onChange={handleChange}
                required
              >
                <option value="Januari">Januari</option>
                <option value="Februari">Februari</option>
                <option value="Maret">Maret</option>
                <option value="April">April</option>
                <option value="Mei">Mei</option>
                <option value="Juni">Juni</option>
                <option value="Juli">Juli</option>
                <option value="Agustus">Agustus</option>
                <option value="September">September</option>
                <option value="Oktober">Oktober</option>
                <option value="November">November</option>
                <option value="Desember">Desember</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tahun">Tahun *</label>
              <input
                type="number"
                id="tahun"
                name="tahun"
                value={formData.tahun}
                onChange={handleChange}
                min="2000"
                max="2100"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="jumlah">Jumlah (Rp) *</label>
              <input
                type="number"
                id="jumlah"
                name="jumlah"
                value={formData.jumlah}
                onChange={handleChange}
                placeholder="Masukkan jumlah pembayaran"
                min="0"
                step="1000"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="statusPembayaran">Status Pembayaran *</label>
              <select
                id="statusPembayaran"
                name="statusPembayaran"
                value={formData.statusPembayaran}
                onChange={handleStatusChange}
                required
              >
                <option value="BELUM LUNAS">Belum Lunas</option>
                <option value="LUNAS">Lunas</option>
              </select>
            </div>

            {formData.statusPembayaran === 'LUNAS' && (
              <div className="form-group">
                <label htmlFor="tanggalBayar">Tanggal Bayar</label>
                <input
                  type="date"
                  id="tanggalBayar"
                  name="tanggalBayar"
                  value={formData.tanggalBayar || new Date().toISOString().split('T')[0]}
                  onChange={handleChange}
                />
              </div>
            )}
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn-secondary"
              onClick={onBack}
              disabled={isLoading}
            >
              Batal
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>

      <div className="info-box">
        <h3>Informasi Penting:</h3>
        <ul>
          <li>Pilih peserta BPJS yang akan melakukan pembayaran</li>
          <li>Masukkan bulan dan tahun pembayaran</li>
          <li>Tentukan jumlah pembayaran sesuai iuran yang berlaku</li>
          <li>Ubah status menjadi "Lunas" jika pembayaran telah diterima</li>
        </ul>
      </div>
    </div>
  );
};

export default TambahPembayaran;