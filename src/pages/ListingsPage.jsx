import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { getProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['All', 'Electronics', 'Collectibles', 'Watches', 'Books', 'Music', 'Other'];
const STATUSES = ['All', 'Active', 'Sold', 'Closed'];

export default function ListingsPage() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [status, setStatus] = useState('Active');
    const [sortBy, setSortBy] = useState('endTime');

    useEffect(() => {
        setProducts(getProducts());
    }, []);

    const filtered = products
        .filter(p => {
            if (status !== 'All' && p.status !== status) return false;
            if (category !== 'All' && p.category !== category) return false;
            if (search && !p.title.toLowerCase().includes(search.toLowerCase()) && !p.description.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        })
        .sort((a, b) => {
            if (sortBy === 'endTime') return new Date(a.endTime) - new Date(b.endTime);
            if (sortBy === 'price_asc') return (a.highestBid || a.basePrice) - (b.highestBid || b.basePrice);
            if (sortBy === 'price_desc') return (b.highestBid || b.basePrice) - (a.highestBid || a.basePrice);
            if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
            return 0;
        });

    return (
        <div className="page">
            <div className="container">
                <div className="section-header">
                    <h1 className="section-title"><span>All</span> Auctions</h1>
                    <p className="section-sub">Browse and bid on curated items. Auctions close automatically at deadline.</p>
                </div>

                {/* Filters */}
                <div className="card" style={{ padding: '16px 20px', marginBottom: 28, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: '1 1 200px' }}>
                        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--txt3)' }} />
                        <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Search auctions..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>

                    <select className="form-input" style={{ flex: '0 0 140px' }} value={category} onChange={e => setCategory(e.target.value)}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    <select className="form-input" style={{ flex: '0 0 120px' }} value={status} onChange={e => setStatus(e.target.value)}>
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>

                    <select className="form-input" style={{ flex: '0 0 160px' }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
                        <option value="endTime">Ending Soon</option>
                        <option value="price_asc">Price: Low → High</option>
                        <option value="price_desc">Price: High → Low</option>
                        <option value="newest">Newest</option>
                    </select>

                    {(search || category !== 'All' || status !== 'Active') && (
                        <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setCategory('All'); setStatus('Active'); }}>
                            <X size={14} /> Clear
                        </button>
                    )}
                </div>

                <div style={{ color: 'var(--txt3)', fontSize: '0.85rem', marginBottom: 20 }}>
                    {filtered.length} auction{filtered.length !== 1 ? 's' : ''} found
                </div>

                {filtered.length > 0 ? (
                    <div className="product-grid">
                        {filtered.map(p => <ProductCard key={p.id} product={p} />)}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">🔍</div>
                        <h3>No auctions found</h3>
                        <p>Try adjusting your filters</p>
                    </div>
                )}
            </div>
        </div>
    );
}
