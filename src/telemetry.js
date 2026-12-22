const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://cgenmautiemempnkrrrf.supabase.co';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_Al-Bh3ZMfSWr48aBZukerg_hLmJXey2';

const VISITOR_STORAGE_KEY = 'pat_visitor_id_v1';

function getOrCreateVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(VISITOR_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function detectClientInfo() {
  const ua = navigator.userAgent || '';
  const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua));
  const isMobile = !isTablet && /Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);

  let osName = 'Other';
  if (/Android/i.test(ua)) osName = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua))) osName = 'iOS';
  else if (/Windows/i.test(ua)) osName = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) osName = 'macOS';
  else if (/Linux/i.test(ua)) osName = 'Linux';

  let deviceType = 'Desktop';
  if (isMobile || isTablet) {
    if (osName === 'iOS') deviceType = 'Mobile iOS';
    else if (osName === 'Android') deviceType = 'Mobile Android';
    else deviceType = isTablet ? 'Tablet' : 'Mobile Android';
  }

  let browserName = 'Other';
  if (/Edg\//i.test(ua)) browserName = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browserName = 'Opera';
  else if (/Firefox\//i.test(ua)) browserName = 'Firefox';
  else if (/Chrome\/|CriOS/i.test(ua)) browserName = 'Chrome';
  else if (/Safari\//i.test(ua)) browserName = 'Safari';

  const screenWidth = Math.round(window.screen?.width || window.innerWidth || 0);
  const screenSize = `${screenWidth}x${Math.round(window.screen?.height || window.innerHeight || 0)}`;

  let referrer = 'Direct';
  try {
    if (document.referrer) {
      const refUrl = new URL(document.referrer);
      if (refUrl.hostname && refUrl.hostname !== window.location.hostname) {
        referrer = refUrl.hostname.replace(/^www\./, '');
      }
    }
  } catch {
    // Keep Direct
  }

  let utmSource = null;
  let utmMedium = null;
  let utmCampaign = null;
  try {
    const params = new URLSearchParams(window.location.search || '');
    utmSource = params.get('utm_source') || sessionStorage.getItem('pat_utm_source') || null;
    utmMedium = params.get('utm_medium') || sessionStorage.getItem('pat_utm_medium') || null;
    utmCampaign = params.get('utm_campaign') || sessionStorage.getItem('pat_utm_campaign') || null;
    if (utmSource) sessionStorage.setItem('pat_utm_source', utmSource);
    if (utmMedium) sessionStorage.setItem('pat_utm_medium', utmMedium);
    if (utmCampaign) sessionStorage.setItem('pat_utm_campaign', utmCampaign);
    if (referrer === 'Direct' && utmSource) {
      referrer = `utm:${utmSource}`;
    }
  } catch {
    // Ignore storage/URL errors
  }

  let timezone = 'UTC';
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    // Keep UTC
  }

  return {
    deviceType,
    osName,
    browserName,
    screenSize,
    screenWidth,
    referrer,
    utmSource,
    utmMedium,
    utmCampaign,
    timezone,
  };
}

function postRpc(fnName, body, keepalive = false) {
  return fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    keepalive,
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    body: JSON.stringify(body),
  });
}

export class TelemetryClient {
  constructor(getContext) {
    this.getContext = getContext; // () => ({ profile, city, store })
    this.visitorId = getOrCreateVisitorId();
    this.clientInfo = detectClientInfo();
    this.sessionId = null;
    this.isReturning = false;
    this.activeSecondsBuffer = 0;
    this.lastTickMs = Date.now();
    this.started = false;
  }

  _countItemsOwned(store) {
    if (!store?.data?.owned) return 0;
    const o = store.data.owned;
    return (
      (o.outfits?.length || 0) +
      (o.jewelry?.length || 0) +
      (o.sneakers?.length || 0) +
      (o.vehicles?.length || 0)
    );
  }

  async start() {
    if (this.started) return;
    this.started = true;
    this.lastTickMs = Date.now();

    const { profile, city } = this.getContext();
    try {
      const res = await postRpc('pt_track_session_start', {
        p_visitor_id: this.visitorId,
        p_username: profile?.username || null,
        p_session_token: profile?.session_token || null,
        p_device_type: this.clientInfo.deviceType,
        p_os_name: this.clientInfo.osName,
        p_browser_name: this.clientInfo.browserName,
        p_screen_size: this.clientInfo.screenSize,
        p_screen_width: this.clientInfo.screenWidth,
        p_referrer: this.clientInfo.referrer,
        p_utm_source: this.clientInfo.utmSource,
        p_utm_medium: this.clientInfo.utmMedium,
        p_utm_campaign: this.clientInfo.utmCampaign,
        p_timezone: this.clientInfo.timezone,
        p_city: city || 'lagos',
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.ok) {
          this.sessionId = data.session_id;
          this.isReturning = Boolean(data.is_returning);
        }
      }
    } catch {
      // Non-fatal: never interrupt gameplay
    }

    // Accurately accumulate active visible seconds every 1s
    setInterval(() => {
      const now = Date.now();
      const dtSec = (now - this.lastTickMs) / 1000;
      this.lastTickMs = now;
      if (document.visibilityState === 'visible' && dtSec > 0 && dtSec < 10) {
        this.activeSecondsBuffer += dtSec;
      }
    }, 1000);

    // Send heartbeat every 20s for live Online status & accurate minutes played
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        this.flush(false);
      }
    }, 20000);

    // Flush cleanly on tab hide or page exit
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.flush(true);
      } else {
        this.lastTickMs = Date.now();
      }
    });

    window.addEventListener('pagehide', () => {
      this.flush(true);
    });
  }

  getSessionId() {
    return this.sessionId;
  }

  syncNow() {
    this.flush(false);
  }

  flush(keepalive = false) {
    if (!this.sessionId) return;
    const delta = Math.floor(this.activeSecondsBuffer);
    this.activeSecondsBuffer -= delta;

    const { profile, city, store } = this.getContext();
    const payload = {
      p_session_id: this.sessionId,
      p_delta_seconds: Math.max(0, Math.min(delta, 120)),
      p_username: profile?.username || null,
      p_session_token: profile?.session_token || null,
      p_city: city || 'lagos',
      p_wallet: store?.data?.wallet ?? null,
      p_items_owned: this._countItemsOwned(store),
      p_casualties: store?.data?.casualties || null,
    };

    postRpc('pt_track_heartbeat', payload, keepalive).catch(() => {});
  }
}
