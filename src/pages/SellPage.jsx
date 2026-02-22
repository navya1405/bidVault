import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { createProduct, canUserPost } from '../utils/api';
import { Package, Clock, DollarSign, Tag } from 'lucide-react';

const CATEGORIES = ['Electronics', 'Collectibles', 'Watches', 'Books', 'Music', 'Art', 'Fashion', 'Other'];
const EMOJIS = { Electronics: '📷', Collectibles: '🏺', Watches: '⌚', Books: '📚', Music: '🎸', Art: '🎨', Fashion: '👗', Other: '📦' };

export default function SellPage() {
    const { currentUser, showToast } = useApp();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        title: '', description: '', category: 'Electronics',
        basePrice: '', startTime: '', endTime: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (!currentUser) {
        navigate('/auth');
        return null;
    }

    const minDate = new Date().toISOString().slice(0, 16);

    const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const canPost = canUserPost(currentUser);
        if (!canPost.ok) { setError(canPost.msg); return; }

        if (!form.title.trim()) { setError('Title is required.'); return; }
        if (!form.basePrice || parseFloat(form.basePrice) <= 0) { setError('Enter a valid base price.'); return; }
        if (!form.startTime || !form.endTime) { setError('Start and end times are required.'); return; }
        if (new Date(form.endTime) <= new Date(form.startTime)) { setError('End time must be after start time.'); return; }
        if (new Date(form.endTime) <= new Date()) { setError('End time must be in the future.'); return; }

        setLoading(true);
        await new Promise(r => setTimeout(r, 400));

        const product = createProduct({
            sellerId: currentUser.id,
            title: form.title.trim(),
            description: form.description.trim(),
            category: form.category,
            imageEmoji: EMOJIS[form.category] || '📦',
            basePrice: parseFloat(form.basePrice),
            startTime: new Date(form.startTime).toISOString(),
            endTime: new Date(form.endTime).toISOString(),
            status: 'Active',
            highestBid: null,
            highestBidderId: null,
        });

        setLoading(false);
        showToast('Auction listed successfully!');
        navigate(`/listings/${product.id}`);
    };

    return (
        <div className="page">
            <div className="container" style={{ maxWidth: 640 }}>
                <div className="section-header">
                    <h1 className="section-title">List an <span>Auction</span></h1>
                    <p className="section-sub">Fill in the details and set your bidding window.</p>
                </div>

                <div className="card">
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Category</label>
                            <select className="form-input" name="category" value={form.category} onChange={handleChange}>
                                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>

                        <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem', marginBottom: 20, border: '1px solid var(--border)' }}>
                            {EMOJIS[form.category]}
                        </div>

                        <div className="form-group">
                            <label className="form-label"><Tag size={14} style={{ marginRight: 6 }} />Title</label>
                            <input className="form-input" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Vintage Rolex Submariner 1969" required />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea className="form-input" name="description" value={form.description} onChange={handleChange} placeholder="Describe the item, its condition, any certificates, etc." rows={4} />
                        </div>

                        <div className="form-group">
                            <label className="form-label"><DollarSign size={14} style={{ marginRight: 6 }} />Starting Price (USD)</label>
                            <input className="form-input" name="basePrice" type="number" min="1" step="0.01" value={form.basePrice} onChange={handleChange} placeholder="e.g. 500" required />
                            <div className="form-hint">This is the minimum bid. The auction will not close below this price.</div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            <div className="form-group">
                                <label className="form-label"><Clock size={14} style={{ marginRight: 6 }} />Bidding Starts</label>
                                <input className="form-input" name="startTime" type="datetime-local" min={minDate} value={form.startTime} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label"><Clock size={14} style={{ marginRight: 6 }} />Bidding Ends</label>
                                <input className="form-input" name="endTime" type="datetime-local" min={form.startTime || minDate} value={form.endTime} onChange={handleChange} required />
                            </div>
                        </div>

                        {error && <div className="form-error" style={{ marginBottom: 16 }}>⚠ {error}</div>}

                        <div style={{ display: 'flex', gap: 12 }}>
                            <button className="btn btn-secondary" type="button" onClick={() => navigate(-1)}>Cancel</button>
                            <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading}>
                                <Package size={18} /> {loading ? 'Listing...' : 'List Auction'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
