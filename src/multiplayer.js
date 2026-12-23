import { RealtimeClient } from '@supabase/realtime-js';
import { createSeededRng } from './prng.js';
import { normalizeCountryCode } from './countries.js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://cgenmautiemempnkrrrf.supabase.co';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_Al-Bh3ZMfSWr48aBZukerg_hLmJXey2';

export const QUEUE_TIMEOUT_SECONDS = 60;
export const CALLOUT_COOLDOWN_MS = 1500;
export const CHAT_COOLDOWN_MS = 2000;
export const CHAT_MAX_LEN = 60;

export const QUICK_CALLOUTS = [
  { id: 'siren', icon: '🚨', label: 'Siren', text: 'WEE-WOO!', short: 'Siren' },
  { id: 'barrier', icon: '⚠️', label: 'Watch the barrier!', text: 'Watch the barrier!', short: 'Barrier!' },
  { id: 'caught', icon: '🔒', label: 'Caught you!', text: 'Caught you!', short: 'Caught!' },
  { id: 'too_slow', icon: '💨', label: 'Too slow!', text: 'Too slow!', short: 'Too slow!' },
  { id: 'gg', icon: '🤝', label: 'GG!', text: 'GG!', short: 'GG!' },
];

const REALISTIC_RIVALS = [
  { username: 'EkoRunner99', countryCode: 'NG' },
  { username: 'SuyaKing_234', countryCode: 'NG' },
  { username: 'AccraFlash', countryCode: 'GH' },
  { username: 'IkejaDrift', countryCode: 'NG' },
  { username: 'WusePatrol', countryCode: 'NG' },
  { username: 'OdogwuX', countryCode: 'NG' },
  { username: 'LekkiGhost', countryCode: 'NG' },
  { username: 'KumasiSpeed', countryCode: 'GH' },
  { username: 'PHRunner01', countryCode: 'NG' },
  { username: 'BeninBronze', countryCode: 'NG' },
  { username: 'ZumaExpress', countryCode: 'NG' },
  { username: 'YabaBolt', countryCode: 'NG' },
  { username: 'AbujaSiren', countryCode: 'NG' },
  { username: 'TemaVibes', countryCode: 'GH' },
  { username: 'GidiChaser', countryCode: 'NG' },
  { username: 'NaijaSprint', countryCode: 'NG' },
  { username: 'OshodiAce', countryCode: 'NG' },
  { username: 'KanoDust', countryCode: 'NG' },
  { username: 'EnuguHills', countryCode: 'NG' },
  { username: 'OsuNight', countryCode: 'GH' },
  { username: 'PeckhamSprint', countryCode: 'GB' },
  { username: 'JoburgTurbo', countryCode: 'ZA' },
  { username: 'NairobiDash', countryCode: 'KE' },
  { username: 'HoustonNaija', countryCode: 'US' },
  { username: 'TorontoDrift', countryCode: 'CA' },
  { username: 'DoualaBlitz', countryCode: 'CM' },
  { username: 'AbidjanJet', countryCode: 'CI' },
  { username: 'DakarRunner', countryCode: 'SN' },
];

const PROFANITY_RE = /\b(fuck|shit|bitch|asshole|bastard|cunt|dick|pussy|slut|whore|nigg\w*|fagg\w*|retard)\b/gi;

export function sanitizeChatText(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, CHAT_MAX_LEN);
  if (!cleaned) return '';
  return cleaned.replace(PROFANITY_RE, '***');
}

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
    const txt = await res.text().catch(() => '');
    throw new Error(txt || `1v1 RPC ${fnName} failed (${res.status})`);
  }
  return res.json();
}

export class MultiplayerClient {
  constructor(getProfile, callbacks = {}) {
    this.getProfile = getProfile; // () => ({ username, session_token })
    this.cb = callbacks;

    this.realtime = null;
    this.channel = null;

    this.queueId = null;
    this.queueRole = 'thief';
    this.queueCity = 'lagos';
    this.queueCharId = 'tunde_234';
    this.queueActive = false;
    this.queueCountdownTimer = null;
    this.queuePollTimer = null;
    this.queueSecondsLeft = QUEUE_TIMEOUT_SECONDS;

    // Active match state
    this.match = null; // { roomId, seed, city, startAt, serverOffsetMs, myRole, isBot, opponent }
    this.matchActive = false;
    this.matchFinished = false;
    this.myCrashed = false;
    this.lastMyDistance = 0;
    this.opponentState = { distance: 0, lane: 1, isAlive: true };

    // Throttling & cooldowns
    this.lastStateTickSentAt = 0;
    this.lastCalloutSentAt = 0;
    this.lastChatSentAt = 0;

    // Bot & resolution timers
    this.botInterval = null;
    this.resolveTimer = null;
    this.rematchPollTimer = null;

    // Live Lobby Status Watch (online count + active 1v1 queue breakdown)
    this.lobbyChannel = null;
    this.lobbyPollTimer = null;
    this.lobbyRefreshDebounce = null;
    this.lobbyCallback = null;
    this.lastLobbyStatus = {
      onlineCount: 1,
      queueTotal: 0,
      queuePolice: 0,
      queueThief: 0,
      activeMatches: 0,
    };
  }

