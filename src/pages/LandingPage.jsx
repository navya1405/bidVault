import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Gavel, TrendingUp, ShieldCheck, Zap, ArrowRight, Clock } from 'lucide-react';
import { getProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';
import { MEMBERSHIP_CONFIG } from '../store';

const TIER_META = {
    Free: { icon: '🌱', color: 'var(--txt3)', desc: 'Get started for free' },
    Silver: { icon: '🥈', color: '#c0c0c0', desc: 'For casual bidders' },
    Gold: { icon: '🥇', color: '#ffd700', desc: 'Most popular' },
    Platinum: { icon: '💎', color: 'var(--violet2)', desc: 'Unlimited everything' },
};

export default function LandingPage() {
    const navigate = useNavigate();
    const [featured, setFeatured] = useState([]);

    useEffect(() => {
        const products = getProducts()
            .filter(p => p.status === 'Active')
            .slice(0, 6);
        setFeatured(products);
    }, []);

    return (
        <div>
            {/* Hero */}
            <section className="hero-gradient" style={{ padding: '100px 0 80px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                <div style={{
                    position: 'absolute', inset: 0, pointerEvents: 'none',
                    background: 'radial-gradient(circle at 20% 80%, rgba(6,182,212,0.08), transparent 50%), radial-gradient(circle at 80% 20%, rgba(124,58,237,0.12), transparent 50%)',
                }} />
                <div className="container" style={{ position: 'relative' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 99, padding: '6px 16px', fontSize: '0.8rem', color: 'var(--cyan)', marginBottom: 24 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
                        Live auctions happening now
                    </div>
                    <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontWeight: 900, lineHeight: 1.05, letterSpacing: '-2px', marginBottom: 24 }}>
                        Bid Smart.<br />
                        <span style={{ background: 'linear-gradient(135deg, #9f5fff, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Win Big.
                        </span>
                    </h1>
                    <p style={{ fontSize: '1.1rem', color: 'var(--txt2)', marginBottom: 40, maxWidth: 520, margin: '0 auto 40px' }}>
                        A curated timed-bidding marketplace for rare, unique, and premium items. No direct contact — just fair, transparent auctions.
                    </p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary btn-lg" onClick={() => navigate('/listings')}>
                            Browse Auctions <ArrowRight size={18} />
                        </button>
                        <button className="btn btn-secondary btn-lg" onClick={() => navigate('/auth')}>
                            Start Selling
                        </button>
                    </div>
                </div>
            </section>

            {/* Stats bar */}
            <section style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'var(--surface)', padding: '20px 0' }}>
                <div className="container" style={{ display: 'flex', justifyContent: 'center', gap: 60, flexWrap: 'wrap' }}>
                    {[['🔨', 'Live Auctions', featured.length + '+'], ['💰', 'Avg Savings', '32%'], ['⚡', 'Bids Today', '1.2K'], ['🔒', 'Secure Txns', '100%']].map(([icon, label, val]) => (
                        <div key={label} style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.4rem' }}>{icon}</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--txt)' }}>{val}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--txt3)', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Live auctions */}
            <section style={{ padding: '80px 0' }}>
                <div className="container">
                    <div className="flex-between mb-4" style={{ marginBottom: 32 }}>
                        <div>
                            <h2 className="section-title"><span>Live</span> Auctions</h2>
                            <p className="section-sub">Bid before time runs out</p>
                        </div>
                        <button className="btn btn-outline" onClick={() => navigate('/listings')}>
                            View all <ArrowRight size={16} />
                        </button>
                    </div>
                    {featured.length > 0 ? (
                        <div className="product-grid">
                            {featured.map(p => <ProductCard key={p.id} product={p} />)}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-icon">🔍</div>
                            <h3>No active auctions</h3>
                        </div>
                    )}
                </div>
            </section>

            {/* How it works */}
            <section style={{ padding: '60px 0', background: 'var(--bg2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 48 }}>How <span>BidVault</span> Works</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
                        {[
                            { icon: <Gavel size={28} color="var(--violet2)" />, title: 'Browse & Bid', desc: 'Find rare items and place your best bid during the active window.' },
                            { icon: <Clock size={28} color="var(--cyan)" />, title: 'Race the Clock', desc: 'Every auction has a deadline. Highest bid when time expires wins.' },
                            { icon: <ShieldCheck size={28} color="var(--green)" />, title: 'Fair & Transparent', desc: 'All bids are visible. No shill bidding. No hidden fees.' },
                            { icon: <Zap size={28} color="var(--amber)" />, title: 'Instant Win', desc: 'Auction closes automatically. Winners are notified immediately.' },
                        ].map(({ icon, title, desc }) => (
                            <div key={title} className="card" style={{ textAlign: 'center' }}>
                                <div style={{ marginBottom: 16 }}>{icon}</div>
                                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 8 }}>{title}</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--txt2)' }}>{desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Membership */}
            <section style={{ padding: '80px 0' }}>
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 8 }}>Choose Your <span>Membership</span></h2>
                    <p className="section-sub" style={{ textAlign: 'center', marginBottom: 48 }}>More powerful memberships unlock more bids, posts, and privileges.</p>
                    <div className="membership-grid">
                        {Object.entries(MEMBERSHIP_CONFIG).map(([tier, cfg]) => {
                            const meta = TIER_META[tier];
                            return (
                                <div key={tier} className={`membership-card ${tier === 'Gold' ? 'active-tier' : ''}`}>
                                    {tier === 'Gold' && (
                                        <div style={{ position: 'absolute', top: -1, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, var(--violet), var(--violet2))', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '4px 12px', borderRadius: '0 0 8px 8px', letterSpacing: 1 }}>MOST POPULAR</div>
                                    )}
                                    <div className="tier-icon">{meta.icon}</div>
                                    <div className="tier-name" style={{ color: meta.color }}>{tier}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--txt3)' }}>{meta.desc}</div>
                                    <div className="tier-price" style={{ color: meta.color }}>
                                        {cfg.monthlyFee === 0 ? 'Free' : `$${cfg.monthlyFee}`}
                                        {cfg.monthlyFee > 0 && <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--txt3)' }}>/mo</span>}
                                    </div>
                                    <ul className="tier-features">
                                        <li>✦ {cfg.maxBidsPerMonth === Infinity ? 'Unlimited' : cfg.maxBidsPerMonth} bids/month</li>
                                        <li>✦ {cfg.maxPostsPerPeriod === Infinity ? 'Unlimited' : cfg.maxPostsPerPeriod} post{cfg.maxPostsPerPeriod !== 1 ? 's' : ''}{cfg.postPeriodDays ? ` per ${cfg.postPeriodDays}d` : ''}</li>
                                        <li>✦ {tier === 'Free' ? 'Basic support' : tier === 'Silver' ? 'Email support' : tier === 'Gold' ? 'Priority support' : 'Dedicated support'}</li>
                                    </ul>
                                    <button className="btn btn-primary w-full" onClick={() => navigate('/membership')}>
                                        {tier === 'Free' ? 'Get Started' : 'Upgrade'}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ padding: '40px 0', borderTop: '1px solid var(--border)', textAlign: 'center', color: 'var(--txt3)', fontSize: '0.85rem' }}>
                <div className="container">
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 8, background: 'linear-gradient(135deg, var(--violet2), var(--cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>BidVault</div>
                    The fairest auction platform on the internet. © 2026
                </div>
            </footer>
        </div>
    );
}
