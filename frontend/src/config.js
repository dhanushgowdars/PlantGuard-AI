const HOSTED_API = 'https://plantguard-ai-ft03.onrender.com';
const LOCAL_API = 'http://localhost:5000';

// VITE_API_URL wins; otherwise dev builds talk to a local backend and
// production builds keep using the hosted one.
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? LOCAL_API : HOSTED_API)
).replace(/\/+$/, '');

export const MAX_UPLOAD_MB = 10;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp'];
// Used only if the backend does not send its own low_confidence flag.
export const FALLBACK_CONFIDENCE_THRESHOLD = 50;
// Free hosting can take a while to wake up.
export const REQUEST_TIMEOUT_MS = 120000;