  async fetchLobbyStatus() {
    try {
      const res = await callRpc('pt_get_lobby_status', {});
      if (res?.ok) {
        this.lastLobbyStatus = {
          onlineCount: Math.max(1, Number(res.online_count || 1)),
          queueTotal: Math.max(0, Number(res.queue_total || 0)),
          queuePolice: Math.max(0, Number(res.queue_police || 0)),
          queueThief: Math.max(0, Number(res.queue_thief || 0)),
          activeMatches: Math.max(0, Number(res.active_matches || 0)),
        };
        this.lobbyCallback?.(this.lastLobbyStatus);
      }
      return this.lastLobbyStatus;
    } catch {
      return this.lastLobbyStatus;
    }
  }

  startLobbyWatch(onStatus) {
    this.lobbyCallback = onStatus;
    this.fetchLobbyStatus();

    if (!this.lobbyPollTimer) {
      this.lobbyPollTimer = setInterval(() => {
        if (document.visibilityState === 'visible') {
          this.fetchLobbyStatus();
        }
      }, 10000);
    }

    if (!this.lobbyChannel) {
      try {
        const rt = this._ensureRealtime();
        const ch = rt.channel('pt_lobby:status', {
          config: { broadcast: { self: false, ack: false } },
        });
        ch.on('broadcast', { event: 'queue_changed' }, () => {
          if (this.lobbyRefreshDebounce) clearTimeout(this.lobbyRefreshDebounce);
          this.lobbyRefreshDebounce = setTimeout(() => {
            this.fetchLobbyStatus();
          }, 300);
        });
        ch.subscribe();
        this.lobbyChannel = ch;
      } catch {
        // Polling remains active cleanly
      }
    }
  }

  stopLobbyWatch() {
    if (this.lobbyPollTimer) {
      clearInterval(this.lobbyPollTimer);
      this.lobbyPollTimer = null;
    }
    if (this.lobbyRefreshDebounce) {
      clearTimeout(this.lobbyRefreshDebounce);
      this.lobbyRefreshDebounce = null;
    }
  }

  notifyLobbyQueueChanged() {
    try {
      if (this.lobbyChannel) {
        this.lobbyChannel.send({
          type: 'broadcast',
          event: 'queue_changed',
          payload: { ts: Date.now() },
        });
      }
    } catch {}
  }

  _ensureRealtime() {
    if (!this.realtime) {
      const wsUrl = `${SUPABASE_URL.replace(/^http/, 'ws')}/realtime/v1`;
      this.realtime = new RealtimeClient(wsUrl, {
        params: { apikey: SUPABASE_KEY, eventsPerSecond: 10 },
      });
      this.realtime.connect();
    }
    return this.realtime;
  }

  _clearQueueTimers() {
    if (this.queueCountdownTimer) {
      clearInterval(this.queueCountdownTimer);
      this.queueCountdownTimer = null;
    }
    if (this.queuePollTimer) {
      clearInterval(this.queuePollTimer);
      this.queuePollTimer = null;
    }
  }

  _clearMatchTimers() {
    if (this.botInterval) {
      clearInterval(this.botInterval);
      this.botInterval = null;
    }
    if (this.resolveTimer) {
      clearTimeout(this.resolveTimer);
      this.resolveTimer = null;
    }
    if (this.rematchPollTimer) {
      clearInterval(this.rematchPollTimer);
      this.rematchPollTimer = null;
    }
  }

  async _leaveChannel() {
    if (this.channel) {
      try {
        await this.channel.unsubscribe();
        if (this.realtime) this.realtime.removeChannel(this.channel);
      } catch {}
      this.channel = null;
    }
  }

