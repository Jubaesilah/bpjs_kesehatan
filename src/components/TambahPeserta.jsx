import { useState } from 'react';
import { bpjsService } from '../services/api';

const TambahPeserta = ({ onBack, onSuccess }) => {
  const [formData, setFormData] = useState({
    nik: '',
    faskesUtama: '',
    kelasPerawatan: 'KELAS III',
    tanggalDaftar: new Date().toISOString().split('T')[0]
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const dataToSubmit = {
        ...formData,
        tanggalDaftar: new Date(formData.tanggalDaftar).toISOString()
      };
      
      await bpjsService.create(dataToSubmit);
      onSuccess?.();
      alert('Peserta berhasil ditambahkan!');
      onBack();
    } catch (error) {
      setError(error.message || 'Gagal menambah peserta. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="tambah-peserta-tab">
      <div className="page-header">
        <button className="btn-back" onClick={onBack}>
          ← Kembali
        </button>
        <h1>Tambah Peserta BPJS</h1>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="peserta-form">
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="nik">NIK *</label>
              <input
                type="text"
                id="nik"
                name="nik"
                value={formData.nik}
                onChange={handleChange}
                placeholder="Masukkan NIK (16 digit)"
                required
                maxLength="16"
                pattern="[0-9]{16}"
              />
              <small>NIK harus 16 digit angka</small>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="faskesUtama">Faskes Utama *</label>
              <input
                type="text"
                id="faskesUtama"
                name="faskesUtama"
                value={formData.faskesUtama}
                onChange={handleChange}
                placeholder="Masukkan nama faskes utama"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="kelasPerawatan">Kelas Perawatan *</label>
              <select
                id="kelasPerawatan"
                name="kelasPerawatan"
                value={formData.kelasPerawatan}
                onChange={handleChange}
                required
              >
                <option value="KELAS III">Kelas III</option>
                <option value="KELAS II">Kelas II</option>
                <option value="KELAS I">Kelas I</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tanggalDaftar">Tanggal Daftar *</label>
              <input
                type="date"
                id="tanggalDaftar"
                name="tanggalDaftar"
                value={formData.tanggalDaftar}
                onChange={handleChange}
                required
              />
            </div>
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
          <li>NIK harus valid dan terdaftar di sistem kependudukan</li>
          <li>Faskes utama akan menjadi tempat rujukan pertama</li>
          <li>Kelas perawatan menentukan besaran iuran dan fasilitas</li>
          <li>Peserta akan berstatus PENDING hingga disetujui admin</li>
        </ul>
      </div>
    </div>
  );
};

export default TambahPeserta;
