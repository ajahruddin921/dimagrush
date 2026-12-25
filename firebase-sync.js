/* ============================================================================
   DimagRush — Firebase Auth & Cloud Firestore Sync (Web Modular SDK v10.12.2)
   Loaded as ES module via CDN. Guest mode stays 100% functional offline even
   if Firebase CDN or network is unavailable.
   ============================================================================ */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyAu0ZAt04XAZ8LIUM5KcdQd8h1naKVT9Sw",
  authDomain: "dimagrush.firebaseapp.com",
  projectId: "dimagrush",
  storageBucket: "dimagrush.firebasestorage.app",
  messagingSenderId: "920501178898",
  appId: "1:920501178898:web:a76677e12eb83b2394becb",
  measurementId: "G-1SJ7SPEMEE"
};

let app = null;
let auth = null;
let db = null;
let googleProvider = null;
let currentUser = null;
let syncState = 'guest'; // 'guest' | 'syncing' | 'synced' | 'offline'
let debounceTimer = null;
let pendingSave = null;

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
    default:
      return (err && err.message) ? err.message.replace(/^Firebase:\s*/i, '') : 'Sign-in failed. Please try again.';
  }
}

function cleanProgress(raw) {
  const copy = JSON.parse(JSON.stringify(raw || {}));
  delete copy.demoUser;
  return copy;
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
    const medium = clean.medium === 'hi' ? 'hi' : 'en';
    await setDoc(doc(db, 'users', user.uid), {
      dimagrush_v2: clean,
      dimagrush_medium: medium,
      email: user.email || '',
      displayName: user.displayName || '',
      photoURL: user.photoURL || '',
      updatedAt: serverTimestamp()
    }, { merge: true });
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

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });

  window.DimagRushFirebase = {
    isAvailable: true,
    getCurrentUser: () => currentUser,
    getSyncState: () => syncState,
    formatAuthError,
    async signInWithGoogle() {
      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    },
    async signInEmail(email, password) {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return cred.user;
    },
    async signUpEmail(name, email, password) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const trimmed = (name || '').trim();
      if (trimmed) {
        try { await updateProfile(cred.user, { displayName: trimmed }); } catch (_) {}
      }
      return cred.user;
    },
    async signOutUser() {
      if (pendingSave && currentUser) {
        try { await flushSaveNow(pendingSave.user, pendingSave.data); } catch (_) {}
      }
      await signOut(auth);
      setSyncState('guest');
    },
    loadUserProgress: loadCloudDoc,
    saveUserProgress: (data, immediate = false) => queueSave(data, immediate),
    syncNow: () => {
      const data = typeof window.__getDimagRushSave === 'function' ? window.__getDimagRushSave() : null;
      return (currentUser && data) ? flushSaveNow(currentUser, data) : Promise.resolve(false);
    }
  };

  onAuthStateChanged(auth, async (user) => {
    currentUser = user || null;
    if (!currentUser) {
      setSyncState('guest');
      if (typeof window.__onDimagRushAuth === 'function') {
        window.__onDimagRushAuth(null, null);
      }
      return;
    }
    setSyncState('syncing');
    let cloudData = null;
    try {
      cloudData = await loadCloudDoc(currentUser.uid);
    } catch (err) {
      console.warn('Could not fetch cloud save:', err?.code || err?.message || err);
      setSyncState('offline');
    }
    if (typeof window.__onDimagRushAuth === 'function') {
      await window.__onDimagRushAuth(currentUser, cloudData);
    }
  });

  // Flush any pending save when user switches tab/closes page
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && pendingSave && currentUser) {
      flushSaveNow(pendingSave.user, pendingSave.data);
    }
  });
} catch (err) {
  console.warn('Firebase init skipped (Guest mode active):', err?.message || err);
  window.DimagRushFirebase = {
    isAvailable: false,
    getCurrentUser: () => null,
    getSyncState: () => 'guest',
    formatAuthError
  };
}