  _pickRealisticBot(myUsername, oppRole) {
    const myLower = (myUsername || '').toLowerCase();
    const pool = REALISTIC_RIVALS.filter((r) => r.username.toLowerCase() !== myLower);
    const pick = pool[Math.floor(Math.random() * pool.length)] || { username: 'EkoRunner99', countryCode: 'NG' };
    const thiefChars = ['tunde_234', 'masked_9', 'black_star_7', 'vibe_kid', 'afro_queen', 'alhaji_boss'];
    const policeChars = ['officer_musa', 'inspector_tobi', 'madam_ngozi', 'sgt_kwame', 'commander_bello'];
    const chars = oppRole === 'police' ? policeChars : thiefChars;
    const charId = chars[Math.floor(Math.random() * chars.length)];
    return { username: pick.username, countryCode: pick.countryCode, charId };
  }

  /**
   * Enter role-locked 1v1 Matchmaking Queue (60s countdown -> seamless Bot/Ghost fallback).
   */
  async startQueue({ role, city, charId, timeoutSec = QUEUE_TIMEOUT_SECONDS }) {
    const profile = this.getProfile();
    if (!profile?.username || !profile?.session_token) {
      return { ok: false, error: 'Please sign in first.' };
    }

    await this.leaveAll();

    this.queueRole = role === 'police' ? 'police' : 'thief';
    this.queueCity = city || 'lagos';
    this.queueCharId = charId || (this.queueRole === 'police' ? 'officer_musa' : 'tunde_234');
    this.queueActive = true;
    this.queueSecondsLeft = timeoutSec;
    this.cb.onQueueTick?.(this.queueSecondsLeft, this.queueRole);

    let res;
    try {
      res = await callRpc('pt_1v1_enqueue', {
        p_username: profile.username,
        p_session_token: profile.session_token,
        p_role: this.queueRole,
        p_city: this.queueCity,
        p_char_id: this.queueCharId,
      });
    } catch (err) {
      this.queueActive = false;
      return { ok: false, error: err.message || 'Could not reach matchmaking server.' };
    }

    if (!this.queueActive) return { ok: false, cancelled: true };

    if (!res?.ok) {
      this.queueActive = false;
      this._clearQueueTimers();
      const errMsg = res?.error || 'Could not join queue.';
      return {
        ok: false,
        sessionInvalid: /invalid session|session expired/i.test(errMsg),
        error: errMsg,
      };
    }

    if (res.matched) {
      this.queueActive = false;
      this.notifyLobbyQueueChanged();
      await this._enterMatch(res);
      return { ok: true, matched: true };
    }

    this.queueId = res.queueId;
    this.notifyLobbyQueueChanged();
    this.fetchLobbyStatus();

    // Poll every 1.2s for a human opposite-role match
    this.queuePollTimer = setInterval(async () => {
      if (!this.queueActive || !this.queueId) return;
      try {
        const poll = await callRpc('pt_1v1_poll_queue', {
          p_queue_id: this.queueId,
          p_username: profile.username,
          p_session_token: profile.session_token,
        });
        if (!this.queueActive) return;
        if (poll?.ok && poll.matched) {
          this.queueActive = false;
          this._clearQueueTimers();
          this.queueId = null;
          await this._enterMatch(poll);
        }
      } catch {
        // Keep polling gracefully on transient hiccups
      }
    }, 1200);

    // 1s UI countdown -> auto-spawn Bot/Ghost Opponent at 0s!
    this.queueCountdownTimer = setInterval(async () => {
      if (!this.queueActive) return;
      this.queueSecondsLeft = Math.max(0, this.queueSecondsLeft - 1);
      this.cb.onQueueTick?.(this.queueSecondsLeft, this.queueRole);

      if (this.queueSecondsLeft <= 0) {
        this._clearQueueTimers();
        await this._fallbackToBotMatch();
      }
    }, 1000);

    return { ok: true, matched: false, queueId: this.queueId };
  }

  async cancelQueue() {
    const qId = this.queueId;
    this.queueActive = false;
    this.queueId = null;
    this._clearQueueTimers();
    const profile = this.getProfile();
    if (qId && profile?.username && profile?.session_token) {
      callRpc('pt_1v1_cancel_queue', {
        p_queue_id: qId,
        p_username: profile.username,
        p_session_token: profile.session_token,
      })
        .then(() => {
          this.notifyLobbyQueueChanged();
          this.fetchLobbyStatus();
        })
        .catch(() => {});
    }
  }

