import { get, set, getObj, KEYS, MEMBERSHIP_CONFIG, PENALTY_AMOUNT, MAX_FREE_WITHDRAWALS } from '../store';
import { nanoid } from '../utils/nanoid';

// ─── User helpers ───────────────────────────────────────────────────────────

export const getUsers = () => get(KEYS.USERS);
export const saveUsers = (users) => set(KEYS.USERS, users);
export const getUserById = (id) => getUsers().find(u => u.id === id);

export const updateUser = (id, patch) => {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return;
    users[idx] = { ...users[idx], ...patch };
    saveUsers(users);
    return users[idx];
};

// ─── Product helpers ─────────────────────────────────────────────────────────

export const getProducts = () => get(KEYS.PRODUCTS);
export const saveProducts = (products) => set(KEYS.PRODUCTS, products);
export const getProductById = (id) => getProducts().find(p => p.id === id);

export const updateProduct = (id, patch) => {
    const products = getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return;
    products[idx] = { ...products[idx], ...patch };
    saveProducts(products);
    return products[idx];
};

export const createProduct = (data) => {
    const product = { id: nanoid(), ...data, createdAt: new Date().toISOString() };
    const products = getProducts();
    saveProducts([...products, product]);
    return product;
};

// ─── Bid helpers ──────────────────────────────────────────────────────────────

export const getBids = () => get(KEYS.BIDS);
export const saveBids = (bids) => set(KEYS.BIDS, bids);
export const getBidsForProduct = (productId) =>
    getBids().filter(b => b.productId === productId);
export const getActiveBidsForProduct = (productId) =>
    getBids().filter(b => b.productId === productId && b.status === 'Active');
export const getBidsForUser = (userId) =>
    getBids().filter(b => b.bidderId === userId);

// ─── Place a bid ──────────────────────────────────────────────────────────────

export const placeBid = (user, product, amount) => {
    const now = new Date();
    const start = new Date(product.startTime);
    const end = new Date(product.endTime);

    if (user.suspended) return { ok: false, msg: 'Your bidding privileges are suspended. Please pay the penalty to restore access.' };
    if (product.status !== 'Active') return { ok: false, msg: 'This auction is not currently active.' };
    if (now < start) return { ok: false, msg: 'Bidding has not started yet.' };
    if (now >= end) return { ok: false, msg: 'Bidding has ended for this product.' };
    if (product.sellerId === user.id) return { ok: false, msg: 'You cannot bid on your own product.' };

    const cfg = MEMBERSHIP_CONFIG[user.membershipType];
    if (user.bidCount >= cfg.maxBidsPerMonth) return { ok: false, msg: `You have reached your monthly bid limit for ${user.membershipType} membership.` };

    const currentHighest = product.highestBid ?? product.basePrice;
    if (amount <= currentHighest) return { ok: false, msg: `Your bid must be higher than the current highest bid ($${currentHighest}).` };

    // Re-read to handle concurrency
    const freshProduct = getProductById(product.id);
    const freshHighest = freshProduct.highestBid ?? freshProduct.basePrice;
    if (amount <= freshHighest) return { ok: false, msg: 'Someone just placed a higher bid. Please refresh and try again.' };

    const bid = { id: nanoid(), productId: product.id, bidderId: user.id, amount, timestamp: now.toISOString(), status: 'Active' };
    const bids = getBids();
    saveBids([...bids, bid]);

    updateProduct(product.id, { highestBid: amount, highestBidderId: user.id });
    updateUser(user.id, { bidCount: user.bidCount + 1 });

    return { ok: true, bid };
};

// ─── Withdraw a bid ───────────────────────────────────────────────────────────

