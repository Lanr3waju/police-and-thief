/**
 * Police & Thief PWA Offline & Install Manager:
 * - Registers Offline Service Worker (caches entire Solo game, 3D engine, audio & icons!)
 * - Captures native Android/Desktop `beforeinstallprompt` + detects iOS Safari "Add to Home Screen"
 * - Tracks real installs (`appinstalled` + first standalone app launch) into Supabase `police_thief_installs`
 * - Monitors live online/offline connectivity and flushes queued install/score telemetry on reconnect!
 */

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://cgenmautiemempnkrrrf.supabase.co';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_Al-Bh3ZMfSWr48aBZukerg_hLmJXey2';

const INSTALL_DISMISSED_KEY = 'pat_pwa_prompt_dismissed_v1';
const PENDING_INSTALL_KEY = 'pat_pending_install_track_v1';
const STANDALONE_LOGGED_SESSION_KEY = 'pat_standalone_logged_sess_v1';

export class PWAManager {
  constructor({ getVisitorId, getProfile, getClientInfo, onNetworkChange, onInstallReady } = {}) {
    this.getVisitorId = getVisitorId || (() => localStorage.getItem('pat_visitor_id_v1') || 'anon');
    this.getProfile = getProfile || (() => null);
    this.getClientInfo = getClientInfo || (() => ({}));
    this.onNetworkChange = onNetworkChange || (() => {});
    this.onInstallReady = onInstallReady || (() => {});

    this.deferredPrompt = null;
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
    this.installed = this.isStandalone();

    this._init();
  }

  isStandalone() {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true ||
      new URLSearchParams(window.location.search).get('source') === 'pwa'
    );
  }

  isIOS() {
    if (typeof navigator === 'undefined') return false;
    return /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  }

  isAndroid() {
    if (typeof navigator === 'undefined') return false;
    return /Android/i.test(navigator.userAgent || '');
  }

  getPlatformLabel() {
    if (this.isIOS()) return 'iOS Home Screen';
    if (this.isAndroid()) return 'Android PWA';
    return 'Desktop PWA';
  }

  canPromptInstall() {
    if (this.installed) return false;
    return Boolean(this.deferredPrompt) || this.isIOS();
  }

  wasDismissedRecently() {
    const ts = Number(localStorage.getItem(INSTALL_DISMISSED_KEY) || '0');
    return ts > 0 && Date.now() - ts < 1000 * 60 * 60 * 24 * 3; // Re-prompt gently after 3 days
  }

  dismissPrompt() {
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
    } catch {}
  }

  _init() {
    // 1. Register Offline-First Service Worker (handles both pre-load and post-load module boot!)
    if ('serviceWorker' in navigator) {
      const regSw = () => {
        navigator.serviceWorker
          .register('/sw.js', { scope: '/' })
          .then((reg) => {
            reg.update?.().catch(() => {});
          })
          .catch(() => {});
      };
      if (document.readyState === 'complete') regSw();
      else window.addEventListener('load', regSw);
    }

    // 2. Capture Android/Chrome/Edge native install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.onInstallReady({ native: true, ios: false, installed: this.installed });
    });

    // 3. Track real native PWA installation!
    window.addEventListener('appinstalled', () => {
      this.installed = true;
      this.deferredPrompt = null;
      this.trackInstall('appinstalled');
      this.onInstallReady({ native: false, ios: false, installed: true });
    });

    // 4. Track standalone app launch (captures iOS "Add to Home Screen" installs + repeat offline/app opens!)
    if (this.isStandalone() && !sessionStorage.getItem(STANDALONE_LOGGED_SESSION_KEY)) {
      sessionStorage.setItem(STANDALONE_LOGGED_SESSION_KEY, '1');
      setTimeout(() => this.trackInstall('standalone_launch'), 1200);
    }

    // 5. Monitor live online/offline status & flush queued install pings automatically
    window.addEventListener('online', () => {
      this.isOnline = true;
      this._flushPendingInstall();
      this.onNetworkChange(true);
    });
    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.onNetworkChange(false);
    });

    if (this.isOnline) {
      setTimeout(() => this._flushPendingInstall(), 2200);
    }

    // Notify UI immediately if iOS Safari (eligible for 2-step Home Screen guide)
    if (this.isIOS() && !this.installed) {
      setTimeout(() => {
        this.onInstallReady({ native: false, ios: true, installed: false });
      }, 600);
    }
  }

  async triggerInstall() {
    if (this.installed) return { ok: true, status: 'already_installed' };
    if (this.deferredPrompt) {
      try {
        this.deferredPrompt.prompt();
        const choice = await this.deferredPrompt.userChoice;
        this.deferredPrompt = null;
        if (choice?.outcome === 'accepted') {
          this.installed = true;
          this.trackInstall('appinstalled');
          this.onInstallReady({ native: false, ios: false, installed: true });
          return { ok: true, status: 'accepted' };
        }
        return { ok: false, status: 'dismissed' };
      } catch {
        return { ok: false, status: 'error' };
      }
    }
    if (this.isIOS()) {
      return { ok: true, status: 'show_ios_guide' };
    }
    return { ok: false, status: 'show_manual_guide' };
  }

  async trackInstall(source = 'appinstalled') {
    const profile = this.getProfile() || {};
    const info = this.getClientInfo() || {};
    const payload = {
      p_visitor_id: this.getVisitorId(),
      p_player_id: profile.id || null,
      p_username: profile.username || null,
      p_country_code: profile.country_code || 'NG',
      p_platform: this.getPlatformLabel(),
      p_device_type: info.deviceType || (this.isIOS() ? 'Mobile iOS' : this.isAndroid() ? 'Mobile Android' : 'Desktop'),
      p_os_name: info.osName || (this.isIOS() ? 'iOS' : this.isAndroid() ? 'Android' : 'Desktop'),
      p_browser_name: info.browserName || 'Browser',
      p_install_source: source,
    };

    if (!navigator.onLine) {
      try {
        localStorage.setItem(PENDING_INSTALL_KEY, JSON.stringify(payload));
      } catch {}
      return { ok: false, queued: true };
    }

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/pt_track_install`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        try {
          localStorage.removeItem(PENDING_INSTALL_KEY);
        } catch {}
        return await res.json();
      }
    } catch {
      try {
        localStorage.setItem(PENDING_INSTALL_KEY, JSON.stringify(payload));
      } catch {}
    }
    return { ok: false, queued: true };
  }

  async _flushPendingInstall() {
    if (!navigator.onLine) return;
    try {
      const raw = localStorage.getItem(PENDING_INSTALL_KEY);
      if (!raw) return;
      const payload = JSON.parse(raw);
      const profile = this.getProfile() || {};
      if (profile.username && !payload.p_username) {
        payload.p_username = profile.username;
        payload.p_player_id = profile.id || null;
      }
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/pt_track_install`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) localStorage.removeItem(PENDING_INSTALL_KEY);
    } catch {}
  }
}