  async _fallbackToBotMatch() {
    if (!this.queueActive) return;
    this.queueActive = false;
    const qId = this.queueId;
    this.queueId = null;
    const profile = this.getProfile();
    if (!profile?.username || !profile?.session_token) return;

    const oppRole = this.queueRole === 'police' ? 'thief' : 'police';
    const bot = this._pickRealisticBot(profile.username, oppRole);

    try {
      const res = await callRpc('pt_1v1_spawn_bot_match', {
        p_queue_id: qId,
        p_username: profile.username,
        p_session_token: profile.session_token,
        p_role: this.queueRole,
        p_city: this.queueCity,
        p_char_id: this.queueCharId,
        p_bot_name: bot.username,
        p_bot_char: bot.charId,
        p_bot_country: bot.countryCode,
      });
      if (res?.ok && res.matched) {
        await this._enterMatch(res);
        return;
      }
    } catch {
      // Offline/transient fallback so match ALWAYS starts cleanly!
    }

    // Pure client fallback if RPC timed out
    const localSeed = Math.floor(Math.random() * 2147480000) + 1000;
    const now = Date.now();
    await this._enterMatch({
      ok: true,
      matched: true,
      roomId: `local_${now.toString(36)}`,
      seed: localSeed,
      city: this.queueCity,
      startAt: now + 3200,
      serverNow: now,
      myRole: this.queueRole,
      myCountry: normalizeCountryCode(profile.country_code || 'NG'),
      isBot: true,
      opponent: {
        username: bot.username,
        countryCode: bot.countryCode,
        role: oppRole,
        charId: bot.charId,
        isBot: true,
      },
    });
  }

  async _enterMatch(payload) {
    this._clearQueueTimers();
    this._clearMatchTimers();
    await this._leaveChannel();

    const serverNow = Number(payload.serverNow || Date.now());
    const serverOffsetMs = serverNow - Date.now();
    const localStartAt = Number(payload.startAt) - serverOffsetMs;

    const profile = this.getProfile();
    const myCountry = normalizeCountryCode(payload.myCountry || profile?.country_code || 'NG');
    const opp = payload.opponent
      ? {
          ...payload.opponent,
          countryCode: normalizeCountryCode(payload.opponent.countryCode || 'NG'),
        }
      : { username: 'Rival', countryCode: 'NG', role: payload.myRole === 'police' ? 'thief' : 'police' };

    this.match = {
      roomId: payload.roomId,
      seed: Number(payload.seed),
      city: payload.city || 'lagos',
      startAt: localStartAt,
      serverStartAt: Number(payload.startAt),
      serverOffsetMs,
      myRole: payload.myRole,
      myCountry,
      isBot: Boolean(payload.isBot),
      matchMode: payload.isBot ? '1v1_bot' : '1v1_human',
      opponent: opp,
    };
    this.matchActive = true;
    this.matchFinished = false;
    this.myCrashed = false;
    this.lastMyDistance = 0;
    this.opponentState = { distance: 0, lane: 1, isAlive: true };

    // Join Supabase Realtime Broadcast room for Human vs Human matches!
    if (!this.match.isBot && !String(this.match.roomId).startsWith('local_')) {
      this._joinRoomChannel(this.match.roomId);
    } else {
      this._scheduleBotRunner();
    }

    this.cb.onMatched?.(this.match);
  }

  _joinRoomChannel(roomId) {
    try {
      const rt = this._ensureRealtime();
      const ch = rt.channel(`pt_1v1:${roomId}`, {
        config: { broadcast: { self: false, ack: false } },
      });

      ch.on('broadcast', { event: 'state_tick' }, ({ payload }) => {
        if (!this.matchActive || this.matchFinished || !payload) return;
        this.opponentState = {
          distance: Number(payload.distance) || 0,
          lane: Number(payload.lane ?? 1),
          isAlive: payload.isAlive !== false,
        };
        this.cb.onOpponentTick?.(this.opponentState);
      });

      ch.on('broadcast', { event: 'player_crash' }, ({ payload }) => {
        if (!this.matchActive || this.matchFinished || !payload) return;
        this.opponentState = {
          ...this.opponentState,
          distance: Math.max(this.opponentState.distance, Number(payload.distance) || 0),
          isAlive: false,
        };
        this.cb.onOpponentTick?.(this.opponentState);
        // Wait 200ms (covers 150ms simultaneous-crash Draw window), then confirm authoritative winner from server!
        this._scheduleResolveCheck(200);
      });

      ch.on('broadcast', { event: 'callout' }, ({ payload }) => {
        if (!this.match || !payload?.id) return;
        this.cb.onCallout?.({
          id: payload.id,
          senderRole: payload.senderRole,
          senderName: this.match.opponent?.username || 'Rival',
          senderCountry: normalizeCountryCode(payload.senderCountry || this.match.opponent?.countryCode || 'NG'),
          isSelf: false,
        });
      });

      ch.on('broadcast', { event: 'chat_msg' }, ({ payload }) => {
        if (!this.match || !payload?.text) return;
        const clean = sanitizeChatText(payload.text);
        if (!clean) return;
        this.cb.onChatMessage?.({
          text: clean,
          senderRole: payload.senderRole,
          senderName: this.match.opponent?.username || 'Rival',
          senderCountry: normalizeCountryCode(payload.senderCountry || this.match.opponent?.countryCode || 'NG'),
          isSelf: false,
        });
      });

      ch.on('broadcast', { event: 'match_end' }, ({ payload }) => {
        if (!this.match || this.matchFinished || !payload?.winnerRole) return;
        this._finalizeLocalMatch(payload);
      });

      ch.on('broadcast', { event: 'rematch_ready' }, ({ payload }) => {
        if (!this.match || !payload?.roomId) return;
        this._acceptRematchPayload(payload);
      });

      ch.subscribe();
      this.channel = ch;
    } catch {
      // Non-fatal; RPC resolution still acts as authoritative backup
    }
  }

