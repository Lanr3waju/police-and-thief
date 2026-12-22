import { detectCountryCode, normalizeCountryCode } from './countries.js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://cgenmautiemempnkrrrf.supabase.co';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_Al-Bh3ZMfSWr48aBZukerg_hLmJXey2';

const PROFILE_STORAGE_KEY = 'pat_player_profile_v1';

async function callRpc(fnName, body = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Leaderboard request failed (${res.status})`);
  }
  return res.json();
}

export class LeaderboardClient {
  constructor() {
    this.profile = this._loadProfile();
  }

  _loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  _saveProfile(profile) {
    this.profile = profile;
    try {
      if (profile) {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      } else {
        localStorage.removeItem(PROFILE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  hasProfile() {
    return Boolean(this.profile && this.profile.username && this.profile.session_token);
  }

  getCountryCode() {
    return normalizeCountryCode(this.profile?.country_code || detectCountryCode());
  }

  signOut() {
    this._saveProfile(null);
  }

  async register(username, countryCode = null) {
    const cc = normalizeCountryCode(countryCode || detectCountryCode());
    const res = await callRpc('pt_register_player', {
      p_username: username,
      p_country_code: cc,
    });
    if (res.ok) {
      this._saveProfile({
        username: res.username,
        country_code: normalizeCountryCode(res.country_code || cc),
        session_token: res.session_token,
        has_password: Boolean(res.has_password),
        best_distance: res.best_distance || 0,
        best_naira: res.best_naira || 0,
        total_naira: res.total_naira || 0,
        games_played: res.games_played || 0,
      });
    }
    return res;
  }

  async login(username, password) {
    const res = await callRpc('pt_login_player', {
      p_username: username,
      p_password: password,
    });
    if (res.ok) {
      this._saveProfile({
        username: res.username,
        country_code: normalizeCountryCode(res.country_code || detectCountryCode()),
        session_token: res.session_token,
        has_password: true,
        best_distance: res.best_distance || 0,
        best_naira: res.best_naira || 0,
        total_naira: res.total_naira || 0,
        games_played: res.games_played || 0,
      });
    }
    return res;
  }

  async updateCountry(countryCode) {
    const cc = normalizeCountryCode(countryCode);
    if (!this.hasProfile()) return { ok: false, error: 'No active player profile.' };
    // Optimistically update locally immediately so UI feels instant
    this._saveProfile({ ...this.profile, country_code: cc });
    try {
      const res = await callRpc('pt_update_country', {
        p_username: this.profile.username,
        p_session_token: this.profile.session_token,
        p_country_code: cc,
      });
      if (res.ok && res.country_code) {
        this._saveProfile({ ...this.profile, country_code: normalizeCountryCode(res.country_code) });
      }
      return res;
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  async setPassword(password) {
    if (!this.hasProfile()) return { ok: false, error: 'No active player profile.' };
    const res = await callRpc('pt_set_password', {
      p_username: this.profile.username,
      p_session_token: this.profile.session_token,
      p_password: password,
    });
    if (res.ok) {
      this._saveProfile({ ...this.profile, has_password: true });
    }
    return res;
  }

  async submitRun(distance, naira, meta = {}) {
    if (!this.hasProfile()) return { ok: false, error: 'No profile' };
    try {
      const res = await callRpc('pt_submit_run', {
        p_username: this.profile.username,
        p_session_token: this.profile.session_token,
        p_distance: Math.floor(distance),
        p_naira: Math.floor(naira),
        p_city: meta.city || 'lagos',
        p_duration_seconds: Math.max(0, Math.round(meta.durationSeconds || 0)),
        p_heat_reached: Math.max(1, Math.round(meta.heatReached || 1)),
        p_perks_used: Math.max(0, Math.round(meta.perksUsed || 0)),
        p_bust_reason: meta.bustReason || null,
        p_session_id: meta.sessionId || null,
        p_wallet: meta.wallet ?? null,
        p_items_owned: meta.itemsOwned ?? null,
        p_casualties: meta.casualties || null,
        p_match_mode: meta.matchMode || 'solo',
        p_role_selected: meta.roleSelected || 'thief',
        p_match_result: meta.matchResult || null,
        p_match_id: meta.matchId || null,
        p_is_bot_opponent: Boolean(meta.isBotOpponent),
      });
      if (res.ok) {
        this._saveProfile({
          ...this.profile,
          country_code: normalizeCountryCode(res.country_code || this.profile.country_code || detectCountryCode()),
          has_password: Boolean(res.has_password),
          best_distance: res.best_distance,
          best_naira: res.best_naira,
          total_naira: res.total_naira,
          games_played: res.games_played,
          rank: res.rank,
          total_players: res.total_players,
        });
      }
      return res;
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  async getLeaderboard(limit = 25) {
    try {
      return await callRpc('pt_get_leaderboard', {
        p_username: this.profile?.username || null,
        p_limit: limit,
      });
    } catch (err) {
      return { ok: false, error: err.message, leaders: [], me: null, total_players: 0 };
    }
  }
}
