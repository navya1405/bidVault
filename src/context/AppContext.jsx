import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { get, set, KEYS } from '../store';
import { getUsers, getUserById, processExpiredAuctions } from '../utils/api';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(() => {
        const sessionId = localStorage.getItem(KEYS.SESSION);
        if (sessionId) return getUserById(sessionId) || null;
        return null;
    });
    const [toast, setToast] = useState(null);

    // Process expired auctions on mount and every 30s
    useEffect(() => {
        processExpiredAuctions();
        const interval = setInterval(processExpiredAuctions, 30000);
        return () => clearInterval(interval);
    }, []);

    const showToast = useCallback((msg, type = 'success') => {
        setToast({ msg, type, id: Date.now() });
        setTimeout(() => setToast(null), 3500);
    }, []);

    const login = useCallback((email, password) => {
        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        if (!user) return { ok: false, msg: 'Invalid email or password.' };
        localStorage.setItem(KEYS.SESSION, user.id);
        setCurrentUser(user);
        return { ok: true, user };
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(KEYS.SESSION);
        setCurrentUser(null);
    }, []);

    const register = useCallback((name, email, password) => {
        const users = getUsers();
        if (users.find(u => u.email === email)) return { ok: false, msg: 'An account with this email already exists.' };

        const newUser = {
            id: `user-${Date.now()}`, name, email, password, role: 'user',
            membershipType: 'Free', membershipExpiry: null,
            bidCount: 0, postCount: 0, withdrawCount: 0,
            suspended: false, penaltyOwed: 0,
            createdAt: new Date().toISOString(),
        };
        set(KEYS.USERS, [...users, newUser]);
        localStorage.setItem(KEYS.SESSION, newUser.id);
        setCurrentUser(newUser);
        return { ok: true, user: newUser };
    }, []);

    const refreshUser = useCallback(() => {
        if (currentUser) {
            const fresh = getUserById(currentUser.id);
            if (fresh) setCurrentUser(fresh);
        }
    }, [currentUser]);

    return (
        <AppContext.Provider value={{ currentUser, login, logout, register, showToast, toast, refreshUser }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => useContext(AppContext);