  /**
   * Realistic Bot / Ghost Opponent Simulation on the shared `seed`!
   * Dodges obstacles accurately with a realistic human-like error curve after 400m–1,250m.
   */
  _scheduleBotRunner() {
    if (!this.match) return;
    const rng = createSeededRng((this.match.seed ^ 0x51a7c3) >>> 0);
    const oppRole = this.match.opponent?.role || (this.match.myRole === 'police' ? 'thief' : 'police');

    // Realistic human-like crash distance curve scaled to Heat 1–5 (340m–1,450m): tense, fair & competitive!
    const tierRoll = rng();
    let targetCrashDist;
    if (tierRoll < 0.20) {
      targetCrashDist = 340 + Math.floor(rng() * 210); // 340–550m Heat 2 slip
    } else if (tierRoll < 0.78) {
      targetCrashDist = 560 + Math.floor(rng() * 420); // 560–980m Heat 3 battle
    } else {
      targetCrashDist = 980 + Math.floor(rng() * 470); // 980–1,450m Heat 4–5 elite rival
    }

    let botDist = 0;
    let botLane = 1;
    let botBoostTimer = 0;
    let botStumbleTimer = 0;
    let botCalloutsSent = 0;
    let nextCalloutDist = 110 + Math.floor(rng() * 110);
    let lastTickMs = Date.now();
    let prevMyDist = 0;

    this.botInterval = setInterval(() => {
      if (!this.matchActive || this.matchFinished || !this.match) {
        clearInterval(this.botInterval);
        this.botInterval = null;
        return;
      }

      const now = Date.now();
      if (now < this.match.startAt || document.visibilityState !== 'visible') {
        lastTickMs = now;
        prevMyDist = this.lastMyDistance || 0;
        return;
      }

      const dt = Math.min(0.35, Math.max(0.05, (now - lastTickMs) / 1000));
      lastTickMs = now;

      // Sync bot stride to player's live game-clock progress so low-end mobile FPS dips never make the bot unfairly run away!
      const curMyDist = this.lastMyDistance || 0;
      const myDelta = Math.max(0, curMyDist - prevMyDist);
      prevMyDist = curMyDist;

      if (botBoostTimer > 0) {
        botBoostTimer -= dt;
      } else if (botStumbleTimer > 0) {
        botStumbleTimer -= dt;
      } else {
        const r = rng();
        if (r < 0.015) botBoostTimer = 2.8; // Occasional vehicle/food boost surge
        else if (r < 0.028 && botDist > 140) botStumbleTimer = 1.8; // Occasional brief stumble recovery
      }

      // Gentle competitive rubber-band around true pace so duels stay thrillingly neck-and-neck (-18m..+18m)!
      const gap = botDist - curMyDist;
      const catchupBias = gap > 14 ? -0.07 : gap < -14 ? 0.07 : 0;
      const paceMult =
        (botBoostTimer > 0 ? 1.18 : botStumbleTimer > 0 ? 0.78 : 0.99 + (rng() - 0.5) * 0.08) +
        catchupBias;

      if (myDelta > 0) {
        botDist += myDelta * Math.max(0.68, Math.min(1.28, paceMult));
      } else if (now - this.match.startAt > 1200) {
        // Fallback tick if player hasn't sent a distance tick yet
        const baseSpeed = Math.min(32.5, 16.8 + botDist * 0.0068);
        botDist += baseSpeed * dt * 0.62 * 0.5;
      }

      if (rng() < 0.24) {
        botLane = Math.floor(rng() * 3);
      }

      // Occasional lively rival callouts (never spammy; muted if player mutes callouts!)
      if (botCalloutsSent < 3 && botDist >= nextCalloutDist) {
        botCalloutsSent++;
        nextCalloutDist = botDist + 240 + Math.floor(rng() * 200);
        const gap = botDist - this.lastMyDistance;
        let cid = 'barrier';
        if (oppRole === 'police') {
          cid = gap > 10 ? 'caught' : rng() < 0.55 ? 'siren' : 'barrier';
        } else {
          cid = gap > 8 ? 'too_slow' : rng() < 0.5 ? 'barrier' : 'gg';
        }
        this.cb.onCallout?.({
          id: cid,
          senderRole: oppRole,
          senderName: this.match.opponent?.username || 'Rival',
          senderCountry: normalizeCountryCode(this.match.opponent?.countryCode || 'NG'),
          isSelf: false,
        });
      }

      if (botDist >= targetCrashDist) {
        this.opponentState = { distance: Math.round(botDist), lane: botLane, isAlive: false };
        this.cb.onOpponentTick?.(this.opponentState);
        clearInterval(this.botInterval);
        this.botInterval = null;
        this._reportBotCrash(Math.round(botDist), Math.floor(botDist / 22));
        return;
      }

      this.opponentState = { distance: Math.round(botDist), lane: botLane, isAlive: true };
      this.cb.onOpponentTick?.(this.opponentState);
    }, 200); // 5 ticks/sec
  }

