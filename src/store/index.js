// localStorage helpers
export const get = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
};

export const set = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
};

export const getObj = (key, def = {}) => {
  try { return JSON.parse(localStorage.getItem(key)) || def; }
  catch { return def; }
};

// Storage keys
export const KEYS = {
  USERS: 'bv_users',
  PRODUCTS: 'bv_products',
  BIDS: 'bv_bids',
  TRANSACTIONS: 'bv_transactions',
  SESSION: 'bv_session',
};

// Membership config
export const MEMBERSHIP_CONFIG = {
  Free: { monthlyFee: 0, maxBidsPerMonth: 5, maxPostsPerPeriod: 1, postPeriodDays: 180 },
  Silver: { monthlyFee: 9, maxBidsPerMonth: 30, maxPostsPerPeriod: 10, postPeriodDays: 30 },
  Gold: { monthlyFee: 19, maxBidsPerMonth: 100, maxPostsPerPeriod: 30, postPeriodDays: 30 },
  Platinum: { monthlyFee: 49, maxBidsPerMonth: Infinity, maxPostsPerPeriod: Infinity, postPeriodDays: 0 },
};

export const PENALTY_AMOUNT = 25;
export const MAX_FREE_WITHDRAWALS = 3;

// Seed initial data
export const seedData = () => {
  const users = get(KEYS.USERS);
  if (users.length > 0) return; // already seeded

  const now = new Date().toISOString();
  const future = (mins) => new Date(Date.now() + mins * 60 * 1000).toISOString();
  const past = (mins) => new Date(Date.now() - mins * 60 * 1000).toISOString();

  const adminUser = {
    id: 'admin-001', name: 'Admin', email: 'admin@bidvault.com',
    password: 'admin123', role: 'admin',
    membershipType: 'Platinum', membershipExpiry: future(525600),
    bidCount: 0, postCount: 0, withdrawCount: 0,
    suspended: false, penaltyOwed: 0, createdAt: now,
  };
  const seller1 = {
    id: 'user-001', name: 'Alice Chen', email: 'alice@example.com',
    password: 'alice123', role: 'user',
    membershipType: 'Gold', membershipExpiry: future(43200),
    bidCount: 3, postCount: 2, withdrawCount: 0,
    suspended: false, penaltyOwed: 0, createdAt: now,
  };
  const buyer1 = {
    id: 'user-002', name: 'Bob Wright', email: 'bob@example.com',
    password: 'bob123', role: 'user',
    membershipType: 'Silver', membershipExpiry: future(43200),
    bidCount: 8, postCount: 0, withdrawCount: 1,
    suspended: false, penaltyOwed: 0, createdAt: now,
  };
  const buyer2 = {
    id: 'user-003', name: 'Carol Park', email: 'carol@example.com',
    password: 'carol123', role: 'user',
    membershipType: 'Free', membershipExpiry: null,
    bidCount: 4, postCount: 0, withdrawCount: 2,
    suspended: false, penaltyOwed: 0, createdAt: now,
  };

  set(KEYS.USERS, [adminUser, seller1, buyer1, buyer2]);

  const products = [
    {
      id: 'p-001', sellerId: 'user-001', title: 'Vintage Leica M3 Camera',
      description: "Classic 1955 Leica M3 rangefinder in excellent condition. Original leather case included. A collector's dream piece.",
      category: 'Electronics', imageEmoji: '📷',
      basePrice: 800, startTime: past(60), endTime: future(120),
      status: 'Active', highestBid: 950, highestBidderId: 'user-002', createdAt: now,
    },
    {
      id: 'p-002', sellerId: 'user-001', title: 'Mechanical Typewriter 1968',
      description: 'Royal Safari portable typewriter. Recently serviced, all keys functional. A beautiful piece of history.',
      category: 'Collectibles', imageEmoji: '⌨️',
      basePrice: 200, startTime: past(30), endTime: future(45),
      status: 'Active', highestBid: 265, highestBidderId: 'user-003', createdAt: now,
    },
    {
      id: 'p-003', sellerId: 'user-001', title: 'Rolex Submariner 2019',
      description: 'Rolex Submariner Date ref. 126610LN. Box & papers. Perfect condition, worn only a few times.',
      category: 'Watches', imageEmoji: '⌚',
      basePrice: 9000, startTime: future(30), endTime: future(240),
      status: 'Active', highestBid: null, highestBidderId: null, createdAt: now,
    },
    {
      id: 'p-004', sellerId: 'user-001', title: 'First Edition Dune (1965)',
      description: 'Original first edition Frank Herbert Dune. Signed by the author. Exceptional collectible.',
      category: 'Books', imageEmoji: '📚',
      basePrice: 1500, startTime: past(200), endTime: past(10),
      status: 'Sold', highestBid: 2100, highestBidderId: 'user-002', createdAt: now,
    },
    {
      id: 'p-005', sellerId: 'user-001', title: 'Gibson Les Paul 1959 Reissue',
      description: 'Gibson Custom Shop 1959 Les Paul Standard Reissue. VOS finish, hand-wired. Incredible tone.',
      category: 'Music', imageEmoji: '🎸',
      basePrice: 3500, startTime: past(10), endTime: future(600),
      status: 'Active', highestBid: 3700, highestBidderId: 'user-003', createdAt: now,
    },
    {
      id: 'p-006', sellerId: 'user-001', title: 'Polaroid SX-70 Land Camera',
      description: 'Iconic foldable SLR Polaroid camera. Serviced and shooting beautifully. Includes 2 film packs.',
      category: 'Electronics', imageEmoji: '🎞️',
      basePrice: 150, startTime: past(5), endTime: future(360),
      status: 'Active', highestBid: null, highestBidderId: null, createdAt: now,
    },
  ];
  set(KEYS.PRODUCTS, products);

  const bids = [
    { id: 'b-001', productId: 'p-001', bidderId: 'user-002', amount: 900, timestamp: past(50), status: 'Active' },
    { id: 'b-002', productId: 'p-001', bidderId: 'user-003', amount: 850, timestamp: past(55), status: 'Active' },
    { id: 'b-003', productId: 'p-001', bidderId: 'user-002', amount: 950, timestamp: past(40), status: 'Active' },
    { id: 'b-004', productId: 'p-002', bidderId: 'user-003', amount: 265, timestamp: past(20), status: 'Active' },
    { id: 'b-005', productId: 'p-002', bidderId: 'user-002', amount: 240, timestamp: past(25), status: 'Active' },
    { id: 'b-006', productId: 'p-004', bidderId: 'user-002', amount: 2100, timestamp: past(150), status: 'Won' },
    { id: 'b-007', productId: 'p-005', bidderId: 'user-003', amount: 3700, timestamp: past(8), status: 'Active' },
  ];
  set(KEYS.BIDS, bids);

  const transactions = [
    {
      id: 't-001', type: 'Sale', fromUserId: 'user-002', toUserId: 'user-001',
      amount: 2100, productId: 'p-004', status: 'Completed', createdAt: past(10),
    },
  ];
  set(KEYS.TRANSACTIONS, transactions);
};
