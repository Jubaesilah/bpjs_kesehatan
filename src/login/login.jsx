
import { useState } from 'react';
import './login.css';
import { useApp } from '../contexts/AppContext';

function Login() {
    const [formData, setFormData] = useState({
        emailOrPhone: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login, isLoading, testApi } = useApp();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        // Test API connection first
        const apiTest = await testApi();
        if (!apiTest.success) {
            setError('Tidak dapat terhubung ke server. Pastikan backend API berjalan.');
            return;
        }
        
        // Attempt login
        const result = await login(formData.emailOrPhone, formData.password);
        
        if (result.success) {
            // Check user role after successful login
            const userStr = localStorage.getItem('bpjs_user');
            if (userStr) {
                try {
                    const user = JSON.parse(userStr);
                    
                    // Check if user role is USER (not ADMIN)
                    if (user.role && user.role.toUpperCase() === 'USER') {
                        // Clear login data
                        localStorage.removeItem('bpjs_token');
                        localStorage.removeItem('bpjs_user');
                        localStorage.removeItem('bpjs_authenticated');
                        
                        // Show error message for USER role
                        setError('⚠️ Akses Ditolak: Akun Anda adalah akun peserta biasa. Dashboard admin hanya dapat diakses oleh petugas/admin. Silakan gunakan aplikasi peserta BPJS.');
                        return;
                    }
                    
                    // If role is ADMIN or PETUGAS, allow access
                    if (user.role && (user.role.toUpperCase() === 'ADMIN' || user.role.toUpperCase() === 'PETUGAS')) {
                        window.location.href = '/index.html';
                        return;
                    }
                    
                    // If no role or unknown role, show warning but allow access
                    setError('⚠️ Peringatan: Role akun tidak dikenali. Akses diberikan dengan batasan.');
                    setTimeout(() => {
                        window.location.href = '/index.html';
                    }, 2000);
                    
                } catch (error) {
                    console.error('Error parsing user data:', error);
                    setError('Terjadi kesalahan saat memverifikasi akun. Silakan coba lagi.');
                }
            } else {
                setError('Data pengguna tidak ditemukan. Silakan login ulang.');
            }
        } else {
            setError(result.error || 'Login gagal. Periksa kredensial Anda.');
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div className="logo-section">
                        <img 
                            src="https://web.bpjs-kesehatan.go.id/assets/images/logo-color.svg" 
                            alt="BPJS Kesehatan Logo" 
                            onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'block';
                            }}
                        />
                        <div className="logo-fallback" style={{display: 'none'}}>
                            <div className="logo-icon">🏥</div>
                            <h1>BPJS Kesehatan</h1>
                        </div>
                        <h2>Dashboard Admin/Petugas</h2>
                        <p style={{fontSize: '14px', color: '#666', margin: '8px 0 0 0', fontWeight: '500'}}>
                            Hanya untuk petugas dan admin BPJS
                        </p>
                    </div>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    {error && (
                        <div className="error-message">
                            <span className="error-icon">⚠️</span>
                            {error}
                        </div>
                    )}
                    
                    <div className="form-group">
                        <label htmlFor="emailOrPhone">Username/Email/No. Telepon</label>
                        <div className="input-wrapper">
                            <span className="input-icon">👤</span>
                            <input
                                type="text"
                                id="emailOrPhone"
                                name="emailOrPhone"
                                value={formData.emailOrPhone}
                                onChange={handleChange}
                                placeholder="Masukkan username, email, atau no. telepon"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <div className="input-wrapper">
                            <span className="input-icon">🔒</span>
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Masukkan password"
                                required
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? '🙈' : '👁️'}
                            </button>
                        </div>
                    </div>

                    <div className="form-options">
                        <label className="remember-me">
                            <input type="checkbox" />
                            <span>Ingat saya</span>
                        </label>
                        <a href="#" className="forgot-password">Lupa password?</a>
                    </div>

                    <button 
                        type="submit" 
                        className={`login-btn ${isLoading ? 'loading' : ''}`}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <>
                                <span className="spinner"></span>
                                Memproses...
                            </>
                        ) : (
                            'Masuk'
                        )}
                    </button>
                </form>

                <div className="login-footer">
                    <p>Belum punya akun? <a href="#">Hubungi Administrator</a></p>
                    <div style={{marginTop: '16px', padding: '12px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #e9ecef'}}>
                        <p style={{fontSize: '13px', color: '#6c757d', margin: '0 0 8px 0', fontWeight: '600'}}>
                            👤 Peserta BPJS?
                        </p>
                        <p style={{fontSize: '12px', color: '#6c757d', margin: '0'}}>
                            Jika Anda adalah peserta BPJS, silakan gunakan aplikasi peserta di{' '}
                            <a href="http://localhost:3000" style={{color: '#2563eb', textDecoration: 'none'}}>
                                localhost:3000
                            </a>
                        </p>
                    </div>
                </div>
            </div>

            <div className="login-background">
                <div className="bg-pattern"></div>
                <div className="bg-shapes">
                    <div className="shape shape-1"></div>
                    <div className="shape shape-2"></div>
                    <div className="shape shape-3"></div>
                </div>
            </div>
        </div>
    );
}

export default Login;