  /**
   * Throttled outgoing state tick (max 5/sec: { distance, lane, isAlive }).
   */
  sendStateTick({ distance, lane, isAlive }) {
    if (!this.matchActive || this.matchFinished || !this.match) return;
    this.lastMyDistance = Math.round(distance || 0);
    const now = Date.now();
    if (now - this.lastStateTickSentAt < 200) return;
    this.lastStateTickSentAt = now;

    if (!this.match.isBot && this.channel) {
      this.channel.send({
        type: 'broadcast',
        event: 'state_tick',
        payload: {
          distance: this.lastMyDistance,
          lane: Number(lane ?? 1),
          isAlive: Boolean(isAlive),
        },
      });
    }
  }

  /**
   * Quick Callout sender with strict 1.5s cooldown.
   */
  sendCallout(calloutId) {
    if (!this.match) return { ok: false, reason: 'no_match' };
    const now = Date.now();
    const remaining = CALLOUT_COOLDOWN_MS - (now - this.lastCalloutSentAt);
    if (remaining > 0) return { ok: false, cooldownMs: remaining };

    const item = QUICK_CALLOUTS.find((c) => c.id === calloutId);
    if (!item) return { ok: false };

    this.lastCalloutSentAt = now;
    const profile = this.getProfile();
    const myCc = normalizeCountryCode(this.match.myCountry || profile?.country_code || 'NG');
    const payload = {
      type: 'callout',
      id: item.id,
      senderRole: this.match.myRole,
      senderCountry: myCc,
    };

    if (!this.match.isBot && this.channel) {
      this.channel.send({ type: 'broadcast', event: 'callout', payload });
    }

    this.cb.onCallout?.({
      id: item.id,
      senderRole: this.match.myRole,
      senderName: profile?.username || 'You',
      senderCountry: myCc,
      isSelf: true,
    });
    return { ok: true, cooldownMs: CALLOUT_COOLDOWN_MS };
  }

  /**
   * Sanitized 60-char rate-limited (1 msg / 2s) mini text chat sender.
   */
  sendChatMessage(rawText) {
    if (!this.match) return { ok: false, error: 'Not in a match.' };
    const now = Date.now();
    const remaining = CHAT_COOLDOWN_MS - (now - this.lastChatSentAt);
    if (remaining > 0) {
      return { ok: false, error: `Wait ${(remaining / 1000).toFixed(1)}s...` };
    }
    const text = sanitizeChatText(rawText);
    if (!text) return { ok: false, error: 'Enter a message.' };

    this.lastChatSentAt = now;
    const profile = this.getProfile();
    const myCc = normalizeCountryCode(this.match.myCountry || profile?.country_code || 'NG');
    const payload = { text, senderRole: this.match.myRole, senderCountry: myCc };
    if (!this.match.isBot && this.channel) {
      this.channel.send({ type: 'broadcast', event: 'chat_msg', payload });
    }

    this.cb.onChatMessage?.({
      text,
      senderRole: this.match.myRole,
      senderName: profile?.username || 'You',
      senderCountry: myCc,
      isSelf: true,
    });
    return { ok: true };
  }

