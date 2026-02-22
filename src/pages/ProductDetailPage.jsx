import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { formatDistanceToNow, format, isPast, isFuture } from 'date-fns';
import { ArrowLeft, Gavel, AlertTriangle, Trophy, Clock, User, ChevronUp, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getProductById, getBidsForProduct, getUserById, placeBid, withdrawBid, processExpiredAuctions } from '../utils/api';
import Countdown from '../components/Countdown';

export default function ProductDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser, showToast, refreshUser } = useApp();
    const [product, setProduct] = useState(null);
    const [bids, setBids] = useState([]);
    const [bidAmount, setBidAmount] = useState('');
    const [bidError, setBidError] = useState('');
    const [loading, setLoading] = useState(false);

    const reload = () => {
        processExpiredAuctions();
        const p = getProductById(id);
        if (p) {
            setProduct(p);
            const b = getBidsForProduct(id).sort((a, b) => b.amount - a.amount);
            setBids(b);
            const minBid = (p.highestBid ?? p.basePrice) + 1;
            setBidAmount(String(minBid));
        }
    };

    useEffect(() => {
        reload();
        const interval = setInterval(reload, 5000);
        return () => clearInterval(interval);
    }, [id]);

    if (!product) return <div className="page"><div className="container empty-state"><div className="empty-icon">🔍</div><h3>Auction not found</h3></div></div>;

    const now = new Date();
    const isActive = product.status === 'Active' && isFuture(new Date(product.endTime)) && isPast(new Date(product.startTime));
    const notStarted = product.startTime && isFuture(new Date(product.startTime));
    const seller = getUserById(product.sellerId);
    const userActiveBid = currentUser ? bids.find(b => b.bidderId === currentUser.id && b.status === 'Active') : null;
    const isHighestBidder = currentUser && product.highestBidderId === currentUser.id;

    const handleBid = async (e) => {
        e.preventDefault();
        if (!currentUser) { navigate('/auth'); return; }
        setBidError('');
        setLoading(true);
        await new Promise(r => setTimeout(r, 300));
        const amount = parseFloat(bidAmount);
        if (isNaN(amount) || amount <= 0) { setBidError('Enter a valid amount.'); setLoading(false); return; }
        const res = placeBid(currentUser, product, amount);
        setLoading(false);
        if (!res.ok) { setBidError(res.msg); return; }
        showToast(`Bid of $${amount.toLocaleString()} placed!`);
        refreshUser();
        reload();
    };

    const handleWithdraw = async (bid) => {
        if (!currentUser) return;
        setLoading(true);
        await new Promise(r => setTimeout(r, 300));
        const res = withdrawBid(currentUser, bid.id);
        setLoading(false);
        if (!res.ok) { showToast(res.msg, 'error'); return; }
        if (res.suspended) {
            showToast('Bid withdrawn. Account suspended due to 3+ withdrawals. Pay penalty to restore.', 'error');
        } else {
            showToast('Bid withdrawn successfully.');
        }
        refreshUser();
        reload();
    };

    const statusColor = { Active: 'var(--green)', Sold: 'var(--violet2)', Closed: 'var(--txt3)', Cancelled: 'var(--red)' };
    const currentBid = product.highestBid ?? product.basePrice;
    const activeBids = bids.filter(b => b.status !== 'Withdrawn');

    return (
        <div className="page">
            <div className="container">
                <button className="btn btn-outline btn-sm" style={{ marginBottom: 24 }} onClick={() => navigate(-1)}>
                    <ArrowLeft size={15} /> Back
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 32, alignItems: 'start' }}>
                    {/* Left: Product info */}
                    <div>
                        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 0, overflow: 'hidden', marginBottom: 24 }}>
                            <div style={{ background: 'var(--bg3)', height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8rem', position: 'relative' }}>
                                {product.imageEmoji}
                                <div style={{ position: 'absolute', top: 16, left: 16 }}>
                                    <span className="badge" style={{ background: `${statusColor[product.status]}22`, color: statusColor[product.status], border: `1px solid ${statusColor[product.status]}` }}>
                                        ● {product.status}
                                    </span>
                                </div>
                                <div style={{ position: 'absolute', top: 16, right: 16 }}>
                                    <span className="badge badge-closed">{product.category}</span>
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <h1 style={{ fontSize: '1.8rem', fontWeight: 900, letterSpacing: '-0.5px', marginBottom: 12 }}>{product.title}</h1>
                            <p style={{ color: 'var(--txt2)', lineHeight: 1.7, marginBottom: 20 }}>{product.description}</p>

                            <hr className="divider" />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Seller</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                                        <User size={16} color="var(--txt3)" /> {seller?.name || 'Unknown'}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Base Price</div>
                                    <div style={{ fontWeight: 700 }}>${product.basePrice.toLocaleString()}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Auction Start</div>
                                    <div style={{ fontWeight: 600, color: 'var(--txt2)' }}>{format(new Date(product.startTime), 'MMM d, h:mm a')}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Auction End</div>
                                    <div style={{ fontWeight: 600, color: 'var(--txt2)' }}>{format(new Date(product.endTime), 'MMM d, h:mm a')}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Bidding panel */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {/* Price + timer */}
                        <div className="card" style={{ background: 'linear-gradient(135deg, var(--surface), var(--surface2))', border: '1px solid var(--border2)' }}>
                            <div style={{ fontSize: '0.75rem', color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
                                {product.highestBid ? 'Current Highest Bid' : 'Starting Bid'}
                            </div>
                            <div style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--violet2)', letterSpacing: '-1px', marginBottom: 4 }}>
                                ${currentBid.toLocaleString()}
                            </div>
                            <div style={{ color: 'var(--txt3)', fontSize: '0.85rem', marginBottom: 20 }}>
                                {activeBids.length} active bid{activeBids.length !== 1 ? 's' : ''}
                            </div>

                            <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--txt3)', fontSize: '0.85rem' }}>
                                    <Clock size={15} />
                                    {notStarted ? 'Starts in' : isActive ? 'Ends in' : 'Auction ended'}
                                </div>
                                <div style={{ fontWeight: 700, color: isActive ? 'var(--cyan)' : 'var(--txt3)' }}>
                                    {isActive || notStarted ? (
                                        <Countdown endTime={product.endTime} startTime={notStarted ? product.startTime : null} />
                                    ) : '—'}
                                </div>
                            </div>

                            {isHighestBidder && (
                                <div style={{ marginTop: 12, background: 'var(--green-glow)', border: '1px solid var(--green)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--green)', fontSize: '0.85rem' }}>
                                    <Trophy size={16} /> You're the highest bidder!
                                </div>
                            )}
                            {product.status === 'Sold' && product.highestBidderId === currentUser?.id && (
                                <div style={{ marginTop: 12, background: 'var(--violet-glow)', border: '1px solid var(--violet)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--violet2)', fontSize: '0.85rem' }}>
                                    🎉 You won this auction!
                                </div>
                            )}
                        </div>

                        {/* Bid input */}
                        {isActive && currentUser && currentUser.id !== product.sellerId && (
                            <div className="card">
                                {currentUser.suspended ? (
                                    <div style={{ color: 'var(--red)', textAlign: 'center', padding: 8 }}>
                                        <AlertTriangle size={20} />
                                        <div style={{ marginTop: 8, fontWeight: 600 }}>Bidding Suspended</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--txt3)', marginTop: 4 }}>Pay the ${currentUser.penaltyOwed} penalty to restore access.</div>
                                        <button className="btn btn-danger w-full" style={{ marginTop: 12 }} onClick={() => navigate('/dashboard')}>
                                            Pay Penalty
                                        </button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleBid}>
                                        <div className="form-group">
                                            <label className="form-label">Your Bid (USD)</label>
                                            <input
                                                className="form-input" type="number" min={(currentBid + 1).toFixed(0)}
                                                step="1" value={bidAmount}
                                                onChange={e => { setBidAmount(e.target.value); setBidError(''); }}
                                                placeholder={`Min $${(currentBid + 1).toLocaleString()}`}
                                            />
                                            {bidError && <div className="form-error">{bidError}</div>}
                                        </div>
                                        <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading}>
                                            <Gavel size={18} /> {loading ? 'Placing...' : 'Place Bid'}
                                        </button>
                                    </form>
                                )}

                                {userActiveBid && !currentUser.suspended && (
                                    <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--txt2)' }}>
                                            Your bid: <strong style={{ color: 'var(--txt)' }}>${userActiveBid.amount.toLocaleString()}</strong>
                                        </div>
                                        <button className="btn btn-outline btn-sm" onClick={() => handleWithdraw(userActiveBid)} disabled={loading}>
                                            <RotateCcw size={13} /> Withdraw
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {!currentUser && isActive && (
                            <button className="btn btn-primary btn-lg" onClick={() => navigate('/auth')}>
                                Sign in to Bid
                            </button>
                        )}

                        {/* Bid history */}
                        <div className="card">
                            <div style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <ChevronUp size={16} color="var(--violet2)" /> Bid History
                            </div>
                            {bids.length === 0 ? (
                                <div style={{ color: 'var(--txt3)', textAlign: 'center', padding: '24px 0', fontSize: '0.85rem' }}>No bids yet. Be the first!</div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {bids.map((bid, i) => {
                                        const bidder = getUserById(bid.bidderId);
                                        const isTop = i === 0 && bid.status === 'Active';
                                        return (
                                            <div key={bid.id} className={`bid-item ${isTop ? 'winner' : ''}`}
                                                style={bid.status === 'Withdrawn' ? { opacity: 0.4 } : {}}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    {isTop && <Trophy size={14} color="var(--violet2)" />}
                                                    <div>
                                                        <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                                                            {bidder?.name || 'Anonymous'}
                                                            {bid.status === 'Withdrawn' && <span style={{ color: 'var(--red)', fontSize: '0.72rem', marginLeft: 6 }}>(withdrawn)</span>}
                                                            {bid.status === 'Won' && <span style={{ color: 'var(--green)', fontSize: '0.72rem', marginLeft: 6 }}>🏆 Won</span>}
                                                        </div>
                                                        <div style={{ fontSize: '0.73rem', color: 'var(--txt3)' }}>{formatDistanceToNow(new Date(bid.timestamp), { addSuffix: true })}</div>
                                                    </div>
                                                </div>
                                                <div style={{ fontWeight: 800, color: isTop ? 'var(--violet2)' : 'var(--txt2)' }}>
                                                    ${bid.amount.toLocaleString()}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
