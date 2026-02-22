import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { AlertTriangle, Gavel, Package, Clock, Trophy, RotateCcw, CreditCard } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getProducts, getBidsForUser, getUserById, payPenalty, updateProduct } from '../utils/api';
import { MEMBERSHIP_CONFIG, PENALTY_AMOUNT } from '../store';
import Countdown from '../components/Countdown';

const statusColor = { Active: 'var(--green)', Sold: 'var(--violet2)', Closed: 'var(--txt3)', Cancelled: 'var(--red)' };

export default function DashboardPage() {
    const { currentUser, showToast, refreshUser } = useApp();
    const navigate = useNavigate();
    const [tab, setTab] = useState('bids');
    const [myProducts, setMyProducts] = useState([]);
    const [myBids, setMyBids] = useState([]);

    useEffect(() => {
        if (!currentUser) { navigate('/auth'); return; }
        reload();
    }, [currentUser]);

    const reload = () => {
        if (!currentUser) return;
        setMyProducts(getProducts().filter(p => p.sellerId === currentUser.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        setMyBids(getBidsForUser(currentUser.id).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
    };

    if (!currentUser) return null;

    const cfg = MEMBERSHIP_CONFIG[currentUser.membershipType];

    const handlePayPenalty = () => {
        const res = payPenalty(currentUser);
        if (res.ok) {
            showToast('Penalty paid! Bidding privileges restored.');
            refreshUser();
        } else showToast(res.msg, 'error');
    };

    const handleCancelListing = (productId) => {
        updateProduct(productId, { status: 'Cancelled' });
        showToast('Listing cancelled.');
        reload();
    };

    return (
        <div className="page">
            <div className="container">
                <div className="section-header">
                    <h1 className="section-title">My <span>Dashboard</span></h1>
                </div>

                {/* Suspended banner */}
                {currentUser.suspended && (
                    <div className="suspended-banner">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <AlertTriangle size={20} color="var(--red)" />
                            <div>
                                <div style={{ fontWeight: 700, color: 'var(--red)' }}>Bidding Suspended</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--txt2)', marginTop: 2 }}>
                                    You have exceeded 3 bid withdrawals. Pay the ${PENALTY_AMOUNT} penalty to restore access.
                                </div>
                            </div>
                        </div>
                        <button className="btn btn-danger" onClick={handlePayPenalty}>
                            <CreditCard size={16} /> Pay ${PENALTY_AMOUNT} Penalty
                        </button>
                    </div>
                )}

                {/* Stats */}
                <div className="stats-grid" style={{ marginBottom: 32 }}>
                    <div className="stat-card">
                        <div className="stat-value text-violet">{currentUser.bidCount}</div>
                        <div className="stat-label">Bids Placed</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--txt3)', marginTop: 4 }}>
                            {cfg.maxBidsPerMonth === Infinity ? 'Unlimited' : `${cfg.maxBidsPerMonth - currentUser.bidCount} remaining`}
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{myBids.filter(b => b.status === 'Won').length}</div>
                        <div className="stat-label">Auctions Won</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value text-cyan">{myProducts.length}</div>
                        <div className="stat-label">Listings Posted</div>
                    </div>
                    <div className="stat-card" style={{ borderColor: currentUser.withdrawCount >= 2 ? 'var(--red)' : undefined }}>
                        <div className={`stat-value ${currentUser.withdrawCount >= 2 ? 'text-red' : ''}`}>{currentUser.withdrawCount}</div>
                        <div className="stat-label">Withdrawals</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--txt3)', marginTop: 4 }}>{3 - currentUser.withdrawCount} before suspension</div>
                    </div>
                </div>

                {/* Membership card */}
                <div className="card" style={{ marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, background: 'linear-gradient(135deg, var(--surface), var(--surface2))' }}>
                    <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Your Membership</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className={`badge badge-${currentUser.membershipType.toLowerCase()}`} style={{ fontSize: '0.9rem', padding: '6px 14px' }}>
                                {currentUser.membershipType === 'Free' ? '🌱' : currentUser.membershipType === 'Silver' ? '🥈' : currentUser.membershipType === 'Gold' ? '🥇' : '💎'}
                                {' '}{currentUser.membershipType}
                            </span>
                            {currentUser.membershipExpiry && (
                                <span style={{ fontSize: '0.8rem', color: 'var(--txt3)' }}>
                                    Expires {format(new Date(currentUser.membershipExpiry), 'MMM d, yyyy')}
                                </span>
                            )}
                        </div>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => navigate('/membership')}>
                        Upgrade Membership
                    </button>
                </div>

                {/* Tabs */}
                <div className="tabs">
                    <button className={`tab-btn ${tab === 'bids' ? 'active' : ''}`} onClick={() => setTab('bids')}><Gavel size={15} style={{ marginRight: 6 }} />My Bids</button>
                    <button className={`tab-btn ${tab === 'listings' ? 'active' : ''}`} onClick={() => setTab('listings')}><Package size={15} style={{ marginRight: 6 }} />My Listings</button>
                </div>

                {tab === 'bids' && (
                    <div>
                        {myBids.length === 0 ? (
                            <div className="empty-state"><div className="empty-icon">🎯</div><h3>No bids yet</h3><p>Find an auction and place your first bid.</p>
                                <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/listings')}>Browse Auctions</button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {myBids.map(bid => {
                                    const product = getProducts().find(p => p.id === bid.productId);
                                    if (!product) return null;
                                    const isWinner = bid.status === 'Won';
                                    return (
                                        <div key={bid.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, cursor: 'pointer', borderColor: isWinner ? 'var(--violet)' : undefined }}
                                            onClick={() => navigate(`/listings/${product.id}`)}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                                <div style={{ fontSize: '2rem' }}>{product.imageEmoji}</div>
                                                <div>
                                                    <div style={{ fontWeight: 700 }}>{product.title}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--txt3)' }}>{format(new Date(bid.timestamp), 'MMM d, h:mm a')}</div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: isWinner ? 'var(--violet2)' : 'var(--txt)' }}>${bid.amount.toLocaleString()}</div>
                                                    <div style={{ fontSize: '0.75rem', color: bid.status === 'Withdrawn' ? 'var(--red)' : bid.status === 'Won' ? 'var(--violet2)' : bid.status === 'Active' ? 'var(--green)' : 'var(--txt3)' }}>{bid.status}</div>
                                                </div>
                                                {isWinner && <Trophy size={20} color="var(--violet2)" />}
                                                {product.status === 'Active' && bid.status === 'Active' && (
                                                    <div style={{ textAlign: 'right', minWidth: 80 }}>
                                                        <div style={{ fontSize: '0.72rem', color: 'var(--txt3)' }}>Ends</div>
                                                        <Countdown endTime={product.endTime} />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {tab === 'listings' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                            <button className="btn btn-primary btn-sm" onClick={() => navigate('/sell')}>+ New Listing</button>
                        </div>
                        {myProducts.length === 0 ? (
                            <div className="empty-state"><div className="empty-icon">📦</div><h3>No listings yet</h3>
                                <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/sell')}>Post a Product</button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {myProducts.map(p => (
                                    <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }} onClick={() => navigate(`/listings/${p.id}`)}>
                                            <div style={{ fontSize: '2rem' }}>{p.imageEmoji}</div>
                                            <div>
                                                <div style={{ fontWeight: 700 }}>{p.title}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--txt3)' }}>Base: ${p.basePrice.toLocaleString()} · {format(new Date(p.createdAt), 'MMM d, yyyy')}</div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontWeight: 700, color: 'var(--violet2)' }}>{p.highestBid ? `$${p.highestBid.toLocaleString()}` : 'No bids'}</div>
                                                <span className="badge" style={{ background: `${statusColor[p.status]}22`, color: statusColor[p.status], border: `1px solid ${statusColor[p.status]}` }}>{p.status}</span>
                                            </div>
                                            {p.status === 'Active' && (
                                                <>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--txt3)', textAlign: 'center', minWidth: 70 }}>
                                                        <div>Ends</div>
                                                        <Countdown endTime={p.endTime} />
                                                    </div>
                                                    <button className="btn btn-danger btn-sm" onClick={() => handleCancelListing(p.id)}>Cancel</button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
