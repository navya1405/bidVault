import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Shield, Users, Package, Receipt, CheckCircle, Ban } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { getUsers, getProducts, getTransactions, updateUser, updateProduct } from '../utils/api';

const STATUS_COLORS = {
    Active: 'var(--green)', Sold: 'var(--violet2)',
    Closed: 'var(--txt3)', Cancelled: 'var(--red)',
};
function statusStyle(status) {
    const c = STATUS_COLORS[status] || 'var(--txt3)';
    return { background: c + '22', color: c, border: '1px solid ' + c };
}

export default function AdminPage() {
    const { currentUser, showToast } = useApp();
    const navigate = useNavigate();
    const [tab, setTab] = useState('users');
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        if (!currentUser || currentUser.role !== 'admin') { navigate('/'); return; }
        reload();
    }, [currentUser]);

    const reload = () => {
        setUsers(getUsers().filter(u => u.role !== 'admin'));
        setProducts(getProducts().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        setTransactions(getTransactions().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    };

    if (!currentUser || currentUser.role !== 'admin') return null;

    const handleRestoreUser = (user) => {
        updateUser(user.id, { suspended: false, penaltyOwed: 0, withdrawCount: 0 });
        showToast(`${user.name}'s account restored.`);
        reload();
    };

    const handleSuspendUser = (user) => {
        updateUser(user.id, { suspended: true });
        showToast(`${user.name} suspended.`, 'error');
        reload();
    };

    const handleCancelProduct = (productId) => {
        updateProduct(productId, { status: 'Cancelled' });
        showToast('Auction cancelled.');
        reload();
    };

    const totalRevenue = transactions.filter(t => t.type === 'Sale').reduce((s, t) => s + t.amount, 0);
    const activeBidCount = (() => {
        try { return (JSON.parse(localStorage.getItem('bv_bids')) || []).filter(b => b.status === 'Active').length; } catch { return 0; }
    })();

    return (
        <div className="page">
            <div className="container">
                <div className="section-header" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Shield size={28} color="var(--violet2)" />
                    <div>
                        <h1 className="section-title"><span>Admin</span> Panel</h1>
                        <p className="section-sub">Platform management and oversight</p>
                    </div>
                </div>

                <div className="stats-grid">
                    <div className="stat-card"><div className="stat-value text-violet">{users.length}</div><div className="stat-label">Total Users</div></div>
                    <div className="stat-card"><div className="stat-value text-green">{products.filter(p => p.status === 'Active').length}</div><div className="stat-label">Active Auctions</div></div>
                    <div className="stat-card"><div className="stat-value text-cyan">{activeBidCount}</div><div className="stat-label">Active Bids</div></div>
                    <div className="stat-card"><div className="stat-value text-amber">${totalRevenue.toLocaleString()}</div><div className="stat-label">Platform Revenue</div></div>
                    <div className="stat-card"><div className="stat-value text-red">{users.filter(u => u.suspended).length}</div><div className="stat-label">Suspended Users</div></div>
                </div>

                <div className="tabs">
                    <button className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}><Users size={15} style={{ marginRight: 6 }} />Users</button>
                    <button className={`tab-btn ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}><Package size={15} style={{ marginRight: 6 }} />Auctions</button>
                    <button className={`tab-btn ${tab === 'transactions' ? 'active' : ''}`} onClick={() => setTab('transactions')}><Receipt size={15} style={{ marginRight: 6 }} />Transactions</button>
                </div>

                {tab === 'users' && (
                    <div className="card" style={{ padding: 0 }}>
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr><th>User</th><th>Membership</th><th>Bids</th><th>Withdrawals</th><th>Status</th><th>Actions</th></tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u.id}>
                                            <td>
                                                <div style={{ fontWeight: 600, color: 'var(--txt)' }}>{u.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--txt3)' }}>{u.email}</div>
                                            </td>
                                            <td><span className={`badge badge-${u.membershipType.toLowerCase()}`}>{u.membershipType}</span></td>
                                            <td>{u.bidCount}</td>
                                            <td style={{ color: u.withdrawCount >= 3 ? 'var(--red)' : undefined }}>{u.withdrawCount}</td>
                                            <td>
                                                {u.suspended
                                                    ? <span className="badge badge-cancelled">Suspended</span>
                                                    : <span className="badge badge-active">Active</span>
                                                }
                                                {u.penaltyOwed > 0 && (
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--amber)', marginTop: 2 }}>
                                                        Owes ${u.penaltyOwed}
                                                    </div>
                                                )}
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                                    {u.suspended ? (
                                                        <button className="btn btn-success btn-sm" onClick={() => handleRestoreUser(u)}>
                                                            <CheckCircle size={13} />Restore
                                                        </button>
                                                    ) : (
                                                        <button className="btn btn-danger btn-sm" onClick={() => handleSuspendUser(u)}>
                                                            <Ban size={13} />Suspend
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {users.length === 0 && (
                                        <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--txt3)', padding: 40 }}>No users</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {tab === 'products' && (
                    <div className="card" style={{ padding: 0 }}>
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr><th>Product</th><th>Seller</th><th>Base</th><th>Highest Bid</th><th>Status</th><th>Ends</th><th>Action</th></tr>
                                </thead>
                                <tbody>
                                    {products.map(p => {
                                        const seller = getUsers().find(u => u.id === p.sellerId);
                                        return (
                                            <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/listings/${p.id}`)}>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                        <span style={{ fontSize: '1.5rem' }}>{p.imageEmoji}</span>
                                                        <div style={{ fontWeight: 600, color: 'var(--txt)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                            {p.title}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{seller ? seller.name : 'Unknown'}</td>
                                                <td>${p.basePrice.toLocaleString()}</td>
                                                <td style={{ color: 'var(--violet2)', fontWeight: 700 }}>
                                                    {p.highestBid ? '$' + p.highestBid.toLocaleString() : '—'}
                                                </td>
                                                <td>
                                                    <span className="badge" style={statusStyle(p.status)}>
                                                        {p.status}
                                                    </span>
                                                </td>
                                                <td style={{ fontSize: '0.8rem' }}>{format(new Date(p.endTime), 'MMM d, h:mm a')}</td>
                                                <td onClick={e => e.stopPropagation()}>
                                                    {p.status === 'Active' && (
                                                        <button className="btn btn-danger btn-sm" onClick={() => handleCancelProduct(p.id)}>Cancel</button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {tab === 'transactions' && (
                    <div className="card" style={{ padding: 0 }}>
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr><th>ID</th><th>Type</th><th>From</th><th>Amount</th><th>Status</th><th>Date</th></tr>
                                </thead>
                                <tbody>
                                    {transactions.map(t => {
                                        const from = getUsers().find(u => u.id === t.fromUserId);
                                        return (
                                            <tr key={t.id}>
                                                <td style={{ fontSize: '0.72rem', color: 'var(--txt3)', fontFamily: 'monospace' }}>{t.id.slice(0, 12)}...</td>
                                                <td>
                                                    <span className={`badge ${t.type === 'Sale' ? 'badge-sold' : t.type === 'Penalty' ? 'badge-cancelled' : 'badge-active'}`}>
                                                        {t.type}
                                                    </span>
                                                </td>
                                                <td style={{ fontSize: '0.85rem' }}>{from ? from.name : t.fromUserId}</td>
                                                <td style={{ fontWeight: 700, color: 'var(--green)' }}>${t.amount.toLocaleString()}</td>
                                                <td>
                                                    <span className={`badge ${t.status === 'Completed' ? 'badge-active' : t.status === 'Failed' ? 'badge-cancelled' : 'badge-pending'}`}>
                                                        {t.status}
                                                    </span>
                                                </td>
                                                <td style={{ fontSize: '0.8rem' }}>{format(new Date(t.createdAt), 'MMM d, h:mm a')}</td>
                                            </tr>
                                        );
                                    })}
                                    {transactions.length === 0 && (
                                        <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--txt3)', padding: 40 }}>No transactions</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