  /**
   * Report local player's crash authoritatively to server + notify opponent immediately.
   */
  async reportMyCrash({ distance, obstacleIndex }) {
    if (!this.matchActive || this.matchFinished || this.myCrashed || !this.match) return;
    this.myCrashed = true;
    this.lastMyDistance = Math.round(distance || 0);

    const payload = {
      role: this.match.myRole,
      distance: this.lastMyDistance,
      obstacleIndex: Number(obstacleIndex || 0),
      clientTimestamp: Date.now(),
    };

    if (!this.match.isBot && this.channel) {
      this.channel.send({ type: 'broadcast', event: 'player_crash', payload });
    }

    await this._submitCrashToServer({
      role: this.match.myRole,
      distance: this.lastMyDistance,
      obstacleIndex: payload.obstacleIndex,
      isBotCrash: false,
      opponentDistance: this.opponentState.distance,
    });
  }

  async _reportBotCrash(botDistance, obstacleIndex) {
    if (!this.matchActive || this.matchFinished || !this.match) return;
    const oppRole = this.match.opponent?.role || (this.match.myRole === 'police' ? 'thief' : 'police');
    await this._submitCrashToServer({
      role: oppRole,
      distance: botDistance,
      obstacleIndex,
      isBotCrash: true,
      opponentDistance: this.lastMyDistance,
    });
  }

  async _submitCrashToServer({ role, distance, obstacleIndex, isBotCrash, opponentDistance }) {
    if (!this.match || this.matchFinished) return;

    // Local fallback room (if offline)
    if (String(this.match.roomId).startsWith('local_')) {
      const winnerRole = role === 'police' ? 'thief' : 'police';
      const reason =
        role === 'police'
          ? 'Police crashed first — Thief escaped!'
          : 'Thief crashed first — Police caught the suspect!';
      const dur = Math.max(1, Math.round((Date.now() - this.match.startAt) / 1000));
      this._finalizeLocalMatch({
        winnerRole,
        reason,
        durationSeconds: dur,
        finalDistances: {
          police: role === 'police' ? distance : opponentDistance,
          thief: role === 'thief' ? distance : opponentDistance,
        },
      });
      return;
    }

    const profile = this.getProfile();
    if (!profile?.username || !profile?.session_token) return;

    try {
      const res = await callRpc('pt_1v1_report_crash', {
        p_room_id: this.match.roomId,
        p_username: profile.username,
        p_session_token: profile.session_token,
        p_role: role,
        p_distance: Math.round(distance || 0),
        p_obstacle_index: Math.round(obstacleIndex || 0),
        p_is_bot_crash: Boolean(isBotCrash),
        p_opponent_distance: opponentDistance != null ? Math.round(opponentDistance) : null,
      });

      if (res?.ok && res.finished) {
        this._broadcastAndFinalize(res);
      } else if (res?.ok && res.resolving) {
        this._scheduleResolveCheck(Number(res.waitMs || 200));
      }
    } catch {
      // Fallback local determination if network drops right at crash
      const winnerRole = role === 'police' ? 'thief' : 'police';
      const reason =
        role === 'police'
          ? 'Police crashed first — Thief escaped!'
          : 'Thief crashed first — Police caught the suspect!';
      this._finalizeLocalMatch({
        winnerRole,
        reason,
        durationSeconds: Math.max(1, Math.round((Date.now() - this.match.startAt) / 1000)),
        finalDistances: {
          police: role === 'police' ? distance : opponentDistance,
          thief: role === 'thief' ? distance : opponentDistance,
        },
      });
    }
  }

  _scheduleResolveCheck(delayMs = 200) {
    if (this.resolveTimer || this.matchFinished || !this.match) return;
    this.resolveTimer = setTimeout(async () => {
      this.resolveTimer = null;
      if (this.matchFinished || !this.match) return;
      const profile = this.getProfile();
      if (!profile?.username || !profile?.session_token) return;
      try {
        const res = await callRpc('pt_1v1_resolve_match', {
          p_room_id: this.match.roomId,
          p_username: profile.username,
          p_session_token: profile.session_token,
          p_my_distance: this.lastMyDistance,
        });
        if (res?.ok && res.finished) {
          this._broadcastAndFinalize(res);
        } else if (res?.ok && res.resolving) {
          this._scheduleResolveCheck(Number(res.waitMs || 140));
        }
      } catch {}
    }, delayMs);
  }

