// Tiny unique ID generator (no external dep needed)
let counter = 0;
export const nanoid = () => `${Date.now().toString(36)}-${(++counter).toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
