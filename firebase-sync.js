/* ============================================================================
   DimagRush — Firebase Auth, Cloud Firestore & Storage (Modular SDK v10.12.2)
   - Strict Public vs. Private profile separation (publicProfiles / privateProfiles)
   - Unique username registry (usernames/{username}) via transaction
   - 4-Bucket XP system (daily / weekly Mon-reset / monthly / total)
   - Plan-modular daily AI usage limits (default: 5/day for "free")
   - Community Feed (posts, reactions, comments, reports) + image-only upload
   - Guest mode stays 100% functional offline even if Firebase CDN is unavailable.
   ============================================================================ */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser,
  reauthenticateWithPopup,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore,
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  writeBatch,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  runTransaction,
  serverTimestamp,
  increment
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';

const firebaseConfig = {
  apiKey: "AIzaSyAu0ZAt04XAZ8LIUM5KcdQd8h1naKVT9Sw",
  authDomain: "dimagrush.firebaseapp.com",
  projectId: "dimagrush",
  storageBucket: "dimagrush.firebasestorage.app",
  messagingSenderId: "920501178898",
  appId: "1:920501178898:web:a76677e12eb83b2394becb",
  measurementId: "G-1SJ7SPEMEE"
};

/* ============================================================================
   Sole Super Admin Account (strictly enforced in firestore.rules too!)
   ============================================================================ */
const ADMIN_EMAIL = 'ajjubhaibhonu@gmail.com';
function isAdminUser(user) {
  return !!(user && user.emailVerified === true && user.email && String(user.email).trim().toLowerCase() === ADMIN_EMAIL);
}

/* ============================================================================
   Pro Pricing Tiers, UPI Config & Balanced AI Credit Limits
   - Free:       5 AI Credits / day (text only, Photo Doubt locked, Ads shown)
   - monthly:    ₹49  · 30 days  · 150 AI Credits / month
   - quarterly:  ₹99  · 90 days  · 150 AI Credits / month (SAVE 33%)
   - halfyearly: ₹149 · 180 days · 250 AI Credits / month (MOST POPULAR)
   - yearly:     ₹249 · 365 days · 500 AI Credits / month (BEST VALUE)
   - Admin:      ∞ Unlimited AI Credits
   ============================================================================ */
const FREE_DAILY_AI_LIMIT = 5;
const UPI_ID = '7307475143-2@ibl';

const PRO_PLANS = {
  monthly: {
    tier: 'monthly',
    label: '1 Month Pro',
    shortLabel: '1 Month',
    price: 49,
    days: 30,
    monthlyAiLimit: 150,
    badge: '',
    badgeTone: ''
  },
  quarterly: {
    tier: 'quarterly',
    label: '3 Months Pro',
    shortLabel: '3 Months',
    price: 99,
    days: 90,
    monthlyAiLimit: 150,
    badge: 'SAVE 33%',
    badgeTone: 'emerald'
  },
  halfyearly: {
    tier: 'halfyearly',
    label: '6 Months Pro',
    shortLabel: '6 Months',
    price: 149,
    days: 180,
    monthlyAiLimit: 250,
    badge: 'MOST POPULAR',
    badgeTone: 'blue'
  },
  yearly: {
    tier: 'yearly',
    label: '1 Year Pro',
    shortLabel: '1 Year',
    price: 249,
    days: 365,
    monthlyAiLimit: 500,
    badge: 'BEST VALUE',
    badgeTone: 'gold'
  }
};

const AI_PLAN_LIMITS = {
  free: FREE_DAILY_AI_LIMIT,
  pro: 150,
  premium: 500
};

function buildUpiUri(amount) {
  const amt = Number(amount || 49);
  return `upi://pay?pa=${UPI_ID}&pn=DimagRush&am=${amt}&cu=INR&tn=DimagRushPro`;
}

function parsePlanExpiryMs(val) {
  if (!val) return 0;
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const ms = Date.parse(val);
    return Number.isFinite(ms) ? ms : 0;
  }
  if (typeof val.toMillis === 'function') return val.toMillis();
  if (typeof val.toDate === 'function') return val.toDate().getTime();
  return 0;
}

function getEffectivePlanInfo(data = {}, user = null) {
  if (user && isAdminUser(user)) {
    return {
      plan: 'admin',
      planTier: 'admin',
      isPro: true,
      isAdmin: true,
      unlimited: true,
      period: 'unlimited',
      limit: Infinity,
      expiresAtMs: 0,
      expired: false
    };
  }
  const rawPlan = String(data?.plan || 'free').toLowerCase();
  const rawTier = String(data?.planTier || '').toLowerCase();
  const expiresAtMs = parsePlanExpiryMs(data?.planExpiresAt);
  const expired = expiresAtMs > 0 && Date.now() > expiresAtMs;

  if ((rawPlan === 'pro' || rawPlan === 'premium') && !expired) {
    const tierMeta = PRO_PLANS[rawTier] || null;
    const defaultMonthly = rawPlan === 'premium' ? 500 : 150;
    const monthlyLimit = Math.max(
      1,
      Number(data?.monthlyAiLimit || tierMeta?.monthlyAiLimit || defaultMonthly)
    );
    return {
      plan: rawPlan,
      planTier: tierMeta ? tierMeta.tier : (rawPlan === 'premium' ? 'yearly' : 'monthly'),
      isPro: true,
      isAdmin: false,
      unlimited: false,
      period: 'month',
      limit: monthlyLimit,
      expiresAtMs,
      expired: false
    };
  }

  return {
    plan: 'free',
    planTier: 'free',
    isPro: false,
    isAdmin: false,
    unlimited: false,
    period: 'day',
    limit: FREE_DAILY_AI_LIMIT,
    expiresAtMs,
    expired
  };
}

function getAiDailyLimit(plan = 'free') {
  const key = String(plan || 'free').toLowerCase();
  if (PRO_PLANS[key]) return PRO_PLANS[key].monthlyAiLimit;
  return Object.prototype.hasOwnProperty.call(AI_PLAN_LIMITS, key)
    ? AI_PLAN_LIMITS[key]
    : FREE_DAILY_AI_LIMIT;
}

/* ============================================================================
   4-Bucket XP Period Keys (Zero cron jobs needed!)
   - Daily:   YYYY-MM-DD (resets every calendar day)
   - Weekly:  YYYY-Www   (ISO week, resets every MONDAY)
   - Monthly: YYYY-MM    (resets on the 1st of each month)
   - Total:   lifetime   (never resets)
   ============================================================================ */
function getDailyKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getMonthlyKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getWeeklyKey(d = new Date()) {
  const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = dt.getDay() || 7; // Mon=1 .. Sun=7
  dt.setDate(dt.getDate() + 4 - day); // Shift to ISO Thursday
  const yearStart = new Date(dt.getFullYear(), 0, 1);
  const weekNo = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
  return `${dt.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function normalizeXpBuckets(src = {}, now = new Date()) {
  const dKey = getDailyKey(now);
  const wKey = getWeeklyKey(now);
  const mKey = getMonthlyKey(now);
  const totalXP = Math.max(0, Number(src.totalXP ?? src.xp ?? 0) || 0);
  const dailyXP = src.lastDailyKey === dKey ? Math.max(0, Number(src.dailyXP || 0) || 0) : 0;
  const weeklyXP = src.lastWeeklyKey === wKey ? Math.max(0, Number(src.weeklyXP || 0) || 0) : 0;
  const monthlyXP = src.lastMonthlyKey === mKey ? Math.max(0, Number(src.monthlyXP || 0) || 0) : 0;
  return {
    dailyXP, lastDailyKey: dKey,
    weeklyXP, lastWeeklyKey: wKey,
    monthlyXP, lastMonthlyKey: mKey,
    totalXP
  };
}

function getEffectiveBucketXP(profile, bucket = 'daily', now = new Date()) {
  if (!profile) return 0;
  if (bucket === 'daily') return profile.lastDailyKey === getDailyKey(now) ? Math.max(0, Number(profile.dailyXP || 0)) : 0;
  if (bucket === 'weekly') return profile.lastWeeklyKey === getWeeklyKey(now) ? Math.max(0, Number(profile.weeklyXP || 0)) : 0;
  if (bucket === 'monthly') return profile.lastMonthlyKey === getMonthlyKey(now) ? Math.max(0, Number(profile.monthlyXP || 0)) : 0;
  return Math.max(0, Number(profile.totalXP || 0));
}

function dayDiffISO(a, b) {
  if (!a || !b) return 999;
  return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
}

function getEffectiveStreak(profile, now = new Date()) {
  if (!profile) return 0;
  const s = Math.max(0, Number(profile.streak || 0));
  const last = profile.lastActiveDate || '';
  if (!last) return 0;
  const diff = dayDiffISO(last, getDailyKey(now));
  return diff <= 1 ? s : 0;
}

/* ============================================================================
   Username Validation & Helpers
   ============================================================================ */
function sanitizeUsername(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 20);
}

function isValidUsername(u) {
  return /^[a-z0-9_]{3,20}$/.test(u);
}

function defaultUsernameFromUser(user) {
  const base = (user?.email ? user.email.split('@')[0] : user?.displayName || 'learner')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 14) || 'learner';
  const suffix = (user?.uid || '1000').slice(-4).toLowerCase().replace(/[^a-z0-9]/g, '1');
  return sanitizeUsername(`${base}_${suffix}`);
}

/* ============================================================================
   Image Validation & Client-Side Iterative Compression (NO Video, Max 5 MB)
   Resizes & lowers quality until final base64 data URL < 300,000 chars
   (safely below the 380,000 char ceiling in firestore.rules).
   ============================================================================ */
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'webp'];
const DANGEROUS_EXTS = ['php', 'phtml', 'phar', 'php3', 'php4', 'php5', 'php7', 'js', 'mjs', 'cjs', 'html', 'htm', 'xhtml', 'svg', 'svgz', 'xml', 'exe', 'bat', 'cmd', 'sh', 'py', 'rb', 'pl', 'jsp', 'asp', 'aspx', 'cgi', 'htaccess'];
const MAX_RAW_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB raw phone-photo limit
const MAX_DATA_URL_CHARS = 295000;           // Safely under firestore.rules 380,000 limit

function validateImageFile(file) {
  if (!file) return { ok: false, error: 'No file selected.' };
  const name = String(file.name || '').trim().toLowerCase();
  const type = String(file.type || '').trim().toLowerCase();
  const parts = name.split('.').filter(Boolean);
  const ext = parts.length > 1 ? parts[parts.length - 1] : '';
  const hasDangerousSegment = parts.slice(1).some((seg) => DANGEROUS_EXTS.includes(seg));

  if (type.startsWith('video/') || ['mp4', 'mov', 'avi', 'mkv', 'webm', 'm4v', '3gp'].includes(ext)) {
    return { ok: false, error: 'Video uploads are disabled. Please upload a JPG, PNG, or WebP image (max 5 MB).' };
  }
  if (hasDangerousSegment || type === 'image/svg+xml') {
    return { ok: false, error: 'Unsafe file type rejected. Only JPG, PNG, and WebP photos are allowed.' };
  }
  const extOk = ALLOWED_IMAGE_EXTS.includes(ext);
  const mimeOk = ALLOWED_IMAGE_TYPES.includes(type);
  // Require valid image extension AND valid MIME (or empty MIME from certain mobile pickers with safe ext)
  if (!extOk || (!mimeOk && type !== '')) {
    return { ok: false, error: 'Only JPG, PNG, and WebP images are allowed.' };
  }
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, error: 'Selected image file is empty.' };
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(2);
    return { ok: false, error: `Image is too large (${mb} MB). Maximum allowed size is 5 MB.` };
  }
  return { ok: true };
}

async function verifyImageMagicBytes(file) {
  if (!file || typeof file.slice !== 'function') return true;
  try {
    const buf = await file.slice(0, 16).arrayBuffer();
    const b = new Uint8Array(buf);
    if (b.length < 12) return false;
    // JPEG: FF D8 FF
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return true;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
      b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a
    ) return true;
    // WebP: RIFF....WEBP
    if (
      b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
    ) return true;
    return false;
  } catch (_) {
    return false;
  }
}

function drawToCanvas(img, sx, sy, sw, sh, tw, th) {
  const canvas = document.createElement('canvas');
  canvas.width = tw;
  canvas.height = th;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, tw, th);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
  return canvas;
}

async function compressImageFile(file, opts = {}) {
  const check = validateImageFile(file);
  if (!check.ok) throw new Error(check.error);
  const magicOk = await verifyImageMagicBytes(file);
  if (!magicOk) throw new Error('File content is not a valid JPG, PNG, or WebP image.');

  const initialMaxSide = opts.maxSide || 1080;
  const targetMaxChars = Math.min(opts.maxChars || MAX_DATA_URL_CHARS, MAX_DATA_URL_CHARS);
  const squareCrop = !!opts.squareCrop;

  const img = await new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => { URL.revokeObjectURL(url); resolve(el); };
    el.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read image file. Please try another JPG/PNG/WebP photo.')); };
    el.src = url;
  });

  let sx = 0, sy = 0, sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
  if (squareCrop) {
    const side = Math.min(sw, sh);
    sx = Math.floor((sw - side) / 2);
    sy = Math.floor((sh - side) / 2);
    sw = side;
    sh = side;
  }

  // Test WebP encoding support once via small canvas
  const testCanvas = document.createElement('canvas');
  testCanvas.width = 4; testCanvas.height = 4;
  const webpOk = testCanvas.toDataURL('image/webp', 0.8).startsWith('data:image/webp');
  const mime = webpOk ? 'image/webp' : 'image/jpeg';
  const ext = webpOk ? 'webp' : 'jpg';

  const qualitySteps = [0.84, 0.72, 0.60, 0.48, 0.36, 0.28];
  const scaleSteps = [1, 0.82, 0.66, 0.52, 0.4];

  let bestDataUrl = '';
  let bestCanvas = null;
  let bestQuality = 0.72;

  for (const sMul of scaleSteps) {
    const maxSide = Math.max(160, Math.round(initialMaxSide * sMul));
    let tw, th;
    if (squareCrop) {
      tw = Math.min(maxSide, sw);
      th = tw;
    } else {
      const sc = Math.min(1, maxSide / Math.max(sw, sh));
      tw = Math.max(1, Math.round(sw * sc));
      th = Math.max(1, Math.round(sh * sc));
    }
    const canvas = drawToCanvas(img, sx, sy, sw, sh, tw, th);
    for (const q of qualitySteps) {
      const url = canvas.toDataURL(mime, q);
      bestDataUrl = url;
      bestCanvas = canvas;
      bestQuality = q;
      if (url.length <= targetMaxChars) {
        const blob = await new Promise((res) => canvas.toBlob(res, mime, q));
        return {
          blob: blob || null,
          ext,
          contentType: mime,
          dataUrl: url,
          size: blob ? blob.size : Math.round((url.length * 3) / 4),
          width: tw,
          height: th
        };
      }
    }
  }

  // Final compact JPEG pass if WebP/initial passes remained above targetMaxChars
  const compactSide = Math.min(280, initialMaxSide);
  const ctw = squareCrop ? Math.min(compactSide, sw) : Math.max(1, Math.round(sw * Math.min(1, compactSide / Math.max(sw, sh))));
  const cth = squareCrop ? ctw : Math.max(1, Math.round(sh * Math.min(1, compactSide / Math.max(sw, sh))));
  const compactCanvas = drawToCanvas(img, sx, sy, sw, sh, ctw, cth);
  for (const q of [0.50, 0.36, 0.24]) {
    const url = compactCanvas.toDataURL('image/jpeg', q);
    if (url.length < 300000) {
      const blob = await new Promise((res) => compactCanvas.toBlob(res, 'image/jpeg', q));
      return {
        blob: blob || null,
        ext: 'jpg',
        contentType: 'image/jpeg',
        dataUrl: url,
        size: blob ? blob.size : Math.round((url.length * 3) / 4),
        width: ctw,
        height: cth
      };
    }
  }

  throw new Error('Image could not be compressed under 300 KB. Please choose a simpler or cropped photo.');
}

/* ============================================================================
   Firebase App Init
   ============================================================================ */
let app = null;
let auth = null;
let db = null;
let storage = null;
let googleProvider = null;
let currentUser = null;
let syncState = 'guest'; // 'guest' | 'syncing' | 'synced' | 'offline'
let debounceTimer = null;
let pendingSave = null;
let cachedPublicProfile = null;
let cachedPrivateProfile = null;
let cachedPlan = 'free';
let cachedPlanTier = 'free';
let cachedMonthlyAiLimit = 0;
let cachedPlanExpiresAt = 0;
let cachedBanned = false;
let cachedAiUsage = { count: 0, date: getDailyKey() };
let cachedMonthlyAiUsage = { count: 0, month: getMonthlyKey() };

function setSyncState(next) {
  syncState = next;
  if (typeof window.__onDimagRushSyncState === 'function') {
    window.__onDimagRushSyncState(next);
  }
}

function formatAuthError(err) {
  const code = (err && err.code) || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Try Sign In.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in popup was closed. You can try again or continue as Guest.';
    case 'auth/popup-blocked':
      return 'Popup blocked by browser. Please allow popups or use Email sign-in.';
    case 'auth/network-request-failed':
      return 'Network unavailable. You can keep practicing as Guest offline.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized yet in Firebase Auth settings.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console.';
    case 'auth/requires-recent-login':
      return 'For security, please re-authenticate before deleting your account.';
    default:
      return (err && err.message) ? err.message.replace(/^Firebase:\s*/i, '') : 'Sign-in failed. Please try again.';
  }
}

function cleanProgress(raw) {
  const copy = JSON.parse(JSON.stringify(raw || {}));
  delete copy.demoUser;
  return copy;
}

async function uploadCompressedImage(path, compressed, maxDataUrlChars = MAX_DATA_URL_CHARS) {
  if (storage && currentUser && compressed.blob) {
    try {
      const r = storageRef(storage, path);
      await uploadBytes(r, compressed.blob, { contentType: compressed.contentType });
      return await getDownloadURL(r);
    } catch (err) {
      console.warn('Storage upload fallback triggered:', err?.code || err?.message);
    }
  }
  const safeCap = Math.min(maxDataUrlChars || MAX_DATA_URL_CHARS, 299999);
  if (compressed.dataUrl && compressed.dataUrl.length <= safeCap) {
    return compressed.dataUrl;
  }
  throw new Error('Could not compress image under 300 KB. Please choose a smaller or cropped photo.');
}

async function syncPublicProfileSnapshot(user, data) {
  if (!db || !user) return null;
  const buckets = normalizeXpBuckets(data || {});
  const streak = Math.max(0, Number(data?.dailyStreak || 0));
  const lastActiveDate = data?.lastPlayDate || getDailyKey();
  const displayName = (cachedPublicProfile?.displayName || user.displayName || (user.email ? user.email.split('@')[0] : 'Learner')).slice(0, 60);
  const photoURL = cachedPublicProfile?.photoURL || user.photoURL || '';
  const username = cachedPublicProfile?.username || '';

  const payload = {
    uid: user.uid,
    displayName,
    username,
    photoURL,
    dailyXP: buckets.dailyXP,
    lastDailyKey: buckets.lastDailyKey,
    weeklyXP: buckets.weeklyXP,
    lastWeeklyKey: buckets.lastWeeklyKey,
    monthlyXP: buckets.monthlyXP,
    lastMonthlyKey: buckets.lastMonthlyKey,
    totalXP: buckets.totalXP,
    streak,
    lastActiveDate,
    updatedAt: serverTimestamp()
  };

  // Only Super Admin writes role='admin'; normal users never modify plan/role
  if (isAdminUser(user)) {
    payload.role = 'admin';
  }

  try {
    await setDoc(doc(db, 'publicProfiles', user.uid), payload, { merge: true });
    cachedPublicProfile = { ...(cachedPublicProfile || {}), ...payload };
    return cachedPublicProfile;
  } catch (err) {
    console.warn('publicProfiles sync skipped:', err?.code || err?.message);
    return null;
  }
}

async function flushSaveNow(user, data) {
  if (!db || !user || !data) return false;
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  pendingSave = null;
  setSyncState('syncing');
  try {
    const clean = cleanProgress(data);
    const studyMedium = clean.medium === 'hi' ? 'hi' : 'en';
    const uiLang = ['en', 'hi', 'ko'].includes(clean.uiLang)
      ? clean.uiLang
      : (clean.medium === 'ko' ? 'ko' : studyMedium);
    clean.medium = studyMedium;
    clean.uiLang = uiLang;
    clean.aiLang = clean.aiLang === 'english' ? 'english' : (studyMedium === 'hi' ? 'hinglish' : 'english');
    const today = getDailyKey();
    const aiDate = clean.lastAiUsageDate || today;
    const localAiCount = aiDate === today ? Math.max(0, Number(clean.aiUsageCount || 0)) : 0;
    const cachedTodayCount = cachedAiUsage.date === today ? Math.max(0, Number(cachedAiUsage.count || 0)) : 0;
    const aiCount = Math.max(localAiCount, cachedTodayCount);

    // Note: Do NOT overwrite server-managed `plan` from client! Only set on initial creation via merge-safe omission when already loaded.
    const userPayload = {
      dimagrush_v2: clean,
      dimagrush_medium: studyMedium,
      email: String(user.email || '').slice(0, 120),
      displayName: String(cachedPublicProfile?.displayName || user.displayName || '').slice(0, 60),
      photoURL: cachedPublicProfile?.photoURL || user.photoURL || '',
      aiUsageCount: aiCount,
      lastAiUsageDate: today,
      updatedAt: serverTimestamp()
    };

    await setDoc(doc(db, 'users', user.uid), userPayload, { merge: true });
    await syncPublicProfileSnapshot(user, clean);
    setSyncState('synced');
    return true;
  } catch (err) {
    console.warn('Firestore sync deferred:', err?.code || err?.message || err);
    setSyncState('offline');
    return false;
  }
}

function queueSave(data, immediate = false) {
  if (!db || !currentUser || !data) return Promise.resolve(false);
  pendingSave = { user: currentUser, data };
  if (immediate) return flushSaveNow(currentUser, data);
  if (debounceTimer) clearTimeout(debounceTimer);
  setSyncState('syncing');
  return new Promise((resolve) => {
    debounceTimer = setTimeout(async () => {
      const p = pendingSave;
      if (!p) return resolve(false);
      const ok = await flushSaveNow(p.user, p.data);
      resolve(ok);
    }, 850);
  });
}

async function loadCloudDoc(uid) {
  if (!db || !uid) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data();
}

async function loadPublicProfile(uid) {
  if (!db || !uid) return null;
  try {
    const snap = await getDoc(doc(db, 'publicProfiles', uid));
    if (!snap.exists()) return null;
    return snap.data();
  } catch (err) {
    console.warn('Could not load public profile:', err?.code || err?.message);
    return null;
  }
}

async function loadOwnPrivateProfile() {
  if (!db || !currentUser) return null;
  try {
    const snap = await getDoc(doc(db, 'privateProfiles', currentUser.uid));
    if (!snap.exists()) return null;
    cachedPrivateProfile = snap.data();
    return cachedPrivateProfile;
  } catch (err) {
    console.warn('Could not load private profile:', err?.code || err?.message);
    return null;
  }
}

async function checkUsernameAvailable(raw) {
  const username = sanitizeUsername(raw);
  if (!isValidUsername(username)) {
    return { available: false, reason: 'Use 3–20 lowercase letters, numbers, or underscores.' };
  }
  if (!db) return { available: false, reason: 'Offline — cannot verify username right now.' };
  try {
    const snap = await getDoc(doc(db, 'usernames', username));
    if (!snap.exists()) return { available: true, username };
    if (currentUser && snap.data().uid === currentUser.uid) {
      return { available: true, username, ownedByMe: true };
    }
    return { available: false, reason: `@${username} is already taken. Try another.` };
  } catch (err) {
    return { available: false, reason: 'Could not check availability right now.' };
  }
}

async function ensureDefaultPublicProfile(user, localSave) {
  if (!db || !user) return null;
  try {
    const pubRef = doc(db, 'publicProfiles', user.uid);
    const snap = await getDoc(pubRef);
    if (snap.exists()) {
      cachedPublicProfile = snap.data();
      // Ensure Super Admin always carries role='admin' on their publicProfile
      if (isAdminUser(user) && cachedPublicProfile.role !== 'admin') {
        try {
          await setDoc(pubRef, { role: 'admin', updatedAt: serverTimestamp() }, { merge: true });
          cachedPublicProfile.role = 'admin';
        } catch (_) {}
      }
      // Backfill username if missing
      if (!cachedPublicProfile.username) {
        const candidate = defaultUsernameFromUser(user);
        try {
          const assigned = await runTransaction(db, async (tx) => {
            // PHASE 1: ALL READS FIRST
            const uRef = doc(db, 'usernames', candidate);
            const uSnap = await tx.get(uRef);
            const chosen = (!uSnap.exists() || uSnap.data().uid === user.uid)
              ? candidate
              : sanitizeUsername(`${candidate.slice(0, 14)}${String(Date.now()).slice(-5)}`);
            // PHASE 2: ALL WRITES AFTER READS
            const finalRef = doc(db, 'usernames', chosen);
            tx.set(finalRef, { uid: user.uid, username: chosen, updatedAt: serverTimestamp() });
            tx.set(pubRef, { username: chosen, updatedAt: serverTimestamp() }, { merge: true });
            return chosen;
          });
          cachedPublicProfile.username = assigned;
        } catch (_) {}
      }
      return cachedPublicProfile;
    }

    // Create initial public profile + reserve default unique username
    const buckets = normalizeXpBuckets(localSave || {});
    const displayName = (user.displayName || (user.email ? user.email.split('@')[0] : 'Learner')).slice(0, 60);
    const photoURL = user.photoURL || '';
    const candidate = defaultUsernameFromUser(user);
    const initialRole = isAdminUser(user) ? 'admin' : 'user';

    try {
      await runTransaction(db, async (tx) => {
        // PHASE 1: ALL READS FIRST
        const uRef = doc(db, 'usernames', candidate);
        const uSnap = await tx.get(uRef);
        const chosen = (uSnap.exists() && uSnap.data().uid !== user.uid)
          ? sanitizeUsername(`${candidate.slice(0, 14)}${String(Date.now()).slice(-5)}`)
          : candidate;
        // PHASE 2: ALL WRITES AFTER READS
        tx.set(doc(db, 'usernames', chosen), {
          uid: user.uid,
          username: chosen,
          updatedAt: serverTimestamp()
        });
        tx.set(pubRef, {
          uid: user.uid,
          displayName,
          username: chosen,
          photoURL,
          dailyXP: buckets.dailyXP,
          lastDailyKey: buckets.lastDailyKey,
          weeklyXP: buckets.weeklyXP,
          lastWeeklyKey: buckets.lastWeeklyKey,
          monthlyXP: buckets.monthlyXP,
          lastMonthlyKey: buckets.lastMonthlyKey,
          totalXP: buckets.totalXP,
          streak: Math.max(0, Number(localSave?.dailyStreak || 0)),
          lastActiveDate: localSave?.lastPlayDate || getDailyKey(),
          plan: 'free',
          role: initialRole,
          updatedAt: serverTimestamp()
        }, { merge: true });
      });
    } catch (_) {
      await setDoc(pubRef, {
        uid: user.uid,
        displayName,
        username: '',
        photoURL,
        ...buckets,
        streak: Math.max(0, Number(localSave?.dailyStreak || 0)),
        lastActiveDate: localSave?.lastPlayDate || getDailyKey(),
        plan: 'free',
        role: initialRole,
        updatedAt: serverTimestamp()
      }, { merge: true });
    }

    // Initialize user's free plan document safely if missing
    const userRef = doc(db, 'users', user.uid);
    const uDoc = await getDoc(userRef);
    if (!uDoc.exists()) {
      await setDoc(userRef, {
        plan: 'free',
        aiUsageCount: 0,
        lastAiUsageDate: getDailyKey(),
        updatedAt: serverTimestamp()
      }, { merge: true });
    }

    cachedPublicProfile = (await getDoc(pubRef)).data() || null;
    return cachedPublicProfile;
  } catch (err) {
    console.warn('Could not initialize public profile:', err?.code || err?.message);
    return null;
  }
}

async function saveFullProfile({ publicData, privateData, avatarFile }) {
  if (!db || !currentUser) throw new Error('Please sign in to save your profile.');
  const uid = currentUser.uid;
  const displayName = String(publicData?.displayName || '').trim().slice(0, 60);
  if (!displayName) throw new Error('Full Name is required.');

  const newUsername = sanitizeUsername(publicData?.username || '');
  if (!isValidUsername(newUsername)) {
    throw new Error('Username must be 3–20 lowercase letters, numbers, or underscores.');
  }

  let photoURL = cachedPublicProfile?.photoURL || currentUser.photoURL || '';
  if (avatarFile) {
    const compressed = await compressImageFile(avatarFile, { maxSide: 400, maxChars: 295000, squareCrop: true });
    photoURL = await uploadCompressedImage(`avatars/${uid}/dp.${compressed.ext}`, compressed, 295000);
  }

  const oldUsername = sanitizeUsername(cachedPublicProfile?.username || '');
  const pubRef = doc(db, 'publicProfiles', uid);
  const privRef = doc(db, 'privateProfiles', uid);
  const changingUsername = newUsername !== oldUsername;
  const newURef = changingUsername ? doc(db, 'usernames', newUsername) : null;
  const oldURef = (changingUsername && oldUsername) ? doc(db, 'usernames', oldUsername) : null;

  await runTransaction(db, async (tx) => {
    // === PHASE 1: ALL READS STRICTLY FIRST ===
    const [newUSnap, oldUSnap] = await Promise.all([
      newURef ? tx.get(newURef) : Promise.resolve(null),
      oldURef ? tx.get(oldURef) : Promise.resolve(null)
    ]);

    if (newUSnap && newUSnap.exists() && newUSnap.data().uid !== uid) {
      throw new Error(`@${newUsername} is already taken. Please pick a different username.`);
    }

    // === PHASE 2: ALL WRITES STRICTLY AFTER READS ===
    if (changingUsername) {
      tx.set(newURef, { uid, username: newUsername, updatedAt: serverTimestamp() });
      if (oldUSnap && oldUSnap.exists() && oldUSnap.data().uid === uid) {
        tx.delete(oldURef);
      }
    }

    // Strict Public Profile — ONLY safe public fields!
    tx.set(pubRef, {
      uid,
      displayName,
      username: newUsername,
      photoURL,
      updatedAt: serverTimestamp()
    }, { merge: true });

    // Strict Private Profile — PROTECTED by Firestore rules (owner read/write only)
    tx.set(privRef, {
      mobile: String(privateData?.mobile || '').trim().slice(0, 20),
      email: String(privateData?.email || currentUser.email || '').trim().slice(0, 120),
      dob: String(privateData?.dob || '').trim().slice(0, 16),
      classGrade: String(privateData?.classGrade || '').trim().slice(0, 40),
      targetExam: String(privateData?.targetExam || '').trim().slice(0, 50),
      schoolCoaching: String(privateData?.schoolCoaching || '').trim().slice(0, 100),
      bio: String(privateData?.bio || '').trim().slice(0, 200),
      updatedAt: serverTimestamp()
    }, { merge: true });
  });

  // Update Firebase Auth profile display name (and https photoURL if Storage URL)
  try {
    const authPatch = { displayName };
    if (photoURL && /^https:\/\//i.test(photoURL)) authPatch.photoURL = photoURL;
    await updateProfile(currentUser, authPatch);
  } catch (_) {}

  cachedPublicProfile = { ...(cachedPublicProfile || {}), uid, displayName, username: newUsername, photoURL };
  cachedPrivateProfile = {
    mobile: String(privateData?.mobile || '').trim().slice(0, 20),
    email: String(privateData?.email || currentUser.email || '').trim().slice(0, 120),
    dob: String(privateData?.dob || '').trim().slice(0, 16),
    classGrade: String(privateData?.classGrade || '').trim().slice(0, 40),
    targetExam: String(privateData?.targetExam || '').trim().slice(0, 50),
    schoolCoaching: String(privateData?.schoolCoaching || '').trim().slice(0, 100),
    bio: String(privateData?.bio || '').trim().slice(0, 200)
  };
  return { publicProfile: cachedPublicProfile, privateProfile: cachedPrivateProfile };
}

/* ============================================================================
   AI Usage Quota Enforcement (5/day for "free", modular for Pro plans)
   ============================================================================ */
async function getAiQuotaStatus(forceRefresh = false) {
  const today = getDailyKey();
  const thisMonth = getMonthlyKey();
  if (db && currentUser && forceRefresh) {
    try {
      const snap = await getDoc(doc(db, 'users', currentUser.uid));
      if (snap.exists()) {
        const d = snap.data();
        const info = getEffectivePlanInfo(d, currentUser);
        cachedPlan = info.plan;
        cachedPlanTier = info.planTier;
        cachedMonthlyAiLimit = info.isPro ? info.limit : 0;
        cachedPlanExpiresAt = info.expiresAtMs || 0;
        cachedAiUsage = {
          count: d.lastAiUsageDate === today ? Math.max(0, Number(d.aiUsageCount || 0)) : 0,
          date: today
        };
        cachedMonthlyAiUsage = {
          count: d.lastAiUsageMonth === thisMonth ? Math.max(0, Number(d.monthlyAiUsageCount || 0)) : 0,
          month: thisMonth
        };
      }
    } catch (_) {}
  }

  const info = getEffectivePlanInfo({
    plan: cachedPlan,
    planTier: cachedPlanTier,
    monthlyAiLimit: cachedMonthlyAiLimit,
    planExpiresAt: cachedPlanExpiresAt
  }, currentUser);

  if (info.unlimited) {
    return {
      loggedIn: true,
      plan: 'admin',
      planTier: 'admin',
      isPro: true,
      unlimited: true,
      period: 'unlimited',
      limit: Infinity,
      used: 0,
      remaining: Infinity,
      expiresAtMs: 0,
      date: today,
      month: thisMonth,
      exhausted: false
    };
  }

  const used = info.period === 'month'
    ? (cachedMonthlyAiUsage.month === thisMonth ? cachedMonthlyAiUsage.count : 0)
    : (cachedAiUsage.date === today ? cachedAiUsage.count : 0);
  const remaining = Math.max(0, info.limit - used);
  return {
    loggedIn: !!currentUser,
    plan: info.plan,
    planTier: info.planTier,
    isPro: info.isPro,
    unlimited: false,
    period: info.period,
    limit: info.limit,
    used,
    remaining,
    expiresAtMs: info.expiresAtMs,
    date: today,
    month: thisMonth,
    exhausted: used >= info.limit
  };
}

async function consumeAiCredit() {
  if (!currentUser) {
    return { allowed: false, reason: 'auth_required', remaining: 0, limit: FREE_DAILY_AI_LIMIT, period: 'day', plan: 'free', planTier: 'free' };
  }
  if (isAdminUser(currentUser)) {
    return { allowed: true, used: 0, remaining: Infinity, limit: Infinity, unlimited: true, period: 'unlimited', plan: 'admin', planTier: 'admin', isPro: true };
  }

  const today = getDailyKey();
  const thisMonth = getMonthlyKey();
  if (!db) {
    const info = getEffectivePlanInfo({
      plan: cachedPlan,
      planTier: cachedPlanTier,
      monthlyAiLimit: cachedMonthlyAiLimit,
      planExpiresAt: cachedPlanExpiresAt
    }, currentUser);
    return { allowed: false, reason: 'offline', remaining: 0, limit: info.limit, period: info.period, plan: info.plan, planTier: info.planTier };
  }

  const userRef = doc(db, 'users', currentUser.uid);
  try {
    const result = await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      const data = snap.exists() ? snap.data() : {};
      if (data.banned === true) {
        return { allowed: false, reason: 'banned', message: 'Your account has been suspended by the administrator.', used: 0, remaining: 0, limit: 0, period: 'day', plan: String(data.plan || 'free').toLowerCase(), planTier: 'free' };
      }

      const info = getEffectivePlanInfo(data, currentUser);
      if (info.isPro && info.period === 'month') {
        const curM = data.lastAiUsageMonth === thisMonth ? Math.max(0, Number(data.monthlyAiUsageCount || 0)) : 0;
        if (curM >= info.limit) {
          return { allowed: false, reason: 'limit_reached', used: curM, remaining: 0, limit: info.limit, period: 'month', plan: info.plan, planTier: info.planTier, isPro: true, expiresAtMs: info.expiresAtMs };
        }
        const nextM = curM + 1;
        tx.set(userRef, {
          monthlyAiUsageCount: nextM,
          lastAiUsageMonth: thisMonth,
          updatedAt: serverTimestamp()
        }, { merge: true });
        return { allowed: true, used: nextM, remaining: Math.max(0, info.limit - nextM), limit: info.limit, period: 'month', plan: info.plan, planTier: info.planTier, isPro: true, expiresAtMs: info.expiresAtMs };
      }

      const curD = data.lastAiUsageDate === today ? Math.max(0, Number(data.aiUsageCount || 0)) : 0;
      if (curD >= FREE_DAILY_AI_LIMIT) {
        return { allowed: false, reason: 'limit_reached', used: curD, remaining: 0, limit: FREE_DAILY_AI_LIMIT, period: 'day', plan: 'free', planTier: 'free', isPro: false };
      }
      const nextD = curD + 1;
      tx.set(userRef, {
        aiUsageCount: nextD,
        lastAiUsageDate: today,
        updatedAt: serverTimestamp()
      }, { merge: true });
      return { allowed: true, used: nextD, remaining: Math.max(0, FREE_DAILY_AI_LIMIT - nextD), limit: FREE_DAILY_AI_LIMIT, period: 'day', plan: 'free', planTier: 'free', isPro: false };
    });

    if (result.reason === 'banned') cachedBanned = true;
    cachedPlan = result.plan || 'free';
    cachedPlanTier = result.planTier || 'free';
    if (result.period === 'month') {
      cachedMonthlyAiLimit = result.limit || 0;
      cachedMonthlyAiUsage = { count: result.used, month: thisMonth };
    } else {
      cachedAiUsage = { count: result.used, date: today };
    }
    return result;
  } catch (err) {
    console.warn('AI quota check failed:', err?.code || err?.message);
    return { allowed: false, reason: 'error', message: 'Could not verify AI credits right now. Please try again.' };
  }
}

async function submitUpgradeRequest({ planTier, utr }) {
  if (!db || !currentUser) throw new Error('Please sign in first to submit an upgrade request.');
  const tier = PRO_PLANS[planTier];
  if (!tier) throw new Error('Please select a valid Pro plan.');
  const cleanUtr = String(utr || '').trim().replace(/\s+/g, '');
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(cleanUtr)) {
    throw new Error('Please enter a valid UPI Transaction ID / UTR (8–40 alphanumeric characters).');
  }
  const displayName = (cachedPublicProfile?.displayName || currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Learner')).slice(0, 60);
  const username = cachedPublicProfile?.username || '';
  const payload = {
    uid: currentUser.uid,
    displayName,
    username,
    email: currentUser.email || '',
    planTier: tier.tier,
    planLabel: tier.label,
    amount: tier.price,
    durationDays: tier.days,
    monthlyAiLimit: tier.monthlyAiLimit,
    utr: cleanUtr,
    upiId: UPI_ID,
    status: 'pending',
    createdAt: serverTimestamp()
  };
  const batch = writeBatch(db);
  const claimRef = doc(db, 'utrClaims', cleanUtr);
  const reqRef = doc(collection(db, 'upgradeRequests'));
  batch.set(claimRef, { uid: currentUser.uid, createdAt: serverTimestamp() });
  batch.set(reqRef, payload);
  await batch.commit();
  return { id: reqRef.id, ...payload, createdAt: new Date() };
}

/* ============================================================================
   Leaderboard Queries (Zero composite indexes required, Zero cron jobs!)
   ============================================================================ */
async function fetchLeaderboard(bucket = 'daily', maxCount = 50) {
  if (!db) return [];
  const now = new Date();
  let q;
  if (bucket === 'daily') {
    q = query(collection(db, 'publicProfiles'), where('lastDailyKey', '==', getDailyKey(now)), limit(100));
  } else if (bucket === 'weekly') {
    q = query(collection(db, 'publicProfiles'), where('lastWeeklyKey', '==', getWeeklyKey(now)), limit(100));
  } else if (bucket === 'monthly') {
    q = query(collection(db, 'publicProfiles'), where('lastMonthlyKey', '==', getMonthlyKey(now)), limit(100));
  } else {
    q = query(collection(db, 'publicProfiles'), orderBy('totalXP', 'desc'), limit(100));
  }

  const snap = await getDocs(q);
  const rows = [];
  snap.forEach((docSnap) => {
    const d = docSnap.data();
    const xp = getEffectiveBucketXP(d, bucket, now);
    const streak = getEffectiveStreak(d, now);
    rows.push({
      uid: docSnap.id,
      displayName: d.displayName || 'Learner',
      username: d.username || '',
      photoURL: d.photoURL || '',
      plan: String(d.plan || 'free').toLowerCase(),
      role: String(d.role || 'user').toLowerCase(),
      xp,
      totalXP: Math.max(0, Number(d.totalXP || 0)),
      streak,
      lastDailyKey: d.lastDailyKey || '',
      lastWeeklyKey: d.lastWeeklyKey || '',
      lastMonthlyKey: d.lastMonthlyKey || ''
    });
  });

  rows.sort((a, b) => (b.xp - a.xp) || (b.streak - a.streak) || (b.totalXP - a.totalXP));
  return rows.slice(0, maxCount);
}

/* ============================================================================
   Tamper-Proof Public Tier Lookup (publicProfiles/{uid} -> admin/premium/pro/free)
   ============================================================================ */
const _pubProfileCache = new Map(); // uid -> { data, ts }
const PUB_CACHE_TTL_MS = 60 * 1000;

function resolveUserTier(profile) {
  const role = String(profile?.role || '').toLowerCase();
  const plan = String(profile?.plan || 'free').toLowerCase();
  if (role === 'admin') return 'admin';
  if (plan === 'premium') return 'premium';
  if (plan === 'pro') return 'pro';
  return 'free';
}

async function fetchPublicProfilesMap(uids = []) {
  const out = {};
  if (!db || !Array.isArray(uids) || !uids.length) return out;
  const unique = Array.from(new Set(uids.filter(Boolean).map(String)));
  const now = Date.now();
  const toFetch = [];

  unique.forEach((uid) => {
    const hit = _pubProfileCache.get(uid);
    if (hit && (now - hit.ts) < PUB_CACHE_TTL_MS) {
      out[uid] = hit.data;
    } else {
      toFetch.push(uid);
    }
  });

  if (toFetch.length) {
    await Promise.all(toFetch.slice(0, 40).map(async (uid) => {
      try {
        const snap = await getDoc(doc(db, 'publicProfiles', uid));
        if (snap.exists()) {
          const data = snap.data();
          _pubProfileCache.set(uid, { data, ts: now });
          out[uid] = data;
        }
      } catch (_) {}
    }));
  }
  return out;
}

/* ============================================================================
   Community Feed CRUD (Posts, Image-Only Upload, Reactions, Comments, Reports)
   ============================================================================ */
const REACTION_KEYS = ['like', 'love', 'fire', 'bulb', 'clap'];

async function createPost({ text, imageFile }) {
  if (!db || !currentUser) throw new Error('Please sign in to post in the Community.');
  if (cachedBanned) throw new Error('Your account has been suspended and cannot post.');
  const cleanText = String(text || '').trim();
  if (!cleanText) throw new Error('Please write something to share.');
  if (cleanText.length > 300) throw new Error('Posts are limited to 300 characters.');

  let imageURL = '';
  if (imageFile) {
    const compressed = await compressImageFile(imageFile, { maxSide: 1080, maxChars: 295000, squareCrop: false });
    const randId = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(compressed.ext) ? compressed.ext : 'jpg';
    imageURL = await uploadCompressedImage(`posts/${currentUser.uid}/${randId}.${safeExt}`, compressed, 295000);
  }

  const authorName = (cachedPublicProfile?.displayName || currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Learner')).slice(0, 60);
  const authorUsername = cachedPublicProfile?.username || '';
  const authorPhoto = cachedPublicProfile?.photoURL || currentUser.photoURL || '';

  const docRef = await addDoc(collection(db, 'posts'), {
    authorUid: currentUser.uid,
    authorName,
    authorUsername,
    authorPhoto,
    text: cleanText,
    imageURL,
    reactionCounts: { like: 0, love: 0, fire: 0, bulb: 0, clap: 0 },
    commentCount: 0,
    reportCount: 0,
    createdAt: serverTimestamp()
  });

  return {
    id: docRef.id,
    authorUid: currentUser.uid,
    authorName,
    authorUsername,
    authorPhoto,
    text: cleanText,
    imageURL,
    reactionCounts: { like: 0, love: 0, fire: 0, bulb: 0, clap: 0 },
    commentCount: 0,
    reportCount: 0,
    createdAt: new Date()
  };
}

async function fetchPosts(maxCount = 30) {
  const res = await fetchPostsPage(maxCount, null);
  return res.posts;
}

async function fetchPostsPage(pageSize = 15, cursor = null) {
  if (!db) return { posts: [], lastDoc: null, hasMore: false };
  const safeSize = Math.max(1, Math.min(50, Number(pageSize) || 15));
  const constraints = [orderBy('createdAt', 'desc')];
  if (cursor) constraints.push(startAfter(cursor));
  constraints.push(limit(safeSize + 1));

  const q = query(collection(db, 'posts'), ...constraints);
  const snap = await getDocs(q);
  const hasMore = snap.docs.length > safeSize;
  const pageDocs = hasMore ? snap.docs.slice(0, safeSize) : snap.docs;
  const lastDoc = pageDocs.length ? pageDocs[pageDocs.length - 1] : null;
  const posts = pageDocs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      reactionCounts: {
        like: Number(data.reactionCounts?.like || 0),
        love: Number(data.reactionCounts?.love || 0),
        fire: Number(data.reactionCounts?.fire || 0),
        bulb: Number(data.reactionCounts?.bulb || 0),
        clap: Number(data.reactionCounts?.clap || 0)
      },
      commentCount: Number(data.commentCount || 0),
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date()
    };
  });
  return { posts, lastDoc, hasMore };
}

async function fetchMyReaction(postId) {
  if (!db || !currentUser || !postId) return null;
  try {
    const snap = await getDoc(doc(db, 'posts', postId, 'reactions', currentUser.uid));
    return snap.exists() ? (snap.data().type || null) : null;
  } catch (_) {
    return null;
  }
}

async function setPostReaction(postId, reactionType) {
  if (!db || !currentUser) throw new Error('Please sign in to react.');
  if (!REACTION_KEYS.includes(reactionType)) throw new Error('Invalid reaction.');

  const postRef = doc(db, 'posts', postId);
  const reactRef = doc(db, 'posts', postId, 'reactions', currentUser.uid);

  return await runTransaction(db, async (tx) => {
    const [pSnap, rSnap] = await Promise.all([tx.get(postRef), tx.get(reactRef)]);
    if (!pSnap.exists()) throw new Error('Post no longer exists.');
    const counts = {
      like: Number(pSnap.data().reactionCounts?.like || 0),
      love: Number(pSnap.data().reactionCounts?.love || 0),
      fire: Number(pSnap.data().reactionCounts?.fire || 0),
      bulb: Number(pSnap.data().reactionCounts?.bulb || 0),
      clap: Number(pSnap.data().reactionCounts?.clap || 0)
    };
    const prev = rSnap.exists() ? rSnap.data().type : null;
    let next = reactionType;

    if (prev === reactionType) {
      // Toggle off
      counts[prev] = Math.max(0, counts[prev] - 1);
      tx.delete(reactRef);
      next = null;
    } else {
      if (prev && counts[prev] !== undefined) counts[prev] = Math.max(0, counts[prev] - 1);
      counts[reactionType] = (counts[reactionType] || 0) + 1;
      tx.set(reactRef, { uid: currentUser.uid, type: reactionType, updatedAt: serverTimestamp() });
    }
    tx.update(postRef, { reactionCounts: counts });
    return { nextReaction: next, reactionCounts: counts };
  });
}

async function deletePost(postId) {
  if (!db || !currentUser) throw new Error('Please sign in.');
  await deleteDoc(doc(db, 'posts', postId));
  return true;
}

async function fetchComments(postId, maxCount = 50) {
  if (!db || !postId) return [];
  const q = query(collection(db, 'posts', postId, 'comments'), orderBy('createdAt', 'asc'), limit(maxCount));
  const snap = await getDocs(q);
  const out = [];
  snap.forEach((d) => {
    const data = d.data();
    out.push({
      id: d.id,
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date()
    });
  });
  return out;
}

async function addComment(postId, text) {
  if (!db || !currentUser) throw new Error('Please sign in to comment.');
  if (cachedBanned) throw new Error('Your account has been suspended and cannot comment.');
  const cleanText = String(text || '').trim();
  if (!cleanText) throw new Error('Write a comment first.');
  if (cleanText.length > 200) throw new Error('Comments are limited to 200 characters.');

  const authorName = (cachedPublicProfile?.displayName || currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Learner')).slice(0, 60);
  const authorUsername = cachedPublicProfile?.username || '';
  const authorPhoto = cachedPublicProfile?.photoURL || currentUser.photoURL || '';
  const pRef = doc(db, 'posts', postId);
  const cRef = doc(collection(db, 'posts', postId, 'comments'));

  await runTransaction(db, async (tx) => {
    const pSnap = await tx.get(pRef);
    if (!pSnap.exists()) throw new Error('Post no longer exists.');
    const curCount = Math.max(0, Number(pSnap.data().commentCount || 0));
    tx.set(cRef, {
      authorUid: currentUser.uid,
      authorName,
      authorUsername,
      authorPhoto,
      text: cleanText,
      createdAt: serverTimestamp()
    });
    tx.update(pRef, { commentCount: curCount + 1 });
  });

  return {
    id: cRef.id,
    authorUid: currentUser.uid,
    authorName,
    authorUsername,
    authorPhoto,
    text: cleanText,
    createdAt: new Date()
  };
}

async function deleteComment(postId, commentId) {
  if (!db || !currentUser) throw new Error('Please sign in.');
  const pRef = doc(db, 'posts', postId);
  const cRef = doc(db, 'posts', postId, 'comments', commentId);
  await runTransaction(db, async (tx) => {
    const [pSnap, cSnap] = await Promise.all([tx.get(pRef), tx.get(cRef)]);
    if (!cSnap.exists()) return;
    tx.delete(cRef);
    if (pSnap.exists()) {
      const cur = Math.max(0, Number(pSnap.data().commentCount || 0) - 1);
      tx.update(pRef, { commentCount: cur });
    }
  });
  return true;
}

async function reportPost(postId, reason = 'Inappropriate content') {
  if (!db || !currentUser) throw new Error('Please sign in to report posts.');
  const cleanReason = String(reason || 'Inappropriate content').trim().slice(0, 120) || 'Inappropriate content';
  const pRef = doc(db, 'posts', postId);
  const rRef = doc(db, 'posts', postId, 'reports', currentUser.uid);

  await runTransaction(db, async (tx) => {
    const [pSnap, rSnap] = await Promise.all([tx.get(pRef), tx.get(rRef)]);
    if (!pSnap.exists()) throw new Error('Post no longer exists.');
    if (pSnap.data().authorUid === currentUser.uid) {
      throw new Error('You cannot report your own post.');
    }
    if (rSnap.exists()) {
      throw new Error('You have already reported this post.');
    }
    const curReports = Math.max(0, Number(pSnap.data().reportCount || 0));
    tx.set(rRef, {
      reporterUid: currentUser.uid,
      reason: cleanReason,
      createdAt: serverTimestamp()
    });
    tx.update(pRef, { reportCount: curReports + 1 });
  });
  return true;
}

/* ============================================================================
   Shared Quiz AI Explanation Cache (aiExplanationCache/{cacheKey})
   - Text-based quiz doubts ONLY (never personal photo uploads)
   - Immutable create-only docs matching firestore.rules strictly
   ============================================================================ */
async function getCachedAiExplanation(cacheKey) {
  if (!db) return null;
  const cleanKey = String(cacheKey || '').trim().toLowerCase();
  if (!/^[a-z0-9_-]{8,140}$/.test(cleanKey)) return null;
  try {
    const snap = await getDoc(doc(db, 'aiExplanationCache', cleanKey));
    if (!snap.exists()) return null;
    const d = snap.data() || {};
    const explanation = typeof d.explanation === 'string' ? d.explanation.trim() : '';
    if (!explanation || explanation.length > 8000) return null;
    return {
      explanation,
      language: typeof d.language === 'string' ? d.language : 'hinglish',
      createdAt: d.createdAt?.toDate ? d.createdAt.toDate() : null
    };
  } catch (err) {
    console.warn('AI explanation cache read skipped:', err?.code || err?.message);
    return null;
  }
}

async function setCachedAiExplanation(cacheKey, explanation, language = 'hinglish') {
  if (!db || !currentUser || !isAdminUser(currentUser)) return false;
  const cleanKey = String(cacheKey || '').trim().toLowerCase();
  const cleanExp = String(explanation || '').trim();
  const cleanLang = String(language === 'english' ? 'english' : 'hinglish').slice(0, 32);
  if (!/^[a-z0-9_-]{8,140}$/.test(cleanKey)) return false;
  if (!cleanExp || cleanExp.length > 8000) return false;
  try {
    await setDoc(doc(db, 'aiExplanationCache', cleanKey), {
      explanation: cleanExp,
      language: cleanLang,
      createdAt: serverTimestamp()
    });
    return true;
  } catch (err) {
    // Non-blocking: already-exists, offline, or rule rejection must never break quiz UI
    if (err?.code !== 'already-exists' && err?.code !== 'permission-denied') {
      console.warn('AI explanation cache write skipped:', err?.code || err?.message);
    }
    return false;
  }
}

/* ============================================================================
   Global Announcement Banner (appConfig/announcement)
   ============================================================================ */
async function fetchAnnouncement() {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'announcement'));
    if (!snap.exists()) return null;
    const d = snap.data();
    if (!d.active || !String(d.text || '').trim()) return null;
    return {
      text: String(d.text || '').trim().slice(0, 220),
      type: ['info', 'brand', 'warn'].includes(d.type) ? d.type : 'brand',
      active: true,
      updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate() : null
    };
  } catch (err) {
    console.warn('Announcement fetch skipped:', err?.code || err?.message);
    return null;
  }
}

async function setAnnouncement({ text = '', type = 'brand', active = true }) {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');
  const cleanText = String(text || '').trim().slice(0, 220);
  await setDoc(doc(db, 'appConfig', 'announcement'), {
    text: cleanText,
    type: ['info', 'brand', 'warn'].includes(type) ? type : 'brand',
    active: !!(active && cleanText),
    updatedBy: 'admin',
    updatedAt: serverTimestamp()
  });
  return true;
}

/* ============================================================================
   Super Admin APIs (Protected by Firestore rules: email == ajjubhaibhonu@gmail.com)
   ============================================================================ */
async function adminFetchOverview() {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');

  const errors = [];
  const runSafe = async (label, promise) => {
    try {
      return await promise;
    } catch (err) {
      const code = err?.code || 'unknown';
      const msg = err?.message || String(err);
      console.error(`[Admin Query Failed] collection="${label}" code="${code}"`, err);
      errors.push({ collection: label, code, message: msg });
      return null;
    }
  };

  // Run each collection read independently so a single failure never crashes stats/lists
  const [usersSnap, pubSnap, postsSnap, reqSnap] = await Promise.all([
    runSafe('users', getDocs(query(collection(db, 'users'), limit(200)))),
    runSafe('publicProfiles', getDocs(query(collection(db, 'publicProfiles'), limit(200)))),
    runSafe('posts', getDocs(query(collection(db, 'posts'), limit(200)))),
    runSafe('upgradeRequests', getDocs(query(collection(db, 'upgradeRequests'), limit(100))))
  ]);

  const pubMap = {};
  if (pubSnap) {
    pubSnap.forEach(d => { pubMap[d.id] = d.data(); });
  }

  const users = [];
  const today = getDailyKey();
  const thisMonth = getMonthlyKey();
  if (usersSnap) {
    usersSnap.forEach(d => {
      const u = d.data() || {};
      const pub = pubMap[d.id] || {};
      const isAdm = (d.id === currentUser.uid && isAdminUser(currentUser)) || pub.role === 'admin';
      const info = getEffectivePlanInfo(u, isAdm ? { email: ADMIN_EMAIL } : null);
      const dailyUsed = u.lastAiUsageDate === today ? Math.max(0, Number(u.aiUsageCount || 0)) : 0;
      const monthlyUsed = u.lastAiUsageMonth === thisMonth ? Math.max(0, Number(u.monthlyAiUsageCount || 0)) : 0;
      users.push({
        uid: d.id,
        displayName: pub.displayName || u.displayName || 'Learner',
        username: pub.username || '',
        email: u.email || '',
        photoURL: pub.photoURL || u.photoURL || '',
        plan: info.plan,
        planTier: info.planTier,
        isPro: info.isPro,
        isAdmin: isAdm,
        unlimited: info.unlimited,
        monthlyAiLimit: info.isPro && !info.unlimited ? info.limit : 0,
        planExpiresAt: info.expiresAtMs || 0,
        expired: info.expired,
        aiUsed: info.isPro && !info.unlimited ? monthlyUsed : dailyUsed,
        aiLimit: info.unlimited ? Infinity : info.limit,
        aiPeriod: info.period,
        banned: u.banned === true,
        totalXP: Math.max(0, Number(pub.totalXP || u.dimagrush_v2?.totalXP || u.dimagrush_v2?.xp || 0)),
        streak: getEffectiveStreak(pub)
      });
    });
  }

  // Include publicProfiles whose users/{uid} doc might not exist or if `users` read failed
  Object.entries(pubMap).forEach(([uid, pub]) => {
    if (!users.some(x => x.uid === uid)) {
      const isAdm = pub.role === 'admin';
      const info = getEffectivePlanInfo(pub, isAdm ? { email: ADMIN_EMAIL } : null);
      users.push({
        uid,
        displayName: pub.displayName || 'Learner',
        username: pub.username || '',
        email: '',
        photoURL: pub.photoURL || '',
        plan: info.plan,
        planTier: info.planTier,
        isPro: info.isPro,
        isAdmin: isAdm,
        unlimited: info.unlimited,
        monthlyAiLimit: info.isPro && !info.unlimited ? info.limit : 0,
        planExpiresAt: info.expiresAtMs || 0,
        expired: info.expired,
        aiUsed: 0,
        aiLimit: info.unlimited ? Infinity : info.limit,
        aiPeriod: info.period,
        banned: false,
        totalXP: Math.max(0, Number(pub.totalXP || 0)),
        streak: getEffectiveStreak(pub)
      });
    }
  });

  const posts = [];
  let reportedCount = 0;
  if (postsSnap) {
    postsSnap.forEach(d => {
      const p = d.data() || {};
      const rCount = Number(p.reportCount || 0);
      if (rCount > 0) reportedCount += 1;
      posts.push({
        id: d.id,
        ...p,
        reportCount: rCount,
        commentCount: Number(p.commentCount || 0),
        createdAt: p.createdAt?.toDate ? p.createdAt.toDate() : new Date(0)
      });
    });
    posts.sort((a, b) => b.createdAt - a.createdAt);
  }

  const upgradeRequests = [];
  let pendingUpgrades = 0;
  if (reqSnap) {
    reqSnap.forEach(d => {
      const r = d.data() || {};
      const st = String(r.status || 'pending').toLowerCase();
      if (st === 'pending') pendingUpgrades += 1;
      upgradeRequests.push({
        id: d.id,
        ...r,
        status: st,
        createdAt: r.createdAt?.toDate ? r.createdAt.toDate() : new Date(0)
      });
    });
    upgradeRequests.sort((a, b) => {
      const ap = a.status === 'pending' ? 1 : 0;
      const bp = b.status === 'pending' ? 1 : 0;
      if (ap !== bp) return bp - ap;
      return b.createdAt - a.createdAt;
    });
  }

  return {
    stats: {
      totalUsers: usersSnap || pubSnap ? users.length : '—',
      totalPosts: postsSnap ? posts.length : '—',
      reportedPosts: postsSnap ? reportedCount : '—',
      pendingUpgrades: reqSnap ? pendingUpgrades : '—'
    },
    users: users.sort((a, b) => (b.banned - a.banned) || (b.totalXP - a.totalXP)),
    reportedPosts: posts.filter(p => p.reportCount > 0).sort((a, b) => b.reportCount - a.reportCount),
    upgradeRequests,
    allPosts: posts,
    errors,
    adminEmail: currentUser.email || '',
    emailVerified: !!currentUser.emailVerified
  };
}

async function adminFetchPostDetails(postId) {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');
  const errors = [];
  const runSafe = async (label, promise) => {
    try {
      return await promise;
    } catch (err) {
      const code = err?.code || 'unknown';
      console.error(`[Admin Query Failed] collection="${label}" code="${code}"`, err);
      errors.push({ collection: label, code, message: err?.message || String(err) });
      return null;
    }
  };
  const [repSnap, comSnap] = await Promise.all([
    runSafe(`posts/${postId}/reports`, getDocs(collection(db, 'posts', postId, 'reports'))),
    runSafe(`posts/${postId}/comments`, getDocs(query(collection(db, 'posts', postId, 'comments'), limit(50))))
  ]);
  const reports = [];
  if (repSnap) repSnap.forEach(d => reports.push({ id: d.id, ...d.data() }));
  const comments = [];
  if (comSnap) {
    comSnap.forEach(d => {
      const cd = d.data() || {};
      comments.push({ id: d.id, ...cd, _ts: cd.createdAt?.toMillis ? cd.createdAt.toMillis() : 0 });
    });
    comments.sort((a, b) => a._ts - b._ts);
  }
  return { reports, comments, errors };
}

async function adminUpdateUserPlan(uid, planOrTier) {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');
  const key = String(planOrTier || 'free').toLowerCase();
  const thisMonth = getMonthlyKey();

  if (PRO_PLANS[key]) {
    const meta = PRO_PLANS[key];
    let baseMs = Date.now();
    try {
      const existingSnap = await getDoc(doc(db, 'users', uid));
      if (existingSnap.exists()) {
        const curExp = parsePlanExpiryMs(existingSnap.data()?.planExpiresAt);
        if (curExp > baseMs) baseMs = curExp;
      }
    } catch (_) {}
    const expiresISO = new Date(baseMs + meta.days * 86400000).toISOString();

    await Promise.all([
      setDoc(doc(db, 'users', uid), {
        plan: 'pro',
        planTier: meta.tier,
        monthlyAiLimit: meta.monthlyAiLimit,
        planExpiresAt: expiresISO,
        monthlyAiUsageCount: 0,
        lastAiUsageMonth: thisMonth,
        updatedAt: serverTimestamp()
      }, { merge: true }),
      setDoc(doc(db, 'publicProfiles', uid), {
        uid,
        plan: 'pro',
        planTier: meta.tier,
        updatedAt: serverTimestamp()
      }, { merge: true })
    ]);

    _pubProfileCache.delete(uid);
    if (uid === currentUser.uid) {
      cachedPlan = 'pro';
      cachedPlanTier = meta.tier;
      cachedMonthlyAiLimit = meta.monthlyAiLimit;
      cachedPlanExpiresAt = Date.parse(expiresISO);
      cachedMonthlyAiUsage = { count: 0, month: thisMonth };
      if (cachedPublicProfile) {
        Object.assign(cachedPublicProfile, { plan: 'pro', planTier: meta.tier });
      }
    }
    return { plan: 'pro', planTier: meta.tier, monthlyAiLimit: meta.monthlyAiLimit, planExpiresAt: expiresISO };
  }

  const cleanPlan = key === 'premium' ? 'premium' : key === 'pro' ? 'pro' : 'free';
  const monthlyLim = cleanPlan === 'premium' ? 500 : cleanPlan === 'pro' ? 150 : 0;
  const expVal = cleanPlan === 'free' ? null : new Date(Date.now() + 30 * 86400000).toISOString();
  const tierVal = cleanPlan === 'premium' ? 'yearly' : cleanPlan === 'pro' ? 'monthly' : 'free';

  await Promise.all([
    setDoc(doc(db, 'users', uid), {
      plan: cleanPlan,
      planTier: tierVal,
      monthlyAiLimit: monthlyLim,
      planExpiresAt: expVal,
      updatedAt: serverTimestamp()
    }, { merge: true }),
    setDoc(doc(db, 'publicProfiles', uid), {
      uid,
      plan: cleanPlan,
      planTier: tierVal,
      updatedAt: serverTimestamp()
    }, { merge: true })
  ]);
  _pubProfileCache.delete(uid);
  if (uid === currentUser.uid) {
    cachedPlan = cleanPlan;
    cachedPlanTier = tierVal;
    cachedMonthlyAiLimit = monthlyLim;
    cachedPlanExpiresAt = expVal ? Date.parse(expVal) : 0;
    if (cachedPublicProfile) {
      Object.assign(cachedPublicProfile, { plan: cleanPlan, planTier: tierVal, monthlyAiLimit: monthlyLim, planExpiresAt: expVal });
    }
  }
  return { plan: cleanPlan, planTier: tierVal, monthlyAiLimit: monthlyLim, planExpiresAt: expVal };
}

async function adminApproveUpgradeRequest(reqId, uid, planTier) {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');
  const tierKey = String(planTier || '').toLowerCase();
  const tier = PRO_PLANS[tierKey];
  if (!tier) throw new Error('Invalid Pro plan tier.');
  const reqRef = doc(db, 'upgradeRequests', reqId);
  const reqSnap = await getDoc(reqRef);
  if (!reqSnap.exists()) throw new Error('Upgrade request not found.');
  const reqData = reqSnap.data() || {};
  if (reqData.status !== 'pending') throw new Error(`Request is already ${reqData.status || 'processed'}.`);
  if (reqData.uid !== uid) throw new Error('Request UID mismatch.');
  if (reqData.planTier !== tier.tier || Number(reqData.amount) !== tier.price) {
    throw new Error('Request plan/amount mismatch against server pricing.');
  }
  const res = await adminUpdateUserPlan(uid, tier.tier);
  await setDoc(reqRef, {
    status: 'approved',
    reviewedBy: currentUser.email || '',
    reviewedAt: serverTimestamp(),
    activatedExpiresAt: res.planExpiresAt
  }, { merge: true });
  return res;
}

async function adminRejectUpgradeRequest(reqId) {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');
  await setDoc(doc(db, 'upgradeRequests', reqId), {
    status: 'rejected',
    reviewedBy: currentUser.email || '',
    reviewedAt: serverTimestamp()
  }, { merge: true });
  return true;
}

async function adminResetUserAiCredits(uid) {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');
  const today = getDailyKey();
  const thisMonth = getMonthlyKey();
  await setDoc(doc(db, 'users', uid), {
    aiUsageCount: 0,
    lastAiUsageDate: today,
    monthlyAiUsageCount: 0,
    lastAiUsageMonth: thisMonth,
    updatedAt: serverTimestamp()
  }, { merge: true });
  if (uid === currentUser.uid) {
    cachedAiUsage = { count: 0, date: today };
    cachedMonthlyAiUsage = { count: 0, month: thisMonth };
  }
  return true;
}

async function adminSetUserBanned(uid, banned) {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');
  await setDoc(doc(db, 'users', uid), {
    banned: !!banned,
    updatedAt: serverTimestamp()
  }, { merge: true });
  return !!banned;
}

async function adminDeletePost(postId) {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');
  await deleteDoc(doc(db, 'posts', postId));
  return true;
}

async function adminDeleteComment(postId, commentId) {
  if (!db || !isAdminUser(currentUser)) throw new Error('Admin access required.');
  await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
  try {
    const pRef = doc(db, 'posts', postId);
    await runTransaction(db, async (tx) => {
      const pSnap = await tx.get(pRef);
      if (!pSnap.exists()) return;
      const cur = Math.max(0, Number(pSnap.data().commentCount || 0) - 1);
      tx.update(pRef, { commentCount: cur });
    });
  } catch (_) {}
  return true;
}

/* ============================================================================
   DPDP Act Self-Service Account Deletion & Re-authentication
   Deletes users/{uid}, publicProfiles/{uid}, privateProfiles/{uid}, owned
   usernames/{username}, and Firebase Auth account safely.
   ============================================================================ */
function getAuthProviderIds() {
  if (!currentUser || !Array.isArray(currentUser.providerData)) return [];
  return currentUser.providerData.map((p) => String(p?.providerId || '')).filter(Boolean);
}

function needsRecentLogin(maxAgeMs = 4 * 60 * 1000) {
  if (!currentUser) return false;
  const lastSignInStr = currentUser.metadata?.lastSignInTime || '';
  if (!lastSignInStr) return false;
  const lastMs = Date.parse(lastSignInStr);
  if (!Number.isFinite(lastMs)) return false;
  return (Date.now() - lastMs) > maxAgeMs;
}

async function reauthenticateCurrentUser(password = '') {
  if (!auth || !currentUser) throw new Error('No signed-in user to re-authenticate.');
  const providers = getAuthProviderIds();
  if (providers.includes('google.com')) {
    await reauthenticateWithPopup(currentUser, googleProvider);
    return true;
  }
  if (providers.includes('password') || currentUser.email) {
    if (!password) {
      const err = new Error('Please enter your current password to confirm deletion.');
      err.code = 'auth/password-required';
      throw err;
    }
    const cred = EmailAuthProvider.credential(currentUser.email, password);
    await reauthenticateWithCredential(currentUser, cred);
    return true;
  }
  throw new Error('Please sign out and sign in again to verify your identity.');
}

async function deleteDocIfAllowed(docRef) {
  try {
    await deleteDoc(docRef);
  } catch (err) {
    if (err?.code === 'not-found') return;
    throw err;
  }
}

async function deleteAccountAndData() {
  if (!auth || !db || !currentUser) throw new Error('Please sign in first to delete your account.');
  if (cachedBanned) {
    throw new Error('Suspended accounts cannot be self-deleted. Email ajjubhaibhonu@gmail.com to request manual DPDP data deletion.');
  }
  // Check recent-login freshness BEFORE deleting Firestore records so we never orphan Auth accounts
  if (needsRecentLogin()) {
    const err = new Error('For your security, please re-authenticate before deleting your account.');
    err.code = 'auth/requires-recent-login';
    throw err;
  }

  const user = currentUser;
  const uid = user.uid;
  if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
  pendingSave = null;

  // 1. Identify any owned username(s) from publicProfiles/{uid}
  const usernamesToDelete = new Set();
  const cachedHandle = sanitizeUsername(cachedPublicProfile?.username || '');
  if (isValidUsername(cachedHandle)) usernamesToDelete.add(cachedHandle);

  try {
    const pubSnap = await getDoc(doc(db, 'publicProfiles', uid));
    if (pubSnap.exists()) {
      const pubHandle = sanitizeUsername(pubSnap.data()?.username || '');
      if (isValidUsername(pubHandle)) usernamesToDelete.add(pubHandle);
    }
  } catch (_) {}

  // 2. Delete owned usernames/{username} first (while users/{uid} still exists for rules check)
  for (const uname of usernamesToDelete) {
    const uRef = doc(db, 'usernames', uname);
    try {
      const uSnap = await getDoc(uRef);
      if (uSnap.exists() && uSnap.data()?.uid === uid) {
        await deleteDoc(uRef);
      }
    } catch (err) {
      if (err?.code !== 'not-found' && err?.code !== 'permission-denied') throw err;
    }
  }

  // 3. Delete privateProfiles/{uid}, publicProfiles/{uid}, and users/{uid}
  await deleteDocIfAllowed(doc(db, 'privateProfiles', uid));
  await deleteDocIfAllowed(doc(db, 'publicProfiles', uid));
  await deleteDocIfAllowed(doc(db, 'users', uid));

  // 4. Delete Firebase Auth account
  await deleteUser(user);

  // 5. Clear in-memory caches and per-UID localStorage slot
  _pubProfileCache.delete(uid);
  cachedPublicProfile = null;
  cachedPrivateProfile = null;
  cachedPlan = 'free';
  cachedPlanTier = 'free';
  cachedMonthlyAiLimit = 0;
  cachedPlanExpiresAt = 0;
  cachedBanned = false;
  cachedAiUsage = { count: 0, date: getDailyKey() };
  cachedMonthlyAiUsage = { count: 0, month: getMonthlyKey() };
  currentUser = null;
  try {
    localStorage.removeItem(`dimagrush_save_${uid}`);
    localStorage.removeItem('dimagrush_last_uid');
  } catch (_) {}
  setSyncState('guest');
  return true;
}

/* ============================================================================
   Initialize & Export API on window.DimagRushFirebase
   ============================================================================ */
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });

  // Explicitly persist login across tab closes & standalone PWA relaunches
  let authHydrated = false;
  const authPersistenceReady = setPersistence(auth, browserLocalPersistence).catch((err) => {
    console.warn('Auth persistence setup note:', err?.code || err?.message);
  });

  // Complete any pending Google redirect login (used on mobile standalone PWAs)
  getRedirectResult(auth).then((res) => {
    if (res && res.user) {
      window.__dimagRushAuthInProgress = false;
    }
  }).catch((err) => {
    window.__dimagRushAuthInProgress = false;
    if (err && err.code && err.code !== 'auth/no-current-user') {
      console.warn('Redirect sign-in note:', err?.code || err?.message);
    }
  });

  const isStandalonePWA = () => {
    try {
      return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    } catch (_) { return false; }
  };

  window.DimagRushFirebase = {
    isAvailable: true,
    isAuthHydrated: () => authHydrated,
    ADMIN_EMAIL,
    isAdminUser,
    isBanned: () => cachedBanned,
    AI_PLAN_LIMITS,
    PRO_PLANS,
    FREE_DAILY_AI_LIMIT,
    UPI_ID,
    buildUpiUri,
    getEffectivePlanInfo,
    parsePlanExpiryMs,
    getAiDailyLimit,
    getDailyKey,
    getWeeklyKey,
    getMonthlyKey,
    normalizeXpBuckets,
    getEffectiveBucketXP,
    getEffectiveStreak,
    sanitizeUsername,
    isValidUsername,
    validateImageFile,
    compressImageFile,
    getCurrentUser: () => currentUser,
    getSyncState: () => syncState,
    getCachedPublicProfile: () => cachedPublicProfile,
    getCachedPrivateProfile: () => cachedPrivateProfile,
    getPlan: () => cachedPlan,
    getPlanInfo: () => getEffectivePlanInfo({
      plan: cachedPlan,
      planTier: cachedPlanTier,
      monthlyAiLimit: cachedMonthlyAiLimit,
      planExpiresAt: cachedPlanExpiresAt
    }, currentUser),
    formatAuthError,
    async signInWithGoogle() {
      await authPersistenceReady;
      window.__dimagRushAuthInProgress = true;
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        window.__dimagRushAuthInProgress = false;
        return cred.user;
      } catch (err) {
        const code = err?.code || '';
        const shouldRedirect =
          code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          (isStandalonePWA() && (code === 'auth/internal-error' || code === 'auth/web-storage-unsupported'));
        if (shouldRedirect) {
          await signInWithRedirect(auth, googleProvider);
          return null;
        }
        window.__dimagRushAuthInProgress = false;
        throw err;
      }
    },
    async signInEmail(email, password) {
      await authPersistenceReady;
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return cred.user;
    },
    async signUpEmail(name, email, password) {
      await authPersistenceReady;
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const trimmed = (name || '').trim();
      if (trimmed) {
        try { await updateProfile(cred.user, { displayName: trimmed }); } catch (_) {}
      }
      return cred.user;
    },
    async signOutUser() {
      if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
      if (pendingSave && currentUser) {
        const p = pendingSave;
        pendingSave = null;
        try { await flushSaveNow(p.user, p.data); } catch (_) {}
      }
      pendingSave = null;
      cachedPublicProfile = null;
      cachedPrivateProfile = null;
      cachedPlan = 'free';
      cachedPlanTier = 'free';
      cachedMonthlyAiLimit = 0;
      cachedPlanExpiresAt = 0;
      cachedBanned = false;
      cachedAiUsage = { count: 0, date: getDailyKey() };
      cachedMonthlyAiUsage = { count: 0, month: getMonthlyKey() };
      await signOut(auth);
      setSyncState('guest');
    },
    loadUserProgress: loadCloudDoc,
    saveUserProgress: (data, immediate = false) => queueSave(data, immediate),
    syncNow: () => {
      const data = typeof window.__getDimagRushSave === 'function' ? window.__getDimagRushSave() : null;
      return (currentUser && data) ? flushSaveNow(currentUser, data) : Promise.resolve(false);
    },
    // Profiles & Privacy
    loadPublicProfile,
    loadOwnPrivateProfile,
    fetchPublicProfilesMap,
    resolveUserTier,
    checkUsernameAvailable,
    saveFullProfile,
    syncPublicProfileSnapshot: (data) => syncPublicProfileSnapshot(currentUser, data),
    // AI Quota & Upgrades
    getAiQuotaStatus,
    consumeAiCredit,
    getCachedAiExplanation,
    setCachedAiExplanation,
    submitUpgradeRequest,
    // Leaderboard & Community
    fetchLeaderboard,
    createPost,
    fetchPosts,
    fetchPostsPage,
    fetchMyReaction,
    setPostReaction,
    deletePost,
    fetchComments,
    addComment,
    deleteComment,
    reportPost,
    // Account Deletion & Re-authentication (DPDP Act)
    getAuthProviderIds,
    needsRecentLogin,
    reauthenticateCurrentUser,
    deleteAccountAndData,
    // Announcements & Admin
    fetchAnnouncement,
    setAnnouncement,
    adminFetchOverview,
    adminFetchPostDetails,
    adminUpdateUserPlan,
    adminApproveUpgradeRequest,
    adminRejectUpgradeRequest,
    adminResetUserAiCredits,
    adminSetUserBanned,
    adminDeletePost,
    adminDeleteComment,
    async saveUserMeta(fields = {}) {
      if (!db || !currentUser) return false;
      const safe = {};
      if ('pushSubscription' in fields) {
        safe.pushSubscription = fields.pushSubscription ? JSON.stringify(fields.pushSubscription).slice(0, 4000) : null;
      }
      if (typeof fields.studyRemindersEnabled === 'boolean') {
        safe.studyRemindersEnabled = fields.studyRemindersEnabled;
      }
      if (fields.welcomeEmailSent === true) {
        safe.welcomeEmailSent = true;
        safe.welcomeEmailSentAt = serverTimestamp();
      }
      if (!Object.keys(safe).length) return false;
      safe.updatedAt = serverTimestamp();
      try {
        await setDoc(doc(db, 'users', currentUser.uid), safe, { merge: true });
        return true;
      } catch (err) {
        console.warn('saveUserMeta note:', err?.code || err?.message);
        return false;
      }
    }
  };

  authPersistenceReady.finally(() => {
    onAuthStateChanged(auth, async (user) => {
      // Clear pending timers/cache only when switching identities or signing out
      if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
      pendingSave = null;
      cachedPublicProfile = null;
      cachedPrivateProfile = null;
      cachedPlan = 'free';
      cachedPlanTier = 'free';
      cachedMonthlyAiLimit = 0;
      cachedPlanExpiresAt = 0;
      cachedBanned = false;
      cachedAiUsage = { count: 0, date: getDailyKey() };
      cachedMonthlyAiUsage = { count: 0, month: getMonthlyKey() };

      currentUser = user || null;
      if (!currentUser) {
        authHydrated = true;
        setSyncState('guest');
        if (typeof window.__onDimagRushAuth === 'function') {
          window.__onDimagRushAuth(null, null, null, false);
        }
        return;
      }
      setSyncState('syncing');
      let cloudData = null;
      let pubData = null;
      let loadFailed = false;
      try {
        cloudData = await loadCloudDoc(currentUser.uid);
        if (cloudData) {
          const today = getDailyKey();
          const thisMonth = getMonthlyKey();
          const info = getEffectivePlanInfo(cloudData, currentUser);
          cachedPlan = info.plan;
          cachedPlanTier = info.planTier;
          cachedMonthlyAiLimit = info.isPro && !info.unlimited ? info.limit : 0;
          cachedPlanExpiresAt = info.expiresAtMs || 0;
          cachedBanned = cloudData.banned === true;
          cachedAiUsage = {
            count: cloudData.lastAiUsageDate === today ? Math.max(0, Number(cloudData.aiUsageCount || 0)) : 0,
            date: today
          };
          cachedMonthlyAiUsage = {
            count: cloudData.lastAiUsageMonth === thisMonth ? Math.max(0, Number(cloudData.monthlyAiUsageCount || 0)) : 0,
            month: thisMonth
          };
        } else if (isAdminUser(currentUser)) {
          cachedPlan = 'admin';
          cachedPlanTier = 'admin';
        }
        // CRITICAL: Seed ONLY from this exact user's own cloud save (never previous UID/guest!)
        pubData = await ensureDefaultPublicProfile(currentUser, cloudData?.dimagrush_v2 || null);
      } catch (err) {
        loadFailed = true;
        console.warn('Could not fetch cloud save:', err?.code || err?.message || err);
        setSyncState('offline');
      }
      authHydrated = true;
      if (typeof window.__onDimagRushAuth === 'function') {
        await window.__onDimagRushAuth(currentUser, cloudData, pubData, loadFailed);
      }
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && pendingSave && currentUser) {
      flushSaveNow(pendingSave.user, pendingSave.data);
    }
  });
} catch (err) {
  console.warn('Firebase init skipped (Guest mode active):', err?.message || err);
  window.DimagRushFirebase = {
    isAvailable: false,
    isAuthHydrated: () => true,
    ADMIN_EMAIL,
    isAdminUser: () => false,
    isBanned: () => false,
    AI_PLAN_LIMITS,
    PRO_PLANS,
    FREE_DAILY_AI_LIMIT,
    UPI_ID,
    buildUpiUri,
    getEffectivePlanInfo,
    parsePlanExpiryMs,
    getAiDailyLimit,
    getDailyKey,
    getWeeklyKey,
    getMonthlyKey,
    normalizeXpBuckets,
    getEffectiveBucketXP,
    getEffectiveStreak,
    sanitizeUsername,
    isValidUsername,
    validateImageFile,
    compressImageFile,
    getCurrentUser: () => null,
    getSyncState: () => 'guest',
    getCachedPublicProfile: () => null,
    getCachedPrivateProfile: () => null,
    fetchPublicProfilesMap: async () => ({}),
    resolveUserTier: () => 'free',
    getPlan: () => 'free',
    getPlanInfo: () => getEffectivePlanInfo({ plan: 'free' }, null),
    getAiQuotaStatus: async () => ({ loggedIn: false, plan: 'free', planTier: 'free', isPro: false, unlimited: false, period: 'day', limit: FREE_DAILY_AI_LIMIT, used: 0, remaining: 0, exhausted: false }),
    consumeAiCredit: async () => ({ allowed: false, reason: 'auth_required', remaining: 0, limit: FREE_DAILY_AI_LIMIT, period: 'day', plan: 'free', planTier: 'free' }),
    submitUpgradeRequest: async () => { throw new Error('Please connect online and sign in to request an upgrade.'); },
    fetchAnnouncement: async () => null,
    getCachedAiExplanation: async () => null,
    setCachedAiExplanation: async () => false,
    fetchPostsPage: async () => ({ posts: [], lastDoc: null, hasMore: false }),
    getAuthProviderIds: () => [],
    needsRecentLogin: () => false,
    reauthenticateCurrentUser: async () => { throw new Error('Please connect online to re-authenticate.'); },
    deleteAccountAndData: async () => { throw new Error('Please connect online to delete your account.'); },
    saveUserMeta: async () => false,
    formatAuthError
  };
  if (typeof window.__onDimagRushAuth === 'function') {
    window.__onDimagRushAuth(null, null, null, true);
  }
}
