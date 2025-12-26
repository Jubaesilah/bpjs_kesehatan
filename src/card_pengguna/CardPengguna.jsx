import { useEffect, useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useApp } from '../contexts/AppContext';
import { bpjsService } from '../services/api';
import './card_pengguna.css';

export default function CardPengguna() {
  const { user } = useApp();
  const [pesertaData, setPesertaData] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const componentRef = useRef();

  useEffect(() => {
    const fetchPesertaData = async () => {
      setIsLoading(true);
      setError('');
      
      // Ambil ID dari URL
      const urlParams = new URLSearchParams(window.location.search);
      const idBpjs = urlParams.get('id');
      
      if (!idBpjs) {
        setError('ID peserta tidak ditemukan.');
        setIsLoading(false);
        return;
      }

      try {
        // Fetch data peserta dari API
        const data = await bpjsService.getById(idBpjs);
        setPesertaData(data);
      } catch (err) {
        console.error('Error fetching peserta data:', err);
        setError('Gagal mengambil data peserta. Silakan coba lagi.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPesertaData();
  }, []);

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });

  if (isLoading) {
    return <div className="center-message">Memuat data...</div>;
  }

  if (error) {
    return <div className="center-message">{error}</div>;
  }
  
  if (!pesertaData || !pesertaData.ktpKk) {
    return <div className="center-message">Data peserta tidak ditemukan.</div>;
  }

  return (
    <div className="card-pengguna-page">
      <div ref={componentRef} className="card-pengguna-container">
        <div className="card-pengguna-header">
          <img 
            src="https://web.bpjs-kesehatan.go.id/assets/images/logo-color.svg" 
            alt="Logo BPJS" 
            className="card-pengguna-logo"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'block';
            }}
          />
          <div className="logo-fallback" style={{display: 'none'}}>
            <div className="logo-icon">🏥</div>
          </div>
          <h2>KARTU INDONESIA SEHAT</h2>
        </div>
        <div className="card-pengguna-body">
          <div className="card-pengguna-info">
            <p><strong>No. Kartu:</strong> {pesertaData.noBpjs}</p>
            <p><strong>Nama:</strong> {pesertaData.ktpKk.namaLengkap}</p>
            <p><strong>Tgl. Lahir:</strong> {new Date(pesertaData.ktpKk.tanggalLahir).toLocaleDateString('id-ID')}</p>
            <p><strong>NIK:</strong> {pesertaData.nik}</p>
            <p><strong>Faskes Tk. I:</strong> {pesertaData.faskesUtama}</p>
            <p><strong>Kelas Rawat:</strong> {pesertaData.kelasPerawatan}</p>
            <p><strong>Status:</strong> <span className={pesertaData.statusPeserta === 'AKTIF' ? 'status-active' : 'status-inactive'}>{pesertaData.statusPeserta}</span></p>
          </div>
        </div>
        <div className="card-pengguna-footer">
          <p>"Dengan Gotong Royong, Semua Tertolong"</p>
        </div>
      </div>
      <div style={{display: 'flex', gap: '15px', marginTop: '1rem', justifyContent: 'center'}}>
        <button onClick={handlePrint} className="print-button">
          Cetak Kartu
        </button>
        <button onClick={() => window.history.back()} className="back-button">
          Kembali
        </button>
      </div>
    </div>
  );
}
