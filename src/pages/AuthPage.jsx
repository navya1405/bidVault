import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { LogIn, UserPlus, Eye, EyeOff, Gavel } from 'lucide-react';

export default function AuthPage() {
    const [mode, setMode] = useState('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, register, showToast } = useApp();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        await new Promise(r => setTimeout(r, 400)); // feel of async

        const res = mode === 'login'
            ? login(email, password)
            : register(name, email, password);

        setLoading(false);
        if (!res.ok) { setError(res.msg); return; }
        showToast(mode === 'login' ? `Welcome back, ${res.user.name.split(' ')[0]}!` : `Account created! Welcome, ${res.user.name.split(' ')[0]}!`);
        navigate('/listings');
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}
            className="hero-gradient">
            <div style={{ width: '100%', maxWidth: 420 }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: 40 }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
                        <Gavel size={40} color="var(--violet2)" />
                    </div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, background: 'linear-gradient(135deg, var(--violet2), var(--cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        BidVault
                    </div>
                    <div style={{ color: 'var(--txt3)', fontSize: '0.9rem', marginTop: 4 }}>The fairest auction platform</div>
                </div>

                <div className="card card-glass" style={{ padding: 32 }}>
                    {/* Tabs */}
                    <div className="tabs" style={{ marginBottom: 28 }}>
                        <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setError(''); }}>
                            <LogIn size={15} style={{ display: 'inline', marginRight: 6 }} />Sign In
                        </button>
                        <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); setError(''); }}>
                            <UserPlus size={15} style={{ display: 'inline', marginRight: 6 }} />Register
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {mode === 'register' && (
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input className="form-input" type="text" placeholder="Jane Doe" value={name} onChange={e => setName(e.target.value)} required />
                            </div>
                        )}
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input className="form-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    className="form-input" type={showPw ? 'text' : 'password'}
                                    placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
                                    style={{ width: '100%', paddingRight: 44 }} required
                                />
                                <button type="button" onClick={() => setShowPw(!showPw)}
                                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--txt3)', padding: 4 }}>
                                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {error && <div className="form-error" style={{ marginBottom: 16 }}>⚠ {error}</div>}

                        <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading}>
                            {loading ? '...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                        </button>
                    </form>

                    {/* Demo accounts */}
                    <div style={{ marginTop: 24, padding: '16px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--txt3)' }}>
                        <div style={{ fontWeight: 600, color: 'var(--txt2)', marginBottom: 8 }}>Demo accounts:</div>
                        {[['admin@bidvault.com', 'admin123', 'Admin'], ['alice@example.com', 'alice123', 'Seller (Gold)'], ['bob@example.com', 'bob123', 'Buyer (Silver)'], ['carol@example.com', 'carol123', 'Buyer (Free)']].map(([e, p, label]) => (
                            <div key={e} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, gap: 8 }}>
                                <span>{label}</span>
                                <button className="btn btn-outline btn-sm" style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                                    onClick={() => { setEmail(e); setPassword(p); setMode('login'); }}>
                                    Use
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
