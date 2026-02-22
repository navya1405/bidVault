import { useNavigate } from 'react-router-dom';
import { isFuture } from 'date-fns';
import Countdown from './Countdown';

const statusBadge = (status) => {
    const map = { Active: 'badge-active', Sold: 'badge-sold', Closed: 'badge-closed', Cancelled: 'badge-cancelled' };
    return <span className={`badge ${map[status] || 'badge-closed'}`}>{status}</span>;
};

export default function ProductCard({ product }) {
    const navigate = useNavigate();
    const currentBid = product.highestBid ?? product.basePrice;
    const notStarted = product.startTime && isFuture(new Date(product.startTime));

    return (
        <div className="product-card" onClick={() => navigate(`/listings/${product.id}`)}>
            <div className="product-card-image">
                <span>{product.imageEmoji || '📦'}</span>
                <div style={{ position: 'absolute', top: 12, right: 12 }}>
                    {statusBadge(product.status)}
                </div>
            </div>
            <div className="product-card-body">
                <div className="product-card-category">{product.category}</div>
                <div className="product-card-title">{product.title}</div>
                <div className="product-card-meta" style={{ marginTop: 16 }}>
                    <div className="product-card-price">
                        <div className="label">{product.highestBid ? 'Highest Bid' : 'Starting at'}</div>
                        <div className="value">${currentBid.toLocaleString()}</div>
                    </div>
                    <div className="product-card-countdown">
                        {product.status === 'Active' ? (
                            <>
                                <div className="label">{notStarted ? 'Starts' : 'Ends'}</div>
                                <div className="value">
                                    <Countdown
                                        endTime={product.endTime}
                                        startTime={notStarted ? product.startTime : null}
                                    />
                                </div>
                            </>
                        ) : (
                            <div style={{ color: 'var(--txt3)', fontSize: '0.85rem' }}>{product.status}</div>
                        )}
                    </div>
                </div>
                {product.highestBid && (
                    <div style={{ marginTop: 10, fontSize: '0.78rem', color: 'var(--txt3)' }}>
                        {product.highestBidderId
                            ? `${getBidCount(product.id)} bid(s) placed`
                            : ''}
                    </div>
                )}
            </div>
        </div>
    );
}

// Helper: not imported since it would create circular dep — inlined
function getBidCount(productId) {
    try {
        const bids = JSON.parse(localStorage.getItem('bv_bids')) || [];
        return bids.filter(b => b.productId === productId && b.status !== 'Withdrawn').length;
    } catch { return 0; }
}