export const withdrawBid = (user, bidId) => {
    const bids = getBids();
    const bidIdx = bids.findIndex(b => b.id === bidId && b.bidderId === user.id);
    if (bidIdx === -1) return { ok: false, msg: 'Bid not found.' };

    const bid = bids[bidIdx];
    const product = getProductById(bid.productId);
    if (new Date() >= new Date(product.endTime)) return { ok: false, msg: 'Cannot withdraw after auction has ended.' };

    bids[bidIdx] = { ...bid, status: 'Withdrawn' };
    saveBids(bids);

    const newWithdrawCount = user.withdrawCount + 1;
    let suspended = user.suspended;
    let penaltyOwed = user.penaltyOwed;

    if (newWithdrawCount >= MAX_FREE_WITHDRAWALS) {
        suspended = true;
        penaltyOwed = PENALTY_AMOUNT;
    }
    updateUser(user.id, { withdrawCount: newWithdrawCount, suspended, penaltyOwed });

    // Recalculate highest bid for product
    const activeBids = bids.filter(b => b.productId === bid.productId && b.status === 'Active');
    if (activeBids.length > 0) {
        const top = activeBids.reduce((a, b) => a.amount > b.amount ? a : b);
        updateProduct(product.id, { highestBid: top.amount, highestBidderId: top.bidderId });
    } else {
        updateProduct(product.id, { highestBid: null, highestBidderId: null });
    }

    return { ok: true, suspended, penaltyOwed };
};

// ─── Pay penalty / restore account ───────────────────────────────────────────

export const payPenalty = (user) => {
    if (!user.suspended) return { ok: false, msg: 'Account is not suspended.' };
    updateUser(user.id, { suspended: false, penaltyOwed: 0, withdrawCount: 0 });
    recordTransaction({ type: 'Penalty', fromUserId: user.id, toUserId: 'admin-001', amount: PENALTY_AMOUNT, productId: null, status: 'Completed' });
    return { ok: true };
};

// ─── Expire auctions ─────────────────────────────────────────────────────────

export const processExpiredAuctions = () => {
    const products = getProducts();
    const now = new Date();
    let changed = false;

    const updated = products.map(p => {
        if (p.status !== 'Active') return p;
        if (new Date(p.endTime) > now) return p;

        changed = true;
        if (p.highestBidderId) {
            // Mark winning bid
            const bids = getBids();
            const updatedBids = bids.map(b =>
                b.productId === p.id ? { ...b, status: b.bidderId === p.highestBidderId && b.status === 'Active' ? 'Won' : (b.status === 'Active' ? 'Lost' : b.status) } : b
            );
            saveBids(updatedBids);
            recordTransaction({ type: 'Sale', fromUserId: p.highestBidderId, toUserId: p.sellerId, amount: p.highestBid, productId: p.id, status: 'Completed' });
            return { ...p, status: 'Sold' };
        }
        return { ...p, status: 'Closed' };
    });

    if (changed) saveProducts(updated);
};

// ─── Transaction helpers ──────────────────────────────────────────────────────

export const getTransactions = () => get(KEYS.TRANSACTIONS);

export const recordTransaction = (data) => {
    const tx = { id: nanoid(), ...data, createdAt: new Date().toISOString() };
    const txs = getTransactions();
    set(KEYS.TRANSACTIONS, [...txs, tx]);
    return tx;
};

// ─── Membership upgrade ───────────────────────────────────────────────────────

export const upgradeMembership = (user, tier) => {
    const cfg = MEMBERSHIP_CONFIG[tier];
    const expiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    updateUser(user.id, { membershipType: tier, membershipExpiry: expiry, bidCount: 0 });
    if (cfg.monthlyFee > 0) {
        recordTransaction({ type: 'Membership', fromUserId: user.id, toUserId: 'admin-001', amount: cfg.monthlyFee, productId: null, status: 'Completed' });
    }
    return { ok: true };
};

// ─── Can user post ────────────────────────────────────────────────────────────

export const canUserPost = (user) => {
    const cfg = MEMBERSHIP_CONFIG[user.membershipType];
    if (cfg.maxPostsPerPeriod === Infinity) return { ok: true };

    const since = cfg.postPeriodDays > 0
        ? new Date(Date.now() - cfg.postPeriodDays * 24 * 60 * 60 * 1000).toISOString()
        : new Date(0).toISOString();

    const products = getProducts();
    const recentPosts = products.filter(p => p.sellerId === user.id && p.createdAt >= since);
    if (recentPosts.length >= cfg.maxPostsPerPeriod) {
        return { ok: false, msg: `${user.membershipType} members can only post ${cfg.maxPostsPerPeriod} product(s) per ${cfg.postPeriodDays} days.` };
    }
    return { ok: true };
};
