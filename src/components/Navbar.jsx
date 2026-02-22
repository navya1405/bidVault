import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Gavel, User, LogOut, Shield, TrendingUp, Plus, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
    const { currentUser, logout } = useApp();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <NavLink to="/" className="navbar-logo">
                    Bid<span>Vault</span>
                </NavLink>

                <div className="navbar-links">
                    <NavLink to="/listings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        Auctions
                    </NavLink>

                    {currentUser ? (
                        <>
                            {currentUser.role !== 'admin' && (
                                <NavLink to="/sell" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                    <Plus size={15} style={{ display: 'inline' }} /> Sell
                                </NavLink>
                            )}
                            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                <LayoutDashboard size={15} style={{ display: 'inline', marginRight: 4 }} />
                                Dashboard
                            </NavLink>
                            {currentUser.role === 'admin' && (
                                <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                    <Shield size={15} style={{ display: 'inline', marginRight: 4 }} />
                                    Admin
                                </NavLink>
                            )}
                            <NavLink to="/membership" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                <TrendingUp size={15} style={{ display: 'inline', marginRight: 4 }} />
                                {currentUser.membershipType}
                            </NavLink>
                            <span className="nav-link text-dim text-sm" style={{ borderLeft: '1px solid var(--border)', marginLeft: 4, paddingLeft: 12 }}>
                                {currentUser.name.split(' ')[0]}
                            </span>
                            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                                <LogOut size={14} /> Sign out
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/auth" className="btn btn-primary btn-sm">
                                <User size={15} /> Sign In
                            </NavLink>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