  _broadcastAndFinalize(res) {
    const endPayload = {
      winnerRole: res.winnerRole,
      reason: res.reason,
      finalDistances: res.finalDistances || { police: 0, thief: 0 },
      durationSeconds: Number(res.durationSeconds || 0),
    };
    if (!this.match?.isBot && this.channel) {
      this.channel.send({ type: 'broadcast', event: 'match_end', payload: endPayload });
    }
    this._finalizeLocalMatch(endPayload);
  }

  _finalizeLocalMatch(endPayload) {
    if (this.matchFinished || !this.match) return;
    this.matchFinished = true;
    this.matchActive = false;
    this._clearMatchTimers();

    const myRole = this.match.myRole;
    const outcome =
      endPayload.winnerRole === 'draw'
        ? 'draw'
        : endPayload.winnerRole === myRole
        ? 'win'
        : 'loss';

    this.cb.onMatchEnd?.({
      ...endPayload,
      outcome,
      myRole,
      myCountry: this.match.myCountry,
      matchMode: this.match.matchMode,
      isBot: this.match.isBot,
      roomId: this.match.roomId,
      city: this.match.city,
      opponent: this.match.opponent,
    });
  }

  /**
   * Request a Rematch (instant for Bot; synced for Human vs Human!).
   */
  async requestRematch() {
    if (!this.match) return { ok: false, error: 'No completed match.' };
    const profile = this.getProfile();
    if (!profile?.username || !profile?.session_token) {
      return { ok: false, error: 'Sign in required.' };
    }

    if (String(this.match.roomId).startsWith('local_')) {
      const now = Date.now();
      await this._enterMatch({
        ok: true,
        matched: true,
        roomId: `local_${now.toString(36)}`,
        seed: Math.floor(Math.random() * 2147480000) + 1000,
        city: this.match.city,
        startAt: now + 3200,
        serverNow: now,
        myRole: this.match.myRole,
        isBot: true,
        opponent: this.match.opponent,
      });
      return { ok: true, ready: true };
    }

    try {
      const res = await callRpc('pt_1v1_request_rematch', {
        p_room_id: this.match.roomId,
        p_username: profile.username,
        p_session_token: profile.session_token,
      });
      if (!res?.ok) return { ok: false, error: res?.error || 'Could not request rematch.' };
      if (res.ready && res.matched) {
        if (!this.match.isBot && this.channel) {
          this.channel.send({ type: 'broadcast', event: 'rematch_ready', payload: res });
        }
        await this._enterMatch(res);
        return { ok: true, ready: true };
      }

      // Waiting for human opponent to accept Rematch (poll every 1.2s as backup to Broadcast)
      if (!this.rematchPollTimer) {
        const prevRoomId = this.match.roomId;
        this.rematchPollTimer = setInterval(async () => {
          if (!this.match || this.match.roomId !== prevRoomId) {
            clearInterval(this.rematchPollTimer);
            this.rematchPollTimer = null;
            return;
          }
          try {
            const p = await callRpc('pt_1v1_request_rematch', {
              p_room_id: prevRoomId,
              p_username: profile.username,
              p_session_token: profile.session_token,
            });
            if (p?.ok && p.ready && p.matched) {
              clearInterval(this.rematchPollTimer);
              this.rematchPollTimer = null;
              await this._enterMatch(p);
            }
          } catch {}
        }, 1200);
      }

      return { ok: true, ready: false, waitingForOpponent: true };
    } catch (err) {
      return { ok: false, error: err.message || 'Rematch request failed.' };
    }
  }

  async _acceptRematchPayload(payload) {
    // Re-fetch tailored payload for our own role via RPC so myRole/opponent are oriented to us!
    if (!this.match) return;
    const profile = this.getProfile();
    if (!profile?.username || !profile?.session_token) return;
    try {
      const res = await callRpc('pt_1v1_request_rematch', {
        p_room_id: this.match.roomId,
        p_username: profile.username,
        p_session_token: profile.session_token,
      });
      if (res?.ok && res.ready && res.matched) {
        await this._enterMatch(res);
      }
    } catch {}
  }

  async leaveAll() {
    await this.cancelQueue();
    this._clearMatchTimers();
    this.matchActive = false;
    this.matchFinished = false;
    this.match = null;
    await this._leaveChannel();
  }
}
