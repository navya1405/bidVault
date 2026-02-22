import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { upgradeMembership } from '../utils/api';
import { MEMBERSHIP_CONFIG } from '../store';

const TIER_META = {
    Free: { icon: '🌱', color: 'var(--txt3)', features: ['5 bids/month', '1 post per 6 months', 'Basic support', 'Access to all auctions'] },
    Silver: { icon: '🥈', color: '#c0c0c0', features: ['30 bids/month', '10 posts per month', 'Email support', 'Priority listing feed'] },
    Gold: { icon: '🥇', color: '#ffd700', features: ['100 bids/month', '30 posts per month', 'Priority support', 'Featured listings badge'] },
    Platinum: { icon: '💎', color: 'var(--violet2)', features: ['Unlimited bids', 'Unlimited posts', 'Dedicated support', 'VIP auction access', 'Early bird notifications'] },
};

export default function MembershipPage() {
    const { currentUser, showToast, refreshUser } = useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState('');

    if (!currentUser) { navigate('/auth'); return null; }

    const handleUpgrade = async (tier) => {
        if (tier === currentUser.membershipType) return;
        setLoading(tier);
        await new Promise(r => setTimeout(r, 500));
        const res = upgradeMembership(currentUser, tier);
        setLoading('');
        if (res.ok) {
            const cfg = MEMBERSHIP_CONFIG[tier];
            showToast(`Upgraded to ${tier}!${cfg.monthlyFee > 0 ? ` $${cfg.monthlyFee} charged.` : ''}`);
            refreshUser();
        }
    };

    return (
        <div className="page">
            <div className="container">
                <div className="section-header" style={{ textAlign: 'center' }}>
                    <h1 className="section-title"><span>Membership</span> Tiers</h1>
                    <p className="section-sub">Upgrade to bid more, post more, and unlock platform privileges.</p>
                </div>

                <div style={{ textAlign: 'center', marginBottom: 40 }}>
                    <span style={{ color: 'var(--txt3)', fontSize: '0.9rem' }}>Current plan: </span>
                    <span className={`badge badge-${currentUser.membershipType.toLowerCase()}`} style={{ fontSize: '0.9rem', padding: '5px 14px' }}>
                        {TIER_META[currentUser.membershipType].icon} {currentUser.membershipType}
                    </span>
                </div>

                <div className="membership-grid">
                    {Object.entries(MEMBERSHIP_CONFIG).map(([tier, cfg]) => {
                        const meta = TIER_META[tier];
                        const isCurrent = currentUser.membershipType === tier;
                        const isUpgrade = Object.keys(MEMBERSHIP_CONFIG).indexOf(tier) > Object.keys(MEMBERSHIP_CONFIG).indexOf(currentUser.membershipType);

                        return (
                            <div key={tier} className={`membership-card ${isCurrent ? 'active-tier' : ''}`}
                                style={{ borderColor: isCurrent ? 'var(--violet)' : undefined }}>
                                {isCurrent && (
                                    <div style={{ position: 'absolute', top: -1, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, var(--violet), var(--violet2))', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '4px 12px', borderRadius: '0 0 8px 8px', letterSpacing: 1 }}>
                                        CURRENT PLAN
                                    </div>
                                )}

                                <div className="tier-icon" style={{ fontSize: '2.8rem' }}>{meta.icon}</div>
                                <div className="tier-name" style={{ color: meta.color, fontSize: '1.3rem' }}>{tier}</div>
                                <div className="tier-price" style={{ color: meta.color, fontSize: '2.2rem' }}>
                                    {cfg.monthlyFee === 0 ? 'Free' : `$${cfg.monthlyFee}`}
                                    {cfg.monthlyFee > 0 && <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--txt3)' }}>/mo</span>}
                                </div>

                                <ul className="tier-features">
                                    {meta.features.map(f => (
                                        <li key={f}>
                                            <CheckCircle size={14} color={meta.color} style={{ flexShrink: 0 }} />
                                            {f}
                                        </li>
                                    ))}
                                </ul>

                                {isCurrent ? (
                                    <button className="btn btn-secondary w-full" disabled>Current Plan</button>
                                ) : (
                                    <button
                                        className={`btn w-full ${isUpgrade ? 'btn-primary' : 'btn-outline'}`}
                                        onClick={() => handleUpgrade(tier)}
                                        disabled={loading === tier}
                                    >
                                        {loading === tier ? 'Processing...' : (
                                            <>
                                                {isUpgrade ? <Zap size={15} /> : null}
                                                {isUpgrade ? 'Upgrade' : 'Downgrade'}
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* FAQ */}
                <div style={{ maxWidth: 600, margin: '60px auto 0' }}>
                    <h2 style={{ fontWeight: 800, fontSize: '1.3rem', marginBottom: 24, textAlign: 'center' }}>Membership FAQ</h2>
                    {[
                        ['What happens if I exceed my bid limit?', 'You will not be able to place new bids until your monthly counter resets or you upgrade your plan.'],
                        ['Can I downgrade my plan?', 'Yes. Downgrading takes effect immediately, your limits adjust to the new tier.'],
                        ['What is the withdrawal penalty?', 'If you withdraw bids 3 or more times, your account is suspended. You must pay a $25 penalty to restore bidding access.'],
                        ['How do bid counts reset?', 'Bid counts reset monthly on the anniversary of your last membership activation.'],
                    ].map(([q, a]) => (
                        <div key={q} style={{ marginBottom: 20 }}>
                            <div style={{ fontWeight: 700, color: 'var(--txt)', marginBottom: 6 }}>{q}</div>
                            <div style={{ color: 'var(--txt2)', fontSize: '0.9rem', lineHeight: 1.6 }}>{a}</div>
                            <hr className="divider" style={{ marginTop: 20 }} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
