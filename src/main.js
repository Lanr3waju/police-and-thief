import './style.css';
import { inject, track } from '@vercel/analytics';
import { LagosRunnerGame } from './game.js';
import { LeaderboardClient } from './leaderboard.js';
import { TelemetryClient } from './telemetry.js';
import { CITY_ORDER, getCityConfig } from './cities.js';
import {
  PlayerStore,
  SHOP_CATALOG,
  THIEF_CHARACTERS,
  POLICE_CHARACTERS,
  getGearMicroPerk,
  CASUALTY_MILESTONES,
  EXTRA_LIFE_PRICE,
  CUSTOM_PLATE_PRICE,
  STREET_SHIELD_PRICE,
  POWERUP_UPGRADE_SPECS,
} from './store.js';
import { PWAManager } from './pwa.js';
import {
  MultiplayerClient,
  QUICK_CALLOUTS,
  CALLOUT_COOLDOWN_MS,
} from './multiplayer.js';
import {
  COUNTRIES,
  detectCountryCode,
  normalizeCountryCode,
  getCountryName,
  renderFlagHtml,
  buildCountryOptionsHtml,
} from './countries.js';

// Initialize Vercel Web Analytics (tracks visitors, pageviews, referrals, countries & devices)
inject();

const el = (id) => document.getElementById(id);
const lb = new LeaderboardClient();
const store = new PlayerStore();
let selectedCityId = localStorage.getItem('pat_selected_city') || 'lagos';
let activeShopTab = 'thiefChars';

const telemetry = new TelemetryClient(() => ({
  profile: lb.profile,
  city: selectedCityId,
  store,
}));
telemetry.start();

let authMode = 'register'; // 'register' | 'login'
let pendingAuthContinuation = null; // null | 'find_1v1' | 'refresh_gameover_lb'

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function flaggedNameHtml(username, countryCode, { at = true, suffix = '', flagClass = '' } = {}) {
  const flag = renderFlagHtml(countryCode || 'NG', flagClass);
  return `${flag}${at ? '@' : ''}${escapeHtml(username || 'Player')}${suffix}`;
}

function updateWalletUI() {
  const w = `₦${store.data.wallet.toLocaleString()}`;
  const mw = el('menu-wallet');
  if (mw) mw.textContent = w;
  const sw = el('shop-wallet-bal');
  if (sw) sw.textContent = w;
  const sb = el('start-best-naira');
  if (sb) sb.textContent = w;

  const ml = el('menu-lives');
  if (ml) {
    ml.textContent = `❤️ ${store.data.extraLives}`;
    ml.classList.toggle('hidden', store.data.extraLives <= 0);
  }
  const unclaimed = store.getUnclaimedMilestoneCount();
  const badge = el('cas-badge');
  if (badge) {
    badge.textContent = String(unclaimed);
    badge.classList.toggle('hidden', unclaimed <= 0);
  }

  const arrests = store.data.arrests || 0;
  const aWrap = el('start-arrests-wrap');
  const aSep = el('start-arrests-sep');
  const aVal = el('start-arrests');
  const showArrests = arrests > 0 || store.getRole() === 'police';
  if (aVal) aVal.textContent = String(arrests);
  if (aWrap) aWrap.classList.toggle('hidden', !showArrests);
  if (aSep) aSep.classList.toggle('hidden', !showArrests);

  const multVal = el('start-mult-val');
  if (multVal) multVal.textContent = `×${store.data.scoreMultiplier || 1}`;
}

function updateRoleAndCharacterUI() {
  const role = store.getRole();
  const isPolice = role === 'police';
  const specs = store.getEquippedSpecs();
  const activeChar = isPolice ? specs.policeChar : specs.thiefChar;
  const city = getCityConfig(selectedCityId);

  el('btn-role-thief')?.classList.toggle('active', !isPolice);
  el('btn-role-thief')?.setAttribute('aria-pressed', String(!isPolice));
  el('btn-role-police')?.classList.toggle('active', isPolice);
  el('btn-role-police')?.setAttribute('aria-pressed', String(isPolice));

  const nameEl = el('active-char-name');
  if (nameEl) {
    nameEl.textContent = activeChar.name;
  }
  const perkEl = el('active-char-perk');
  if (perkEl) {
    const bonuses = store.getActiveStatBonuses(role);
    const gearBoosts = [];
    const spdPct = Math.round((bonuses.speedMult - 1) * 100);
    const jmpPct = Math.round((bonuses.jumpMult - 1) * 100);
    const carPct = Math.round((bonuses.vehicleRateMult - 1) * 100);
    const naiPct = Math.round((bonuses.nairaMult - 1) * 100);
    if (carPct > 0) gearBoosts.push(`+${carPct}% Car`);
    else if (spdPct > 0) gearBoosts.push(`+${spdPct}% Spd`);
    if (naiPct > 0) gearBoosts.push(`+${naiPct}% ₦`);
    else if (jmpPct > 0) gearBoosts.push(`+${jmpPct}% Jmp`);
    perkEl.textContent = gearBoosts.length ? gearBoosts.slice(0, 2).join(' · ') : activeChar.perkLabel;
  }

  const playBtn = el('btn-play');
  if (playBtn) playBtn.classList.toggle('police-mode', isPolice);
  const playText = el('btn-play-text');
  if (playText) {
    playText.textContent = 'PLAY SOLO';
  }
  updateWalletUI();
  renderLobbyLiveStatus(mp?.lastLobbyStatus);
}

function updatePlayerBadge() {
  const pill = el('player-pill');
  if (lb.hasProfile()) {
    const lock = lb.profile.has_password ? ' 🔒' : '';
    const cc = lb.getCountryCode();
    const flagBtn = el('btn-player-flag');
    if (flagBtn) {
      flagBtn.innerHTML = renderFlagHtml(cc);
      flagBtn.title = `${getCountryName(cc)} — tap to change country flag`;
    }
    el('player-pill-name').textContent = `@${lb.profile.username}${lock}`;
    pill.classList.remove('hidden');
    el('start-best-dist').textContent = `${lb.profile.best_distance || 0}m`;
  } else {
    pill.classList.add('hidden');
  }
  updateWalletUI();
}

function initAuthCountrySelect() {
  const sel = el('input-country');
  const prev = el('auth-flag-preview');
  if (!sel) return;
  const detected = lb.profile?.country_code ? lb.getCountryCode() : detectCountryCode();
  sel.innerHTML = buildCountryOptionsHtml(detected);
  sel.value = detected;
  if (prev) prev.innerHTML = renderFlagHtml(detected, 'flag-lg');
}

function openCountryPickerModal() {
  if (!lb.hasProfile()) {
    openUsernameModal('register');
    return;
  }
  const grid = el('country-picker-grid');
  const currentCc = lb.getCountryCode();
  if (grid) {
    grid.innerHTML = COUNTRIES.map(
      (c) => `
        <button type="button" class="country-option-card ${c.code === currentCc ? 'active' : ''}" data-cc="${c.code}">
          ${renderFlagHtml(c.code, 'flag-lg')}
          <span class="country-option-name">${escapeHtml(c.name)}</span>
        </button>
      `
    ).join('');
    grid.querySelectorAll('.country-option-card').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const chosen = normalizeCountryCode(btn.getAttribute('data-cc'));
        el('country-modal')?.classList.add('hidden');
        await lb.updateCountry(chosen);
        updatePlayerBadge();
      });
    });
  }
  el('country-modal')?.classList.remove('hidden');
}

function setAuthMode(mode, prefillUser = '') {
  authMode = mode;
  el('auth-error').classList.add('hidden');
  if (prefillUser) el('input-username').value = prefillUser;

  if (mode === 'login') {
    el('auth-title').textContent = 'SIGN IN';
    el('auth-sub').textContent = 'Enter your username and password to restore your Lagos profile.';
    el('country-select-wrap')?.classList.add('hidden');
    el('input-login-password').classList.remove('hidden');
    el('input-login-password').required = true;
    el('btn-auth-submit').textContent = 'SIGN IN';
    el('btn-auth-toggle').textContent = 'New player? Create a unique username';
  } else {
    el('auth-title').textContent = 'CHOOSE YOUR TAG';
    el('auth-sub').textContent =
      'Pick a unique username & country flag to track your distance globally.';
    el('country-select-wrap')?.classList.remove('hidden');
    initAuthCountrySelect();
    el('input-login-password').classList.add('hidden');
    el('input-login-password').required = false;
    el('input-login-password').value = '';
    el('btn-auth-submit').textContent = 'ENTER LAGOS';
    el('btn-auth-toggle').textContent = 'Returning player? Sign in with password';
  }
}

function openUsernameModal(mode = 'register', prefillUser = '', noticeMsg = '') {
  setAuthMode(mode, prefillUser);
  el('username-modal').classList.remove('hidden');
  if (noticeMsg) {
    showAuthError(noticeMsg);
  }
  setTimeout(() => {
    if (mode === 'login' && prefillUser) {
      el('input-login-password')?.focus();
    } else {
      el('input-username')?.focus();
    }
  }, 60);
}

async function promptExpiredSessionRecovery(customNotice = '', continuation = null) {
  pendingAuthContinuation = continuation;
  const currentUser = lb.profile?.username || '';
  const check = lb.hasProfile() ? await lb.verifySession() : { ok: true, valid: false, exists: false };

  if (check?.ok && check.valid) {
    updatePlayerBadge();
    await lb.syncUnsavedScores(game.bestDist, game.bestNaira, selectedCityId);
    updatePlayerBadge();
    if (continuation === 'find_1v1') {
      pendingAuthContinuation = null;
      start1v1QueueFlow();
    }
    return true;
  }

  if (check?.exists && check?.has_password) {
    const uname = check.username || currentUser;
    openUsernameModal(
      'login',
      uname,
      customNotice ||
        `Your session for @${uname} expired on this device. Enter your password once to reconnect — multi-device sessions now stay active and your local high score will sync automatically!`
    );
  } else {
    lb.signOut();
    updatePlayerBadge();
    openUsernameModal(
      'register',
      '',
      customNotice || 'Your previous session expired. Pick a username or sign in with your password to continue.'
    );
  }
  return false;
}

function showAuthError(msg) {
  const err = el('auth-error');
  err.textContent = msg;
  err.classList.remove('hidden');
}

async function openFullLeaderboard() {
  el('leaderboard-modal').classList.remove('hidden');
  const tbody = el('lb-tbody');
  const myBanner = el('lb-my-rank-banner');
  tbody.innerHTML = '<tr><td colspan="4" class="lb-loading">Loading global standings...</td></tr>';
  myBanner.classList.add('hidden');

  const data = await lb.getLeaderboard(30);
  if (!data.ok) {
    tbody.innerHTML = '<tr><td colspan="4" class="lb-loading">Could not load leaderboard.</td></tr>';
    return;
  }

  if (data.me) {
    if (lb.hasProfile() && data.me.country_code && !lb.profile.country_code) {
      lb._saveProfile({ ...lb.profile, country_code: normalizeCountryCode(data.me.country_code) });
      updatePlayerBadge();
    }
    myBanner.innerHTML = `
      <span>YOU: <strong>#${data.me.rank}</strong> of ${data.total_players} (${flaggedNameHtml(data.me.username, data.me.country_code, { flagClass: 'flag-sm' })})</span>
      <span>${data.me.best_distance}m • ₦${Number(data.me.best_naira).toLocaleString()}</span>
    `;
    myBanner.classList.remove('hidden');
  }

  if (!data.leaders || data.leaders.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="4" class="lb-loading">No runs yet — be the first on the Lagos board!</td></tr>';
    return;
  }

  const myLower = lb.profile?.username?.toLowerCase() || '';
  tbody.innerHTML = data.leaders
    .map((row) => {
      const isMe = row.username.toLowerCase() === myLower;
      const medal = row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`;
      const lock = row.has_password ? ' 🔒' : '';
      return `
        <tr class="${isMe ? 'is-me' : ''}">
          <td class="lb-rank-col">${medal}</td>
          <td>${flaggedNameHtml(row.username, row.country_code, { at: false, suffix: lock })}</td>
          <td class="lb-dist-col">${row.best_distance}m</td>
          <td class="lb-naira-col">₦${Number(row.best_naira).toLocaleString()}</td>
        </tr>
      `;
    })
    .join('');
}

function renderGameOverLeaderboard(data) {
  const list = el('go-lb-list');
  if (!data || !data.ok || !data.leaders || data.leaders.length === 0) {
    list.innerHTML = '<div class="lb-loading">Play to climb the global Lagos board!</div>';
    return;
  }

  const myLower = lb.profile?.username?.toLowerCase() || '';
  const top5 = data.leaders.slice(0, 5);
  const meInTop5 = top5.some((r) => r.username.toLowerCase() === myLower);
  const rows = meInTop5 || !data.me ? top5 : [...top5, data.me];

  list.innerHTML = rows
    .map((row) => {
      const isMe = row.username.toLowerCase() === myLower;
      const medal = row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`;
      return `
        <div class="go-lb-row ${isMe ? 'is-me' : ''}">
          <div class="go-lb-left">
            <span class="lb-rank-col">${medal}</span>
            <span>${flaggedNameHtml(row.username, row.country_code, { at: false, suffix: isMe ? ' (YOU)' : '', flagClass: 'flag-sm' })}</span>
          </div>
          <div class="go-lb-right">
            <span>${row.best_distance}m</span>
            <span class="lb-naira-col">₦${Number(row.best_naira).toLocaleString()}</span>
          </div>
        </div>
      `;
    })
    .join('');
}

const ui = {
  updateBestScores(bestDist) {
    const d = Math.max(bestDist, lb.profile?.best_distance || 0);
    el('start-best-dist').textContent = `${d}m`;
    updateWalletUI();
  },

  updateLivesHUD(lives) {
    const pill = el('hud-lives-pill');
    const val = el('hud-lives');
    if (pill && val) {
      val.textContent = String(lives);
      pill.classList.toggle('hidden', lives <= 0);
    }
    updateWalletUI();
  },

  updateArrestsHUD(count, show) {
    const pill = el('hud-arrests-pill');
    const val = el('hud-arrests');
    if (pill && val) {
      const prev = parseInt(val.textContent || '0', 10);
      val.textContent = String(count || 0);
      pill.classList.toggle('hidden', !show);
      if (show && count > prev) {
        pill.classList.remove('pulse');
        void pill.offsetWidth;
        pill.classList.add('pulse');
      }
    }
    updateWalletUI();
  },

  hideStartPrompt() {
    el('intro-cta-box').classList.add('hidden');
  },

  enterGameplayUI(opts = {}) {
    const is1v1 = Boolean(opts?.is1v1);
    el('start-screen').classList.add('hidden');
    el('gameover-screen').classList.add('hidden');
    el('pause-screen').classList.add('hidden');
    el('leaderboard-modal').classList.add('hidden');
    el('shop-modal').classList.add('hidden');
    el('casualties-modal').classList.add('hidden');
    el('missions-modal')?.classList.add('hidden');
    el('pwa-install-modal')?.classList.add('hidden');
    el('cities-modal')?.classList.add('hidden');
    el('queue-modal')?.classList.add('hidden');
    el('match-result-modal')?.classList.add('hidden');
    el('round-intermission-overlay')?.classList.add('hidden');
    el('baton-warning-pill')?.classList.add('hidden');
    mp.stopLobbyWatch();
    const hud = el('hud');
    hud.classList.remove('hidden');
    hud.classList.toggle('in-1v1', is1v1);

    // Disable pause button in 1v1; toggle 1v1 Rival HUD + Quick Callouts Bar cleanly!
    el('btn-pause')?.classList.toggle('hidden', is1v1);
    el('rival-hud')?.classList.toggle('hidden', !is1v1);
    el('callouts-bar')?.classList.toggle('hidden', !is1v1);
    el('match-feed')?.classList.toggle('hidden', !is1v1);
    el('mini-chat-bar')?.classList.add('hidden');
    el('btn-toggle-chat')?.classList.remove('chat-open');
    if (el('match-feed')) el('match-feed').innerHTML = '';

    this.setHeat(1);
    this.updateLivesHUD(is1v1 ? 0 : store.data.extraLives);
    this.updateShieldHUD(is1v1 ? -1 : store.data.streetShields || 0, 0, 1);
    this.updateUtilityPowerupsHUD({ magnet: 0, sneakers: 0, mult2x: 0 });
    this.renderDailyLetterHUD(is1v1);
    const activeRole = is1v1 ? opts.matchInfo?.myRole || 'thief' : store.getRole();
    this.updateArrestsHUD(0, !is1v1 && activeRole === 'police');
    this.updateBatonHUD(activeRole === 'police' ? 1 : -1, 0, false);

    if (is1v1 && opts.matchInfo) {
      const opp = opts.matchInfo.opponent || {};
      const oppIcon = opp.role === 'police' ? '👮' : '🏃';
      const ser = opts.matchInfo.series || { roundNumber: 1, myWins: 0, oppWins: 0, isTiebreaker: false };
      if (el('rival-series-pill')) {
        const rTag = ser.isTiebreaker ? 'TB' : `R${ser.roundNumber || 1}`;
        el('rival-series-pill').textContent = `${rTag} · ${ser.myWins || 0}–${ser.oppWins || 0}`;
      }
      if (el('rival-role-icon')) el('rival-role-icon').textContent = oppIcon;
      if (el('rival-name')) {
        el('rival-name').innerHTML = flaggedNameHtml(
          opp.username || 'Rival',
          opp.countryCode || 'NG',
          { flagClass: 'flag-sm' }
        );
      }
      if (el('rival-status-dot')) {
        el('rival-status-dot').className = 'rival-dot alive';
      }
      updateRivalHUD(0, { distance: 0, lane: 1, isAlive: true });
    }
  },

  update1v1Countdown(num, matchInfo) {
    const overlay = el('match-countdown-overlay');
    if (!overlay) return;
    if (num > 0) {
      const myRole = matchInfo?.myRole || 'thief';
      const myIcon = myRole === 'police' ? '👮' : '🏃';
      const oppIcon = myRole === 'police' ? '🏃' : '👮';
      const myTag = lb.profile?.username || 'You';
      const myCc = matchInfo?.myCountry || lb.getCountryCode();
      const oppTag = matchInfo?.opponent?.username || 'Rival';
      const oppCc = matchInfo?.opponent?.countryCode || 'NG';
      const ser = matchInfo?.series || { roundNumber: 1, myWins: 0, oppWins: 0, isTiebreaker: false };
      const rChip = el('countdown-round-chip');
      if (rChip) {
        rChip.textContent = ser.isTiebreaker
          ? `⚡ TIEBREAKER ROUND 3 (${ser.myWins}–${ser.oppWins}) · RANDOM ROLES`
          : ser.roundNumber === 2
          ? `🔄 ROUND 2 (${ser.myWins}–${ser.oppWins}) · ROLES SWAPPED`
          : '🎲 ROUND 1 OF 2 · RANDOM ROLES';
      }
      el('countdown-matchup').innerHTML =
        `<span>${myIcon} ${flaggedNameHtml(myTag, myCc)}</span>` +
        `<span style="color:#ffd13b;margin:0 4px">VS</span>` +
        `<span>${oppIcon} ${flaggedNameHtml(oppTag, oppCc)}</span>`;
      const subEl = el('countdown-sub');
      if (subEl) {
        subEl.textContent =
          myRole === 'police'
            ? 'YOU ARE POLICE 👮 • Tap BATON to stumble & double-strike the Thief!'
            : 'YOU ARE THIEF 🏃 • Outlast Police & dodge incoming Batons!';
      }
      el('countdown-num').textContent = String(num);
      el('countdown-num').style.color = num === 1 ? '#ffd13b' : '#19e07e';
      overlay.classList.remove('hidden');
    } else {
      el('countdown-num').textContent = 'GO!';
      el('countdown-num').style.color = '#19e07e';
      setTimeout(() => overlay.classList.add('hidden'), 550);
    }
  },

  updateBatonHUD(ammo, cooldownSec = 0, pickedUp = false) {
    const btn = el('btn-throw-baton');
    const badge = el('baton-ammo-badge');
    const lbl = el('baton-btn-label');
    if (!btn) return;
    if (ammo < 0) {
      btn.classList.add('hidden');
      return;
    }
    btn.classList.remove('hidden');
    if (badge) badge.textContent = String(ammo);
    const isEmpty = ammo <= 0;
    const isCooling = !isEmpty && cooldownSec > 0.05;
    btn.classList.toggle('empty', isEmpty);
    btn.classList.toggle('cooling', isCooling);
    btn.disabled = isEmpty || isCooling;
    if (lbl) {
      lbl.textContent = isCooling ? `${cooldownSec.toFixed(1)}s` : 'BATON';
    }
    if (pickedUp) {
      btn.classList.remove('pickup-pop');
      void btn.offsetWidth;
      btn.classList.add('pickup-pop');
      setTimeout(() => btn.classList.remove('pickup-pop'), 380);
    }
  },

  showBatonWarning(lane) {
    const warn = el('baton-warning-pill');
    if (!warn) return;
    if (lane < 0) {
      warn.classList.add('hidden');
      return;
    }
    const laneName = lane === 0 ? 'LEFT' : lane === 2 ? 'RIGHT' : 'CENTER';
    warn.textContent = `⚠️ BATON IN ${laneName} LANE — DODGE!`;
    warn.classList.remove('hidden');
  },

  on1v1StateTick(tick) {
    mp.sendStateTick(tick);
    updateRivalHUD(tick.distance, mp.opponentState);
  },

  on1v1BatonThrow({ lane, distance }) {
    mp.sendBatonThrow({ lane, distance });
  },

  on1v1BatonResult({ result, lane }) {
    mp.sendBatonResult({ result, lane });
    if (result === 'stumbled') {
      pushMatchFeedToast('🏏 STUMBLED! Dodge the next baton or obstacle for 4.5s!', { isSelf: true });
    } else if (result === 'dodged') {
      pushMatchFeedToast('💨 DODGED POLICE BATON!', { isSelf: true });
    } else if (result === 'blocked') {
      pushMatchFeedToast('🛡️ VEHICLE BLOCKED THE BATON!', { isSelf: true });
    }
  },

  on1v1PlayerStumbled({ role, reason }) {
    mp.sendPlayerStumbled({ role, reason });
    pushMatchFeedToast(`⚠️ STUMBLED on ${escapeHtml(reason)}! Another hit or Baton busts you!`, { isSelf: true });
  },

  on1v1LocalCrash(crashInfo) {
    last1v1LocalStats = crashInfo;
    mp.reportMyCrash({
      distance: crashInfo.distance,
      obstacleIndex: crashInfo.obstacleIndex,
      reason: crashInfo.reason,
    });
  },

  updateStats(distance, naira, _score = 0, activeMult = 1) {
    el('hud-distance').textContent = `${distance}m`;
    el('hud-naira').textContent = naira.toLocaleString();
    const mVal = el('hud-mult-val');
    const mPill = el('hud-mult-pill');
    if (mVal) mVal.textContent = `×${activeMult || store.data.scoreMultiplier || 1}`;
    if (mPill) mPill.classList.toggle('boost-2x', (activeMult || 1) > (store.data.scoreMultiplier || 1));
  },

  updateUtilityPowerupsHUD({ magnet = 0, sneakers = 0, mult2x = 0, magnetSec = 0, sneakersSec = 0, mult2xSec = 0 } = {}) {
    const wrap = el('utility-powerups-hud');
    if (!wrap) return;
    const chips = [];
    if (magnet > 0) chips.push(`<div class="util-chip magnet">🧲 ${magnetSec}s</div>`);
    if (sneakers > 0) chips.push(`<div class="util-chip sneakers">👟 ${sneakersSec}s</div>`);
    if (mult2x > 0) chips.push(`<div class="util-chip mult2x">⚡ 2× · ${mult2xSec}s</div>`);
    wrap.innerHTML = chips.join('');
    wrap.classList.toggle('hidden', chips.length === 0);
  },

  updateShieldHUD(count, activeSec = 0, _dur = 1) {
    const btn = el('btn-use-shield');
    const badge = el('shield-count-badge');
    const lbl = el('shield-btn-label');
    if (!btn) return;
    if (count < 0) {
      btn.classList.add('hidden');
      return;
    }
    btn.classList.remove('hidden');
    const active = activeSec > 0.05;
    if (badge) badge.textContent = String(Math.max(0, count));
    if (lbl) lbl.textContent = active ? `${Math.ceil(activeSec)}s` : 'SHIELD';
    btn.classList.toggle('active-shield', active);
    btn.classList.toggle('empty', !active && count <= 0);
  },

  renderDailyLetterHUD(is1v1 = false) {
    const box = el('daily-letter-hud');
    if (!box) return;
    if (is1v1) {
      box.classList.add('hidden');
      return;
    }
    const dl = store.getDailyLetterState(selectedCityId);
    if (dl.claimed) {
      box.classList.add('hidden');
      return;
    }
    box.innerHTML = dl.word
      .split('')
      .map((ch, idx) => `<span class="dl-tile ${idx < dl.collectedCount ? 'got' : ''}">${ch}</span>`)
      .join('');
    box.classList.remove('hidden');
  },

  onDailyLetterCollected(res) {
    this.renderDailyLetterHUD(false);
    updateWalletUI();
    const pop = el('nearmiss-pop');
    if (pop && res?.ok) {
      pop.textContent = res.completed
        ? `🎉 ${res.word} COMPLETE! +₦${res.reward.toLocaleString()} + 🛡️!`
        : `✨ LETTER "${res.letter}" (${res.collectedCount}/${res.word.length})`;
      pop.classList.remove('hidden');
      pop.style.animation = 'none';
      void pop.offsetWidth;
      pop.style.animation = '';
      clearTimeout(window.__nmTimer);
      window.__nmTimer = setTimeout(() => pop.classList.add('hidden'), res.completed ? 2200 : 1200);
    }
  },

  showNearMiss(bonus = 25, count = 1) {
    const pop = el('nearmiss-pop');
    if (!pop) return;
    pop.textContent = `⚡ CLOSE CALL +₦${bonus}${count >= 3 ? ` (×${count})` : ''}`;
    pop.classList.remove('hidden');
    pop.style.animation = 'none';
    void pop.offsetWidth;
    pop.style.animation = '';
    clearTimeout(window.__nmTimer);
    window.__nmTimer = setTimeout(() => pop.classList.add('hidden'), 750);
  },

  setHeat(level) {
    const bars = el('heat-bars').querySelectorAll('.bar');
    bars.forEach((b, i) => {
      b.classList.toggle('active', i < level);
    });
  },

  setZone(zoneName) {
    el('zone-badge').textContent = zoneName;
  },

  setCityHUD(city) {
    const hudCity = el('hud-city-label');
    if (hudCity) hudCity.textContent = city.shortLabel;
    const idx = Math.max(0, CITY_ORDER.indexOf(city.id));
    const flagEl = el('lobby-city-flag');
    if (flagEl) {
      flagEl.innerHTML = renderFlagHtml(city.country || 'NG', 'flag-sm');
    }
    const nameEl = el('lobby-city-name');
    if (nameEl) {
      nameEl.textContent =
        city.id === 'portharcourt'
          ? 'Port Harcourt'
          : city.id === 'oyo'
          ? 'Oyo (Ibadan)'
          : city.name.split(' (')[0];
    }
    const idxEl = el('lobby-city-index');
    if (idxEl) {
      idxEl.textContent = `${idx + 1}/${CITY_ORDER.length}`;
    }
    const nextId = CITY_ORDER[(idx + 1) % CITY_ORDER.length];
    const nextCity = getCityConfig(nextId);
    const nextBtn = el('btn-try-next-city');
    if (nextBtn) {
      nextBtn.textContent = `✈️ TRY NEXT CITY: ${nextCity.flag} ${nextCity.name.toUpperCase()} (${nextCity.environmentBadge || nextCity.shortLabel}) →`;
      nextBtn.setAttribute('data-next-city', nextId);
    }
  },

  showStartMenu() {
    el('hud').classList.add('hidden');
    el('gameover-screen').classList.add('hidden');
    el('pause-screen').classList.add('hidden');
    el('shop-modal').classList.add('hidden');
    el('casualties-modal').classList.add('hidden');
    el('queue-modal')?.classList.add('hidden');
    el('match-result-modal')?.classList.add('hidden');
    el('match-countdown-overlay')?.classList.add('hidden');
    el('round-intermission-overlay')?.classList.add('hidden');
    el('baton-warning-pill')?.classList.add('hidden');
    el('btn-throw-baton')?.classList.add('hidden');
    el('btn-use-shield')?.classList.add('hidden');
    el('utility-powerups-hud')?.classList.add('hidden');
    el('daily-letter-hud')?.classList.add('hidden');
    el('intro-cta-box').classList.remove('hidden');
    el('start-screen').classList.remove('hidden');
    updateRoleAndCharacterUI();
    if (navigator.onLine) mp.startLobbyWatch(renderLobbyLiveStatus);
  },

  setVignette(mode) {
    const v = el('vignette-overlay');
    v.classList.remove('danger', 'boost', 'suya');
    if (mode) v.classList.add(mode);
  },

  setSpeedLines(active) {
    el('speed-lines').classList.toggle('active', active);
  },

  showPerk(name, tag) {
    el('perk-name').textContent = name;
    el('perk-tag').textContent = tag;
    el('perk-fill').style.width = '100%';
    el('perk-bar-wrap').classList.remove('hidden');
  },

  updatePerkProgress(ratio) {
    el('perk-fill').style.width = `${Math.round(ratio * 100)}%`;
  },

  hidePerk() {
    el('perk-bar-wrap').classList.add('hidden');
  },

  setPaused(paused) {
    el('pause-screen').classList.toggle('hidden', !paused);
  },

  async showGameOver({
    distance,
    naira,
    scoreMultiplier,
    missionResult,
    bestDist,
    perksUsed,
    heatLevel,
    durationSeconds,
    cityId,
    role,
    arrests,
    reason,
    isNewRecord,
  }) {
    const isCop = role === 'police';
    el('hud').classList.add('hidden');
    const stamp = el('busted-stamp');
    if (stamp) {
      stamp.textContent = isCop ? 'SUSPECT ESCAPED!' : 'BUSTED!';
      stamp.classList.toggle('police-stamp', isCop);
    }
    const arrestsBadge = el('go-arrests-badge');
    if (arrestsBadge) {
      const aCount = arrests || 0;
      arrestsBadge.textContent = `🚔 ${aCount} SUSPECT${aCount === 1 ? '' : 'S'} ARRESTED THIS RUN`;
      arrestsBadge.classList.toggle('hidden', !isCop);
    }
    const nairaLbl = el('go-naira-label');
    if (nairaLbl) nairaLbl.textContent = isCop ? 'BOUNTY EARNED' : 'NAIRA GRABBED';
    const retryBtn = el('btn-retry');
    if (retryBtn) retryBtn.textContent = isCop ? 'PATROL AGAIN' : 'RUN AGAIN';

    el('busted-reason').textContent = reason;
    el('go-distance').textContent = `${distance}m`;
    el('go-naira').textContent = `₦${naira.toLocaleString()}`;
    el('go-best').textContent = `${bestDist}m`;
    el('go-rank').textContent = navigator.onLine ? '#...' : 'OFFLINE';
    el('new-record-badge').classList.toggle('hidden', !isNewRecord);
    const mBanner = el('go-mission-banner');
    if (mBanner) {
      if (missionResult?.setCompleted) {
        mBanner.textContent = `🎯 MISSION SET CLEARED! SCORE MULTIPLIER NOW ×${missionResult.newMultiplier} (+₦${missionResult.reward.toLocaleString()})`;
        mBanner.classList.remove('hidden');
      } else if (missionResult?.newlyCompleted?.length) {
        mBanner.textContent = `✅ MISSION COMPLETE: ${missionResult.newlyCompleted.map((m) => m.label).join(' · ')}`;
        mBanner.classList.remove('hidden');
      } else {
        mBanner.classList.add('hidden');
      }
    }
    el('session-sync-box')?.classList.add('hidden');
    el('go-lb-list').innerHTML = navigator.onLine
      ? '<div class="lb-loading">Updating global rank...</div>'
      : '<div class="lb-loading">📡 Playing Offline — your run is saved locally and will sync automatically when online!</div>';

    // Show post-first-game password lock prompt if not yet secured
    const secureBox = el('secure-account-box');
    el('secure-msg').classList.add('hidden');
    el('input-new-password').value = '';
    if (lb.hasProfile() && !lb.profile.has_password) {
      el('secure-username').innerHTML = flaggedNameHtml(lb.profile.username, lb.getCountryCode(), {
        flagClass: 'flag-sm',
      });
      secureBox.classList.remove('hidden');
    } else {
      secureBox.classList.add('hidden');
    }

    el('gameover-screen').classList.remove('hidden');

    // Submit run + granular telemetry to Supabase & refresh standings!
    const runCity = cityId || selectedCityId;
    track('run_completed', {
      city: runCity,
      distance: Math.floor(distance),
      naira: Math.floor(naira),
      match_mode: 'solo',
      role_selected: role || store.getRole(),
      match_result: 'completed',
      duration_seconds: Math.round(durationSeconds || 0),
      device_type: telemetry.clientInfo.deviceType,
      screen_width: telemetry.clientInfo.screenWidth,
    });
    if (!navigator.onLine) {
      // Queue best run locally for auto-sync when connection returns!
      localStorage.setItem('pat_offline_pending_sync', '1');
      updateWalletUI();
      return;
    }
    if (lb.hasProfile()) {
      const owned = store.data.owned || {};
      const itemsOwned =
        (owned.outfits?.length || 0) +
        (owned.jewelry?.length || 0) +
        (owned.sneakers?.length || 0) +
        (owned.vehicles?.length || 0);
      const submitRes = await lb.submitRun(distance, naira, {
        city: runCity,
        durationSeconds: durationSeconds || 0,
        heatReached: heatLevel || 1,
        perksUsed: perksUsed || 0,
        bustReason: reason || null,
        sessionId: telemetry.getSessionId(),
        wallet: store.data.wallet,
        itemsOwned,
        casualties: store.data.casualties,
        matchMode: 'solo',
        roleSelected: role || store.getRole(),
        matchResult: 'solo_end',
      });
      if (submitRes.ok) {
        el('go-rank').textContent = `#${submitRes.rank} / ${submitRes.total_players}`;
        el('go-best').textContent = `${Math.max(bestDist, submitRes.best_distance || 0)}m`;
        el('session-sync-box')?.classList.add('hidden');
        updatePlayerBadge();
      } else if (submitRes.sessionInvalid) {
        const syncBox = el('session-sync-box');
        const syncText = el('session-sync-text');
        if (syncText) {
          syncText.textContent = `⚠️ Your ${Math.floor(distance).toLocaleString()}m run hasn't updated the global leaderboard yet — session expired on this device. Sign in once to save & sync your personal best!`;
        }
        syncBox?.classList.remove('hidden');
      }
      telemetry.syncNow();
    }
    const board = await lb.getLeaderboard(10);
    if (board.ok && board.me) {
      el('go-rank').textContent = `#${board.me.rank} / ${board.total_players}`;
    }
    renderGameOverLeaderboard(board);
  },
};

const canvas = el('game-canvas');
const game = new LagosRunnerGame(canvas, ui, selectedCityId, store);
window.__lagosGame = game;

// ==================== 1v1 MULTIPLAYER, RIVAL HUD, CALLOUTS & MINI CHAT ====================

let last1v1LocalStats = null;

function updateRivalHUD(myDist, oppState) {
  const gapEl = el('rival-gap-pill');
  const meDot = el('rival-dot-me');
  const oppDot = el('rival-dot-opp');
  const statusDot = el('rival-status-dot');
  if (!gapEl || !meDot || !oppDot) return;

  const oppDist = Number(oppState?.distance || 0);
  const gap = Math.round(myDist - oppDist);

  if (statusDot) {
    statusDot.className = `rival-dot ${oppState?.isAlive === false ? 'crashed' : 'alive'}`;
  }

  if (oppState?.isAlive === false) {
    gapEl.textContent = 'CRASHED!';
    gapEl.className = 'rival-gap ahead';
  } else if (gap > 1) {
    gapEl.textContent = `+${gap}m`;
    gapEl.className = 'rival-gap ahead';
  } else if (gap < -1) {
    gapEl.textContent = `${gap}m`;
    gapEl.className = 'rival-gap behind';
  } else {
    gapEl.textContent = 'EVEN';
    gapEl.className = 'rival-gap even';
  }

  // Smooth relative position markers along the chase track (±60m maps across 10%..90%)
  const clamped = Math.max(-60, Math.min(60, gap));
  const offsetPct = (clamped / 60) * 38;
  meDot.style.left = `${(50 + offsetPct).toFixed(1)}%`;
  oppDot.style.left = `${(50 - offsetPct).toFixed(1)}%`;
}

function pushMatchFeedToast(html, { isSelf = false, isChat = false } = {}) {
  if (!isSelf && game.sfx.calloutsMuted) return;
  const feed = el('match-feed');
  if (!feed) return;
  const node = document.createElement('div');
  node.className = `feed-toast ${isSelf ? 'self' : ''} ${isChat ? 'chat' : ''}`;
  node.innerHTML = html;
  feed.appendChild(node);
  while (feed.children.length > 3) {
    feed.removeChild(feed.firstChild);
  }
  setTimeout(() => {
    if (node.parentNode) node.parentNode.removeChild(node);
  }, 2650);
}

function show1v1RoundIntermission(roundRes) {
  game.end1v1Match({ ...roundRes, outcome: roundRes.roundOutcome || roundRes.outcome });
  el('match-countdown-overlay')?.classList.add('hidden');
  el('baton-warning-pill')?.classList.add('hidden');
  el('btn-throw-baton')?.classList.add('hidden');
  el('mini-chat-bar')?.classList.add('hidden');

  const overlay = el('round-intermission-overlay');
  if (!overlay) return;

  const rNum = Number(roundRes.roundNumber || 1);
  const myWins = Number(roundRes.myWins || 0);
  const oppWins = Number(roundRes.oppWins || 0);
  const nextInfo = roundRes.nextRound || {};
  const nextIsTB = nextInfo?.series?.isTiebreaker || rNum >= 2;
  const nextMyRole = nextInfo?.myRole === 'police' ? 'POLICE 👮' : 'THIEF 🏃';

  if (el('interm-round-chip')) {
    el('interm-round-chip').textContent = `ROUND ${rNum} COMPLETE`;
  }
  const head = el('interm-headline');
  if (head) {
    head.classList.remove('win', 'loss', 'draw');
    if (roundRes.roundOutcome === 'win') {
      head.textContent = `YOU WON ROUND ${rNum}!`;
      head.classList.add('win');
    } else if (roundRes.roundOutcome === 'draw') {
      head.textContent = `ROUND ${rNum} DRAW!`;
      head.classList.add('draw');
    } else {
      head.textContent = `RIVAL TOOK ROUND ${rNum}`;
      head.classList.add('loss');
    }
  }
  if (el('interm-score')) {
    el('interm-score').textContent = `${myWins} – ${oppWins}`;
  }
  if (el('interm-reason')) {
    el('interm-reason').textContent = roundRes.reason || 'Round finished!';
  }
  if (el('interm-next-role')) {
    el('interm-next-role').textContent = nextIsTB
      ? `⚡ TIED! RANDOM TIEBREAKER ROUND 3 → YOU ARE ${nextMyRole}`
      : `🔄 SWAPPING ROLES FOR ROUND 2 → YOU ARE ${nextMyRole}`;
  }

  overlay.classList.remove('hidden');
}

async function show1v1MatchResult(result) {
  game.end1v1Match(result);
  el('hud').classList.add('hidden');
  el('match-countdown-overlay')?.classList.add('hidden');
  el('round-intermission-overlay')?.classList.add('hidden');
  el('baton-warning-pill')?.classList.add('hidden');
  el('btn-throw-baton')?.classList.add('hidden');
  el('mini-chat-bar')?.classList.add('hidden');

  const stamp = el('mres-stamp');
  if (stamp) {
    stamp.classList.remove('victory-stamp', 'draw-stamp', 'police-stamp');
    if (result.outcome === 'win') {
      stamp.textContent = 'SERIES VICTORY! 🏆';
      stamp.classList.add('victory-stamp');
    } else if (result.outcome === 'draw') {
      stamp.textContent = 'SERIES DRAW! ⚡';
      stamp.classList.add('draw-stamp');
    } else {
      stamp.textContent = 'SERIES DEFEAT';
    }
  }

  const seriesScoreEl = el('mres-series-score');
  if (seriesScoreEl) {
    const mw = Number(result.myWins ?? (result.outcome === 'win' ? 1 : 0));
    const ow = Number(result.oppWins ?? (result.outcome === 'loss' ? 1 : 0));
    const rCount = Number(result.roundNumber || 2);
    seriesScoreEl.textContent = `BEST-OF-3 · ${mw} – ${ow} (${rCount} ROUNDS)`;
  }

  el('mres-reason').textContent = result.reason || 'Match finished!';

  const myRole = result.myRole || 'thief';
  const oppRole = myRole === 'police' ? 'thief' : 'police';
  const myDist = Math.max(
    Math.floor(game.distance || 0),
    Number(result.finalDistances?.[myRole] || 0)
  );
  const oppDist = Number(result.finalDistances?.[oppRole] || mp.opponentState.distance || 0);

  el('mres-me-role').textContent = myRole === 'police' ? '👮 POLICE (YOU)' : '🏃 THIEF (YOU)';
  el('mres-me-name').innerHTML = flaggedNameHtml(
    lb.profile?.username || 'You',
    result.myCountry || lb.getCountryCode(),
    { flagClass: 'flag-sm' }
  );
  el('mres-me-dist').textContent = `${myDist}m`;

  el('mres-opp-role').textContent = oppRole === 'police' ? '👮 POLICE' : '🏃 THIEF';
  el('mres-opp-name').innerHTML = flaggedNameHtml(
    result.opponent?.username || 'Rival',
    result.opponent?.countryCode || 'NG',
    { flagClass: 'flag-sm' }
  );
  el('mres-opp-dist').textContent = `${oppDist}m`;

  const bonusNaira = result.outcome === 'win' ? 500 : result.outcome === 'draw' ? 200 : 0;
  const dur = Math.max(1, Math.round(result.durationSeconds || game.runDuration || 0));
  el('mres-meta').textContent = `Duration: ${dur}s • Earned: ₦${(
    Math.floor(game.naira || 0) + bonusNaira
  ).toLocaleString()}${bonusNaira ? ` (+₦${bonusNaira} bonus)` : ''}`;

  const rStatus = el('mres-rematch-status');
  if (rStatus) {
    rStatus.textContent = '';
    rStatus.classList.add('hidden');
  }
  const rematchBtn = el('btn-1v1-rematch');
  if (rematchBtn) {
    rematchBtn.disabled = false;
    rematchBtn.textContent = '⚔️ REMATCH';
  }

  el('match-result-modal')?.classList.remove('hidden');
  updateWalletUI();

  // Telemetry & Run Submission (internally flags is_bot_opponent without ever showing "BOT" to user!)
  const matchMode = result.isBot ? '1v1_bot' : '1v1_human';
  track('match_1v1_completed', {
    city: result.city || selectedCityId,
    match_mode: matchMode,
    role_selected: myRole,
    match_result: result.outcome,
    duration_seconds: dur,
    distance: myDist,
    is_bot: Boolean(result.isBot),
    device_type: telemetry.clientInfo.deviceType,
    screen_width: telemetry.clientInfo.screenWidth,
  });

  if (lb.hasProfile()) {
    const owned = store.data.owned || {};
    const itemsOwned =
      (owned.outfits?.length || 0) +
      (owned.jewelry?.length || 0) +
      (owned.sneakers?.length || 0) +
      (owned.vehicles?.length || 0);
    const roomUuid =
      result.roomId && !String(result.roomId).startsWith('local_') ? result.roomId : null;
    await lb.submitRun(myDist, Math.floor(game.naira || 0) + bonusNaira, {
      city: result.city || selectedCityId,
      durationSeconds: dur,
      heatReached: last1v1LocalStats?.heatLevel || game.heatLevel || 1,
      perksUsed: last1v1LocalStats?.perksUsed || game.perksUsed || 0,
      bustReason: result.reason || null,
      sessionId: telemetry.getSessionId(),
      wallet: store.data.wallet,
      itemsOwned,
      casualties: store.data.casualties,
      matchMode,
      roleSelected: myRole,
      matchResult: result.outcome,
      matchId: roomUuid,
      isBotOpponent: Boolean(result.isBot),
    });
    updatePlayerBadge();
    telemetry.syncNow();
  }
}

const mp = new MultiplayerClient(() => lb.profile, {
  onQueueTick(secLeft, _role, meta = {}) {
    const elapsedSec = Number(meta?.elapsedSec ?? 60 - secLeft);
    if (el('queue-role-chip')) {
      el('queue-role-chip').textContent = '⚔️ BEST-OF-3 · RANDOM ROLES';
    }
    if (el('queue-player-badge') && lb.hasProfile()) {
      el('queue-player-badge').innerHTML = flaggedNameHtml(lb.profile.username, lb.getCountryCode());
    }
    if (el('queue-title')) el('queue-title').textContent = 'SEARCHING FOR OPPONENT...';
    if (el('queue-countdown')) el('queue-countdown').textContent = `${secLeft}s`;
    const cityCfg = getCityConfig(selectedCityId);
    if (el('queue-sub')) {
      el('queue-sub').textContent =
        elapsedSec >= 50
          ? `No online player yet in ${cityCfg.name} — start now vs a Rival or wait ${secLeft}s!`
          : `Random Police/Thief in Round 1 (${cityCfg.name}) • Swap in Round 2 • Cancel anytime.`;
    }
    // Reveal "PLAY RIVAL NOW" ONLY after 50 seconds have elapsed!
    el('btn-play-rival-now')?.classList.toggle('hidden', elapsedSec < 50 || secLeft <= 0);
  },

  onMatched(matchPayload) {
    last1v1LocalStats = null;
    el('queue-modal')?.classList.add('hidden');
    el('match-result-modal')?.classList.add('hidden');
    el('round-intermission-overlay')?.classList.add('hidden');
    el('btn-play-rival-now')?.classList.add('hidden');
    game.start1v1Match(matchPayload);
  },

  onOpponentTick(oppState) {
    game.set1v1OpponentState(oppState);
    updateRivalHUD(game.distance, oppState);
  },

  onIncomingBaton({ lane }) {
    game.receiveIncomingBaton({ lane });
  },

  onBatonResult({ result }) {
    game.apply1v1RivalBatonFeedback({ result });
    if (result === 'stumbled') {
      pushMatchFeedToast('🏏 DIRECT HIT! Thief stumbling — throw again to arrest!', { isSelf: true });
    } else if (result === 'arrested') {
      pushMatchFeedToast('🚔 DOUBLE BATON STRIKE! Suspect arrested!', { isSelf: true });
    } else if (result === 'dodged') {
      pushMatchFeedToast('💨 Thief dodged your baton!', { isSelf: true });
    } else if (result === 'blocked') {
      pushMatchFeedToast('🛡️ Baton bounced off Thief’s vehicle!', { isSelf: true });
    }
  },

  onRivalStumbled({ reason }) {
    game.apply1v1RivalBatonFeedback({ result: 'stumbled', isObstacleStumble: true });
    pushMatchFeedToast(`⚠️ Suspect stumbled on ${escapeHtml(reason)}! Throw Baton now!`, { isSelf: true });
  },

  onCallout({ id, senderRole, senderName, senderCountry, isSelf }) {
    const item = QUICK_CALLOUTS.find((c) => c.id === id);
    if (!item) return;
    game.sfx.playCalloutStinger(id, !isSelf);
    const roleIcon = senderRole === 'police' ? '👮' : '🏃';
    const cc = senderCountry || (isSelf ? lb.getCountryCode() : mp.match?.opponent?.countryCode || 'NG');
    pushMatchFeedToast(
      `${item.icon} ${roleIcon} ${flaggedNameHtml(senderName, cc, { flagClass: 'flag-sm' })}: ${escapeHtml(item.text)}`,
      { isSelf }
    );
  },

  onChatMessage({ text, senderRole, senderName, senderCountry, isSelf }) {
    const roleIcon = senderRole === 'police' ? '👮' : '🏃';
    const cc = senderCountry || (isSelf ? lb.getCountryCode() : mp.match?.opponent?.countryCode || 'NG');
    pushMatchFeedToast(
      `💬 ${roleIcon} ${flaggedNameHtml(senderName, cc, { flagClass: 'flag-sm' })}: ${escapeHtml(text)}`,
      { isSelf, isChat: true }
    );
  },

  onRoundEnd(roundResult) {
    show1v1RoundIntermission(roundResult);
  },

  onMatchEnd(result) {
    show1v1MatchResult(result);
  },
});
function renderLobbyLiveStatus(status) {
  if (!status) return;
  const online = Math.max(1, Number(status.onlineCount || 1));
  const qTotal = Math.max(0, Number(status.queueTotal || 0));

  const onlineEl = el('lobby-online-text');
  if (onlineEl) {
    onlineEl.textContent = `${online} Online`;
  }

  const queueEl = el('lobby-queue-text');
  const liveBar = el('lobby-live-bar');
  const pitchEl = el('lobby-1v1-pitch');
  if (queueEl) {
    if (qTotal > 0) {
      queueEl.textContent = `${qTotal} in 1v1 Queue — Instant Match!`;
      liveBar?.classList.add('match-ready');
      if (pitchEl) pitchEl.textContent = 'Tap now for an instant Best-of-3 1v1 (random Police/Thief)!';
    } else {
      queueEl.textContent = '0 in 1v1 Queue';
      liveBar?.classList.remove('match-ready');
      if (pitchEl) pitchEl.textContent = 'Join the queue for Best-of-3 1v1 • Random Police & Thief rounds';
    }
  }

  const badge = el('btn-1v1-queue-badge');
  if (badge) {
    if (qTotal > 0) {
      badge.textContent = `${qTotal} LIVE`;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  const qMeta = el('queue-live-meta');
  if (qMeta) {
    qMeta.textContent = `${online} Online · ${qTotal} player${qTotal === 1 ? '' : 's'} in 1v1 queue`;
  }
}

window.__mpClient = mp;
mp.startLobbyWatch(renderLobbyLiveStatus);

async function start1v1QueueFlow() {
  if (!navigator.onLine) {
    alert('📶 Connect to mobile data or Wi-Fi to play 1v1 Live Multiplayer!\n\nSolo Mode works 100% offline with zero data.');
    return;
  }
  if (!lb.hasProfile()) {
    openUsernameModal('register');
    return;
  }
  game.unlockAudio();
  el('queue-error')?.classList.add('hidden');
  el('match-result-modal')?.classList.add('hidden');
  el('round-intermission-overlay')?.classList.add('hidden');
  el('btn-play-rival-now')?.classList.add('hidden');
  if (el('queue-player-badge') && lb.hasProfile()) {
    el('queue-player-badge').innerHTML = flaggedNameHtml(lb.profile.username, lb.getCountryCode());
  }
  el('queue-modal')?.classList.remove('hidden');

  const specs = store.getEquippedSpecs();
  const policeChar = specs.policeChar?.id || 'officer_musa';
  const thiefChar = specs.thiefChar?.id || 'tunde_234';

  const res = await mp.startQueue({
    city: selectedCityId,
    policeChar,
    thiefChar,
    charId: thiefChar,
  });

  if (!res.ok && !res.cancelled) {
    if (res.sessionInvalid) {
      el('queue-modal')?.classList.add('hidden');
      await promptExpiredSessionRecovery(
        'Your session expired on this device. Sign in once to jump straight into 1v1 Multiplayer & sync your scores!',
        'find_1v1'
      );
      return;
    }
    const qErr = el('queue-error');
    if (qErr) {
      qErr.textContent = res.error || 'Could not join matchmaking queue.';
      qErr.classList.remove('hidden');
    }
  }
}

// ==================== CASUALTIES & MILESTONES MODAL ====================

function renderCasualtiesModal() {
  const c = store.data.casualties;
  el('cas-police').textContent = String(c.policeHit);
  el('cas-hawkers').textContent = String(c.hawkersHit);
  el('cas-vehicles').textContent = String(c.vehiclesWrecked);
  el('cas-stalls').textContent = String(c.stallsTrashed);

  const list = el('cas-milestones-list');
  list.innerHTML = CASUALTY_MILESTONES.map((m) => {
    const val = store.getStatValue(m.stat);
    const pct = Math.min(100, Math.round((val / m.target) * 100));
    const claimed = store.data.claimedMilestones.includes(m.id);
    const ready = !claimed && val >= m.target;
    const btnHtml = claimed
      ? `<button type="button" class="ms-action-btn claimed" disabled>✓ CLAIMED</button>`
      : ready
      ? `<button type="button" class="ms-action-btn claim" data-claim="${m.id}">CLAIM ₦${m.reward.toLocaleString()}</button>`
      : `<button type="button" class="ms-action-btn locked" disabled>${val}/${m.target}</button>`;

    return `
      <div class="milestone-row ${ready ? 'ready' : ''}">
        <div class="milestone-info">
          <div class="milestone-title">${m.icon} ${m.title} • <span style="color:#ffd13b">+₦${m.reward.toLocaleString()}</span></div>
          <div class="milestone-desc">${m.desc}</div>
          <div class="ms-bar-track"><div class="ms-bar-fill" style="width:${pct}%"></div></div>
        </div>
        ${btnHtml}
      </div>
    `;
  }).join('');

  list.querySelectorAll('[data-claim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-claim');
      const res = store.claimMilestone(id);
      if (res.ok) {
        game.unlockAudio();
        game.sfx.playMoneyBurst();
        updateWalletUI();
        renderCasualtiesModal();
        track('milestone_claimed', { id, reward: res.reward });
      }
    });
  });
}

function openCasualtiesModal() {
  renderCasualtiesModal();
  el('casualties-modal').classList.remove('hidden');
}

// ==================== SHOP & LUXURY GARAGE MODAL ====================

function showShopMessage(text, isErr = false) {
  const fb = el('shop-feedback');
  fb.textContent = text;
  fb.classList.remove('hidden', 'err');
  if (isErr) fb.classList.add('err');
}

function renderShopModal() {
  updateWalletUI();
  el('shop-tabs').querySelectorAll('.shop-tab').forEach((t) => {
    t.classList.toggle('active', t.getAttribute('data-tab') === activeShopTab);
  });

  // Live 3D showroom preview: Car on Cars/Plate tabs, Police on Police tab, Thief on Runners/Gear tabs!
  const showCar = activeShopTab === 'vehicles' || activeShopTab === 'extras';
  const previewRole =
    activeShopTab === 'policeChars' ? 'police' : activeShopTab === 'thiefChars' ? 'thief' : null;
  game.setGaragePreview(showCar, previewRole);

  const container = el('shop-content');

  if (activeShopTab === 'powerups') {
    const shieldCount = store.data.streetShields || 0;
    const upgradeRows = POWERUP_UPGRADE_SPECS.map((spec) => {
      const lvl = store.getPowerupLevel(spec.id);
      const dur = store.getPowerupDuration(spec.id);
      const isMax = lvl >= spec.maxLevel;
      const price = store.getPowerupUpgradePrice(spec.id);
      const canAfford = store.data.wallet >= price;
      const pips = Array.from({ length: spec.maxLevel }, (_, i) => `<span class="powerup-pip ${i < lvl ? 'filled' : ''}"></span>`).join('');
      return `
        <div class="shop-item-card">
          <div class="shop-item-left">
            <div class="shop-item-name">${spec.icon} ${escapeHtml(spec.name)} <span class="shop-tier-num">LV.${lvl}</span></div>
            <div class="shop-item-desc">${escapeHtml(spec.desc)} · <strong>${dur.toFixed(1)}s</strong></div>
            <div class="powerup-lvl-pips">${pips}</div>
          </div>
          <button type="button" class="shop-buy-btn ${isMax ? 'active' : canAfford ? 'buy' : 'buy locked-price'}" data-upgrade-pu="${spec.id}" ${isMax ? 'disabled' : ''}>
            ${isMax ? '✓ MAX' : `₦${price.toLocaleString()}`}
          </button>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="shop-item-card equipped">
        <div class="shop-item-left">
          <div class="shop-item-name">🛡️ Street Shield (Double-Tap Aura)</div>
          <div class="shop-item-desc">Double-tap screen (or tap 🛡️) mid-run to absorb 1 fatal crash! Owned: <strong>${shieldCount}</strong></div>
        </div>
        <button type="button" id="btn-buy-shield-1" class="shop-buy-btn ${store.data.wallet >= STREET_SHIELD_PRICE ? 'buy' : 'buy locked-price'}">
          +1 · ₦${STREET_SHIELD_PRICE.toLocaleString()}
        </button>
      </div>
      ${upgradeRows}
    `;

    el('btn-buy-shield-1')?.addEventListener('click', () => {
      const res = store.buyStreetShield(1);
      if (!res.ok) {
        showShopMessage(res.error, true);
      } else {
        game.unlockAudio();
        game.sfx.playShieldActivate();
        showShopMessage(`🛡️ Street Shield added! You now carry ${res.shields}.`);
        renderShopModal();
        track('street_shield_bought');
      }
    });

    container.querySelectorAll('[data-upgrade-pu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-upgrade-pu');
        const res = store.upgradePowerup(key);
        if (!res.ok) {
          showShopMessage(res.error, true);
        } else {
          game.unlockAudio();
          game.sfx.playPowerupPickup(key);
          showShopMessage(`⚡ Upgraded to Level ${res.level} (${res.duration.toFixed(1)}s)!`);
          renderShopModal();
          track('powerup_upgraded', { powerup: key, level: res.level });
        }
      });
    });
    return;
  }

  if (activeShopTab === 'extras') {
    const unlocked = store.data.customPlateUnlocked;
    const plateBtnText = unlocked
      ? 'UPDATE PLATE (FREE)'
      : `UNLOCK & SAVE (₦${CUSTOM_PLATE_PRICE.toLocaleString()})`;

    container.innerHTML = `
      <div class="shop-item-card">
        <div>
          <div class="shop-item-name">❤️ Extra Life (Second Wind)</div>
          <div class="shop-item-desc">Survive a fatal crash and keep running! Owned: <strong>${store.data.extraLives}</strong></div>
        </div>
        <button type="button" id="btn-buy-life" class="shop-buy-btn buy">₦${EXTRA_LIFE_PRICE.toLocaleString()}</button>
      </div>

      <div class="shop-item-card" style="flex-direction:column; align-items:stretch;">
        <div class="shop-item-name">🪪 Custom Nigerian Plate Number</div>
        <div class="shop-item-desc">Displayed live on your GLE, Urraco, Brabus, Cullinan &amp; Uber!</div>
        <div class="plate-preview-box">
          <div class="plate-preview-top">FEDERAL REPUBLIC OF NIGERIA</div>
          <div id="plate-preview-live" class="plate-preview-text">${escapeHtml(store.data.plateText)}</div>
        </div>
        <form id="plate-form" style="display:flex; flex-direction:column; gap:8px;">
          <input id="input-plate-text" type="text" class="text-input compact" maxlength="10" value="${escapeHtml(store.data.plateText)}" placeholder="e.g. ODOGWU 1" />
          <button type="submit" class="save-pw-btn" style="padding:10px 14px;">${plateBtnText}</button>
        </form>
      </div>
    `;

    el('btn-buy-life').addEventListener('click', () => {
      const res = store.buyExtraLife();
      if (!res.ok) {
        showShopMessage(res.error, true);
      } else {
        game.unlockAudio();
        game.sfx.playCoin(5);
        showShopMessage(`❤️ Extra Life added! You now have ${res.lives}.`);
        renderShopModal();
        track('extra_life_bought');
      }
    });

    const pInput = el('input-plate-text');
    pInput.addEventListener('input', () => {
      el('plate-preview-live').textContent = (pInput.value || 'EKO 234').toUpperCase();
    });

    el('plate-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.saveCustomPlate(pInput.value);
      if (!res.ok) {
        showShopMessage(res.error, true);
      } else {
        game.unlockAudio();
        game.sfx.playMoneyBurst();
        game.applyCosmetics(true);
        showShopMessage(`🪪 Custom plate "${res.plateText}" mounted on your ride!`);
        renderShopModal();
        track('custom_plate_saved');
      }
    });
    return;
  }

  const items = store.getCategoryItems(activeShopTab);
  const ownedList = store.data.owned[activeShopTab] || [];
  const isCharTab = activeShopTab === 'thiefChars' || activeShopTab === 'policeChars';
  const equipKey =
    activeShopTab === 'thiefChars'
      ? 'thiefChar'
      : activeShopTab === 'policeChars'
      ? 'policeChar'
      : activeShopTab === 'outfits'
      ? 'outfit'
      : activeShopTab === 'jewelry'
      ? 'jewelry'
      : activeShopTab === 'sneakers'
      ? 'sneaker'
      : 'vehicle';

  const countSuffix = isCharTab
    ? `${SHOP_CATALOG[activeShopTab].length} Playable Icons`
    : `${SHOP_CATALOG[activeShopTab].length}+ (∞ Endless)`;

  const metaHtml = `
    <div class="shop-meta-bar">
      <span>OWNED: <strong>${ownedList.length}</strong> / ${countSuffix}</span>
      <span>Tap 👁️ to preview in 3D</span>
    </div>
  `;

  container.innerHTML =
    metaHtml +
    items
      .map((item, idx) => {
        const owned = ownedList.includes(item.id) || item.price === 0;
        const equipped = store.data.equipped[equipKey] === item.id;
        const canAfford = store.data.wallet >= item.price;
        const btnClass = equipped ? 'active' : owned ? 'equip' : canAfford ? 'buy' : 'buy locked-price';
        const btnLabel = equipped
          ? '✓ EQUIPPED'
          : owned
          ? 'EQUIP'
          : `₦${item.price.toLocaleString()}`;

        const tagHtml =
          isCharTab && item.tag
            ? `<div class="shop-char-tag ${activeShopTab === 'policeChars' ? 'police' : ''}">${escapeHtml(item.tag)}</div>`
            : '';

        let perkHtml = '';
        if (isCharTab && item.perkLabel) {
          perkHtml = `<div class="shop-perk-pill">${escapeHtml(item.perkLabel)}</div>`;
        } else if (!isCharTab) {
          const micro = getGearMicroPerk(activeShopTab, item);
          if (micro && micro.label) {
            const cls = item.price <= 0 ? 'starter' : 'gear';
            perkHtml = `<div class="shop-perk-pill ${cls}">${escapeHtml(micro.label)}</div>`;
          }
        }

        return `
          <div class="shop-item-card ${equipped ? 'equipped' : ''}">
            <div class="shop-item-left">
              ${tagHtml}
              <div class="shop-item-name"><span class="shop-tier-num">#${idx + 1}</span> ${escapeHtml(item.name)}</div>
              <div class="shop-item-desc">${escapeHtml(item.desc)}</div>
              ${perkHtml}
            </div>
            <div class="shop-item-actions">
              <button type="button" class="shop-preview-btn" data-preview-id="${item.id}" title="Preview in 3D">👁️</button>
              <button type="button" class="shop-buy-btn ${btnClass}" data-shop-id="${item.id}" ${equipped ? 'disabled' : ''}>
                ${btnLabel}
              </button>
            </div>
          </div>
        `;
      })
      .join('');

  container.querySelectorAll('[data-preview-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-preview-id');
      const item = items.find((x) => x.id === id);
      if (!item) return;
      const previewSpecs = { ...store.getEquippedSpecs(), [equipKey]: item };
      game.applyCosmetics(showCar, previewSpecs, previewRole);
      showShopMessage(`👁️ Previewing ${item.name} in 3D!`);
    });
  });

  container.querySelectorAll('[data-shop-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-shop-id');
      const res = store.buyOrEquip(activeShopTab, id);
      if (!res.ok) {
        showShopMessage(res.error, true);
        return;
      }
      // Equipping a Runner or Police character automatically activates that role so it's ready to play!
      if (activeShopTab === 'thiefChars' && store.getRole() !== 'thief') {
        game.setRole('thief');
      } else if (activeShopTab === 'policeChars' && store.getRole() !== 'police') {
        game.setRole('police');
      }
      game.unlockAudio();
      if (res.action === 'bought') {
        game.sfx.playMoneyBurst();
        showShopMessage(`🎉 Unlocked & equipped ${res.item.name}!`);
        track('shop_item_bought', { category: activeShopTab, id });
      } else {
        game.sfx.playCoin(3);
        showShopMessage(`✅ Equipped ${res.item.name}!`);
      }
      game.applyCosmetics(showCar, null, previewRole);
      updateRoleAndCharacterUI();
      renderShopModal();
    });
  });
}

function openShopModal(tab = 'outfits') {
  activeShopTab = tab;
  el('shop-feedback').classList.add('hidden');
  el('shop-modal').classList.remove('hidden');
  renderShopModal();
}

el('shop-tabs').querySelectorAll('.shop-tab').forEach((tabBtn) => {
  tabBtn.addEventListener('click', () => {
    activeShopTab = tabBtn.getAttribute('data-tab');
    el('shop-feedback').classList.add('hidden');
    renderShopModal();
  });
});

let cityCountryFilter = 'ALL';

function selectCity(id, startImmediately = false) {
  if (!id) return;
  selectedCityId = id;
  localStorage.setItem('pat_selected_city', id);
  game.unlockAudio();
  game.sfx.playCoin(3);
  game.setCity(id);
  renderCitySelector();
updateRoleAndCharacterUI();
  renderCitiesShowcaseModal();
  telemetry.syncNow();
  track('city_selected', { city: id });
  if (startImmediately) {
    el('cities-modal')?.classList.add('hidden');
    game.restartImmediate();
  }
}

function renderCitySelector() {
  ui.setCityHUD(getCityConfig(selectedCityId));
}

function renderCitiesShowcaseModal() {
  const list = el('cities-showcase-list');
  if (!list) return;
  const filtered = CITY_ORDER.filter((id) => {
    if (cityCountryFilter === 'ALL') return true;
    return getCityConfig(id).country === cityCountryFilter;
  });

  list.innerHTML = filtered
    .map((id) => {
      const c = getCityConfig(id);
      const isActive = id === selectedCityId;
      const stopsPreview = (c.busStops || c.zones || []).slice(0, 3).join(' • ');
      return `
        <button type="button" class="city-showcase-card ${isActive ? 'active' : ''}" data-showcase-city="${id}">
          <div class="city-sc-top">
            <span class="city-sc-name">${renderFlagHtml(c.country || 'NG', 'flag-sm')} ${escapeHtml(c.name)} ${isActive ? '✓' : ''}</span>
            <span class="city-sc-env">${escapeHtml(c.environmentBadge || c.stateTag)}</span>
          </div>
          <div class="city-sc-meta">${escapeHtml(c.vehicle.name)} • ${escapeHtml(c.foodPerk.name)}</div>
          <div class="city-sc-stops">🚏 ${escapeHtml(stopsPreview)}</div>
        </button>
      `;
    })
    .join('');

  list.querySelectorAll('[data-showcase-city]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectCity(btn.getAttribute('data-showcase-city'), false);
      el('cities-modal').classList.add('hidden');
    });
  });
}

function openCitiesModal() {
  renderCitiesShowcaseModal();
  el('cities-modal').classList.remove('hidden');
}

el('city-country-tabs')?.querySelectorAll('.shop-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    cityCountryFilter = tab.getAttribute('data-country') || 'ALL';
    el('city-country-tabs')
      .querySelectorAll('.shop-tab')
      .forEach((b) => b.classList.toggle('active', b === tab));
    renderCitiesShowcaseModal();
  });
});

renderCitySelector();
updateRoleAndCharacterUI();

// Unlock Web Audio + preload Nigerian voiceovers immediately on ANY first user gesture!
['pointerdown', 'touchstart', 'keydown'].forEach((evt) => {
  window.addEventListener(
    evt,
    () => {
      game.unlockAudio();
    },
    { once: true, passive: true }
  );
});

// Initial Profile Check: prompt new players for unique username, or verify & auto-sync returning sessions!
updatePlayerBadge();
if (!lb.hasProfile()) {
  openUsernameModal('register');
} else {
  (async () => {
    const check = await lb.verifySession();
    if (check?.ok && check.valid) {
      updatePlayerBadge();
      const syncRes = await lb.syncUnsavedScores(game.bestDist, game.bestNaira, selectedCityId);
      if (syncRes.synced > 0) {
        game.bestDist = Math.max(game.bestDist, lb.profile?.best_distance || 0);
        localStorage.setItem('pat_best_dist', String(game.bestDist));
        updatePlayerBadge();
      }
    } else if (check?.ok && check.valid === false) {
      await promptExpiredSessionRecovery(
        `Session refresh needed for @${check.username || lb.profile?.username}. Sign in once — multi-device login now stays active permanently and your ${Math.max(game.bestDist, 0)}m best run will sync to the global board!`
      );
    }
  })();
}

el('btn-sync-signin')?.addEventListener('click', () => {
  promptExpiredSessionRecovery(
    'Enter your password once to save your run & sync your highest distance to the global leaderboard!',
    'refresh_gameover_lb'
  );
});

// Country Flag Picker & Auth Country Preview Wiring
el('btn-player-flag')?.addEventListener('click', openCountryPickerModal);
el('btn-close-country')?.addEventListener('click', () => {
  el('country-modal')?.classList.add('hidden');
});
el('input-country')?.addEventListener('change', (e) => {
  const prev = el('auth-flag-preview');
  if (prev) prev.innerHTML = renderFlagHtml(e.target.value, 'flag-lg');
});

// Username / Sign-in Form Handling
el('btn-auth-toggle').addEventListener('click', () => {
  setAuthMode(authMode === 'register' ? 'login' : 'register');
});

el('username-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = el('input-username').value.trim();
  const password = el('input-login-password').value;
  const countryCode = el('input-country')?.value || detectCountryCode();
  const submitBtn = el('btn-auth-submit');

  el('auth-error').classList.add('hidden');
  submitBtn.disabled = true;
  submitBtn.textContent = authMode === 'login' ? 'SIGNING IN...' : 'CHECKING TAG...';

  try {
    if (authMode === 'login') {
      const res = await lb.login(username, password);
      if (!res.ok) {
        showAuthError(res.error || 'Could not sign in.');
      } else {
        track('player_registered');
        el('username-modal').classList.add('hidden');
        // Flush any unsynced runs & recover any higher local personal best immediately!
        await lb.syncUnsavedScores(game.bestDist, game.bestNaira, selectedCityId);
        game.bestDist = Math.max(game.bestDist, lb.profile?.best_distance || 0);
        localStorage.setItem('pat_best_dist', String(game.bestDist));
        updatePlayerBadge();
        telemetry.syncNow();
        pwa.tryAutoPromptAfterLogin();

        const nextAction = pendingAuthContinuation;
        pendingAuthContinuation = null;
        if (nextAction === 'find_1v1') {
          start1v1QueueFlow();
        } else if (nextAction === 'refresh_gameover_lb') {
          el('session-sync-box')?.classList.add('hidden');
          const board = await lb.getLeaderboard(10);
          if (board.ok && board.me) {
            el('go-rank').textContent = `#${board.me.rank} / ${board.total_players}`;
            el('go-best').textContent = `${Math.max(game.bestDist, board.me.best_distance || 0)}m`;
          }
          renderGameOverLeaderboard(board);
        }
      }
    } else {
      const res = await lb.register(username, countryCode);
      if (!res.ok) {
        if (res.error === 'taken') {
          if (res.has_password) {
            setAuthMode('login', res.username || username);
            showAuthError(`"${username}" is already registered. Enter your password to sign in, or switch back to pick a new tag.`);
          } else {
            showAuthError(`"${username}" is already taken — please pick another unique username!`);
          }
        } else {
          showAuthError(res.error || 'Invalid username.');
        }
      } else {
        track('player_registered');
        el('username-modal').classList.add('hidden');
        updatePlayerBadge();
        telemetry.syncNow();
        pwa.tryAutoPromptAfterLogin();
        const nextAction = pendingAuthContinuation;
        pendingAuthContinuation = null;
        if (nextAction === 'find_1v1') {
          start1v1QueueFlow();
        }
      }
    }
  } catch (err) {
    showAuthError('Network error — please try again.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = authMode === 'login' ? 'SIGN IN' : 'ENTER LAGOS';
  }
});

// Post-First-Game Password Security Form
el('secure-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pw = el('input-new-password').value;
  const btn = el('btn-save-password');
  const msg = el('secure-msg');
  btn.disabled = true;
  btn.textContent = '...';

  try {
    const res = await lb.setPassword(pw);
    if (res.ok) {
      track('account_secured');
      msg.textContent = '✅ Account secured! Your username is now password-protected.';
      msg.style.color = '#19e07e';
      msg.classList.remove('hidden');
      el('secure-form').classList.add('hidden');
      updatePlayerBadge();
    } else {
      msg.textContent = res.error || 'Could not set password.';
      msg.style.color = '#ff6b6b';
      msg.classList.remove('hidden');
    }
  } catch {
    msg.textContent = 'Network error — try again.';
    msg.style.color = '#ff6b6b';
    msg.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = 'LOCK';
  }
});

// Buttons
function handlePlayRequest() {
  if (!lb.hasProfile() && navigator.onLine) {
    openUsernameModal('register');
    return;
  }
  track('run_started', { city: selectedCityId });
  game.startIntro();
}

el('btn-play').addEventListener('click', handlePlayRequest);
el('btn-find-1v1')?.addEventListener('click', start1v1QueueFlow);
el('btn-cancel-queue')?.addEventListener('click', async () => {
  await mp.cancelQueue();
  el('queue-modal')?.classList.add('hidden');
});

el('btn-1v1-rematch')?.addEventListener('click', async () => {
  const btn = el('btn-1v1-rematch');
  const status = el('mres-rematch-status');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'REQUESTING...';
  }
  const res = await mp.requestRematch();
  if (!res.ok) {
    if (btn) {
      btn.disabled = false;
      btn.textContent = '⚔️ REMATCH';
    }
    if (status) {
      status.textContent = res.error || 'Could not start rematch.';
      status.style.color = '#ff6b6b';
      status.classList.remove('hidden');
    }
  } else if (res.waitingForOpponent) {
    if (btn) btn.textContent = 'WAITING FOR RIVAL...';
    if (status) {
      status.textContent = '⏳ Rematch requested — waiting for opponent to accept...';
      status.style.color = '#ffd13b';
      status.classList.remove('hidden');
    }
  }
});

el('btn-1v1-requeue')?.addEventListener('click', async () => {
  await mp.leaveAll();
  game.exit1v1ToMenu();
  start1v1QueueFlow();
});

el('btn-1v1-menu')?.addEventListener('click', async () => {
  await mp.leaveAll();
  game.exit1v1ToMenu();
});

el('btn-play-rival-now')?.addEventListener('click', () => {
  el('btn-play-rival-now')?.classList.add('hidden');
  mp.startBotMatchNow();
});

// Prevent touch events on Baton Throw, Shield Button, Callouts Bar & Mini Chat from triggering canvas swipes/jumps!
['btn-throw-baton', 'btn-use-shield', 'callouts-bar', 'mini-chat-bar'].forEach((id) => {
  const node = el(id);
  if (!node) return;
  ['touchstart', 'touchmove', 'pointerdown'].forEach((evt) => {
    node.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
  });
});

el('btn-throw-baton')?.addEventListener('click', (e) => {
  e.stopPropagation();
  game.throwBaton();
});

el('btn-use-shield')?.addEventListener('click', (e) => {
  e.stopPropagation();
  game.activateStreetShield();
});

// Quick Callout Buttons (1.5s cooldown per tap!)
el('callouts-bar')
  ?.querySelectorAll('.callout-btn')
  .forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const cid = btn.getAttribute('data-callout');
      const res = mp.sendCallout(cid);
      if (res.ok) {
        const allBtns = el('callouts-bar').querySelectorAll('.callout-btn');
        allBtns.forEach((b) => b.classList.add('on-cooldown'));
        setTimeout(() => {
          allBtns.forEach((b) => b.classList.remove('on-cooldown'));
        }, CALLOUT_COOLDOWN_MS);
      }
    });
  });

// Mute/Unmute Opponent Callouts & Chat Toasts
el('btn-mute-callouts')?.addEventListener('click', (e) => {
  e.stopPropagation();
  const muted = game.sfx.toggleCalloutsMute();
  const btn = el('btn-mute-callouts');
  btn.textContent = muted ? '🔕' : '🔔';
  btn.classList.toggle('muted-on', muted);
  if (muted && el('match-feed')) {
    el('match-feed').innerHTML = '';
  }
});

// Collapsible Mini Chat Bar (non-blocking, zero auto-pause!)
el('btn-toggle-chat')?.addEventListener('click', (e) => {
  e.stopPropagation();
  const bar = el('mini-chat-bar');
  const open = bar.classList.toggle('hidden') === false;
  el('btn-toggle-chat').classList.toggle('chat-open', open);
  if (open) {
    setTimeout(() => el('mini-chat-input')?.focus(), 40);
  } else {
    el('mini-chat-input')?.blur();
  }
});

el('btn-chat-close')?.addEventListener('click', (e) => {
  e.stopPropagation();
  el('mini-chat-bar')?.classList.add('hidden');
  el('btn-toggle-chat')?.classList.remove('chat-open');
  el('mini-chat-input')?.blur();
});

el('mini-chat-bar')?.addEventListener('submit', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const input = el('mini-chat-input');
  const res = mp.sendChatMessage(input.value);
  if (res.ok) {
    input.value = '';
    el('mini-chat-bar')?.classList.add('hidden');
    el('btn-toggle-chat')?.classList.remove('chat-open');
    input.blur();
  } else if (res.error) {
    pushMatchFeedToast(`⚠️ ${res.error}`, { isSelf: true, isChat: true });
  }
});
el('btn-retry').addEventListener('click', () => {
  track('run_started', { city: selectedCityId });
  game.restartImmediate();
});

async function shareGameChallenge(text, btnEl) {
  const url = 'https://police-and-thief.vercel.app/';
  const title = 'Police & Thief — West Africa Run';
  track('share_clicked', { city: selectedCityId });
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch {}
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    if (btnEl) {
      const orig = btnEl.textContent;
      btnEl.textContent = '✅ LINK COPIED — PASTE IN WHATSAPP / X!';
      setTimeout(() => (btnEl.textContent = orig), 2200);
    }
  } catch {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener');
  }
}

el('btn-share-go')?.addEventListener('click', () => {
  const city = getCityConfig(selectedCityId);
  const dist = el('go-distance')?.textContent || `${Math.floor(game.distance || 0)}m`;
  const naira = el('go-naira')?.textContent || '₦0';
  const roleWord = game.role === 'police' ? `patrolled ${city.name}` : `outran the ${city.name} Patrol`;
  const msg = `🚨 I just ${roleWord} for ${dist} & grabbed ${naira} in Police & Thief! Think you can beat me or face me in 1v1? Free to play (works offline too!):`;
  shareGameChallenge(msg, el('btn-share-go'));
});

el('btn-share-1v1')?.addEventListener('click', () => {
  const stamp = el('mres-stamp')?.textContent || '1v1 MATCH';
  const score = el('mres-series-score')?.textContent || '';
  const msg = `⚔️ ${stamp} (${score}) in Police & Thief 1v1 Multiplayer! Jump into the queue and challenge me across Lagos, Accra & 13 West African cities:`;
  shareGameChallenge(msg, el('btn-share-1v1'));
});
el('btn-return-home-go')?.addEventListener('click', () => {
  game.returnToMenu();
  updateRoleAndCharacterUI();
  updateWalletUI();
  mp.fetchLobbyStatus();
});
el('btn-return-home-pause')?.addEventListener('click', () => {
  el('pause-screen')?.classList.add('hidden');
  game.returnToMenu();
  updateRoleAndCharacterUI();
  updateWalletUI();
  mp.fetchLobbyStatus();
});
el('btn-change-city-go').addEventListener('click', () => {
  game.returnToMenu();
  openCitiesModal();
});
el('btn-change-city-pause').addEventListener('click', () => {
  game.returnToMenu();
  openCitiesModal();
});
el('btn-open-cities-modal')?.addEventListener('click', openCitiesModal);
el('lobby-live-bar')?.addEventListener('click', start1v1QueueFlow);
el('city-header-chip')?.addEventListener('click', openCitiesModal);
el('btn-close-cities')?.addEventListener('click', () => el('cities-modal').classList.add('hidden'));
el('btn-try-next-city')?.addEventListener('click', () => {
  const nextId = el('btn-try-next-city').getAttribute('data-next-city');
  if (nextId) selectCity(nextId, true);
});
el('btn-pause').addEventListener('click', () => game.togglePause());
el('btn-resume').addEventListener('click', () => game.togglePause());
el('btn-restart-pause').addEventListener('click', () => game.restartImmediate());
el('btn-open-lb').addEventListener('click', openFullLeaderboard);
el('btn-go-full-lb').addEventListener('click', openFullLeaderboard);
el('btn-close-lb').addEventListener('click', () => el('leaderboard-modal').classList.add('hidden'));
el('btn-open-casualties').addEventListener('click', openCasualtiesModal);
el('btn-cas-go').addEventListener('click', openCasualtiesModal);
el('btn-close-casualties').addEventListener('click', () => el('casualties-modal').classList.add('hidden'));

// ==================== MISSIONS & DAILY LETTER HUNT MODAL ====================
function renderMissionsModal() {
  const multEl = el('missions-mult-val');
  if (multEl) multEl.textContent = `×${store.data.scoreMultiplier || 1}`;
  const list = el('missions-list');
  if (list) {
    const missions = store.data.activeMissions || [];
    list.innerHTML = missions
      .map((m) => {
        const pct = Math.min(100, Math.round(((m.progress || 0) / Math.max(1, m.target)) * 100));
        return `
          <div class="mission-row ${m.done ? 'done' : ''}">
            <div class="mission-top">
              <span>${m.icon} ${escapeHtml(m.label)}</span>
              <span class="mission-prog-txt">${m.done ? '✓ DONE' : `${Math.floor(m.progress || 0).toLocaleString()} / ${m.target.toLocaleString()}`}</span>
            </div>
            <div class="ms-bar-track" style="margin-top:6px"><div class="ms-bar-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      })
      .join('');
  }
  const dw = el('missions-daily-word');
  if (dw) {
    const dl = store.getDailyLetterState(selectedCityId);
    const tiles = dl.word
      .split('')
      .map((ch, idx) => `<span class="dl-tile ${idx < dl.collectedCount ? 'got' : ''}">${ch}</span>`)
      .join('');
    dw.innerHTML = `
      <div class="daily-word-tiles">${tiles}</div>
      <div class="daily-word-meta">
        ${
          dl.claimed
            ? '🎉 Today’s City Word Completed! Come back tomorrow for a fresh +₦2,500 & 🛡️ reward.'
            : `Collect glowing 3D letters while running in Solo Mode (${dl.collectedCount}/${dl.word.length}) to unlock ₦2,500 + 1 Free Street Shield!`
        }
      </div>
    `;
  }
}

function openMissionsModal() {
  renderMissionsModal();
  el('missions-modal')?.classList.remove('hidden');
}

el('btn-open-missions')?.addEventListener('click', openMissionsModal);
el('start-best-row')?.addEventListener('click', openMissionsModal);
el('btn-close-missions')?.addEventListener('click', () => el('missions-modal')?.classList.add('hidden'));
el('btn-missions-to-powerups')?.addEventListener('click', () => {
  el('missions-modal')?.classList.add('hidden');
  openShopModal('powerups');
});

// ==================== OFFLINE PWA MANAGER & DOWNLOAD PROMPTS ====================
function updateOfflineUI(isOnline) {
  el('offline-pill')?.classList.toggle('hidden', isOnline);
  const duelBtn = el('btn-find-1v1');
  if (duelBtn) {
    duelBtn.style.opacity = isOnline ? '' : '0.52';
    duelBtn.title = isOnline ? 'Find 1v1 Match' : 'Requires data/Wi-Fi — Solo Mode works offline!';
  }
  const liveBar = el('lobby-live-bar');
  if (liveBar && !isOnline) {
    const oTxt = el('lobby-online-text');
    const qTxt = el('lobby-queue-text');
    const pTxt = el('lobby-1v1-pitch');
    if (oTxt) oTxt.textContent = 'Offline Mode';
    if (qTxt) qTxt.textContent = 'Solo Ready (Zero Data)';
    if (pTxt) pTxt.textContent = 'Connect to data/Wi-Fi to join 1v1 Live Multiplayer';
  } else if (isOnline) {
    mp.startLobbyWatch(renderLobbyLiveStatus);
    if (localStorage.getItem('pat_offline_pending_sync') === '1' && lb.hasProfile()) {
      localStorage.removeItem('pat_offline_pending_sync');
      lb.syncUnsavedScores(game.bestDist, game.bestNaira, selectedCityId).then(() => updatePlayerBadge());
    }
  }
}

function openPwaInstallModal() {
  const modal = el('pwa-install-modal');
  if (!modal) return;
  const iosGuide = el('pwa-ios-guide');
  const genGuide = el('pwa-generic-guide');
  const confirmBtn = el('btn-pwa-confirm-install');
  const statusEl = el('pwa-install-status');
  if (statusEl) statusEl.classList.add('hidden');

  if (pwa.deferredPrompt) {
    iosGuide?.classList.add('hidden');
    genGuide?.classList.add('hidden');
    confirmBtn?.classList.remove('hidden');
  } else if (pwa.isIOS()) {
    iosGuide?.classList.remove('hidden');
    genGuide?.classList.add('hidden');
    confirmBtn?.classList.add('hidden');
  } else {
    iosGuide?.classList.add('hidden');
    genGuide?.classList.remove('hidden');
    confirmBtn?.classList.add('hidden');
  }
  modal.classList.remove('hidden');
}

function refreshPwaChip({ native = false, ios = false, installed = false } = {}) {
  const chip = el('btn-pwa-install');
  if (!chip) return;
  if (installed) {
    chip.classList.add('hidden');
    return;
  }
  chip.classList.remove('hidden');
  const lbl = el('pwa-install-label');
  if (lbl) {
    lbl.textContent = native
      ? 'DOWNLOAD APP · PLAY OFFLINE'
      : ios
      ? 'ADD TO HOME SCREEN · OFFLINE'
      : 'DOWNLOAD APP · PLAY OFFLINE';
  }
}

const pwa = new PWAManager({
  getVisitorId: () => telemetry.visitorId,
  getProfile: () => lb.profile,
  getClientInfo: () => telemetry.clientInfo,
  onNetworkChange: (isOnline) => updateOfflineUI(isOnline),
  onInstallReady: (state) => {
    refreshPwaChip(state);
    if (state.installed) {
      el('pwa-install-modal')?.classList.add('hidden');
      track('pwa_installed', {
        device_type: telemetry.clientInfo.deviceType,
        os: telemetry.clientInfo.osName,
      });
    }
  },
});

pwa.tryAutoPromptAfterLogin = function () {
  if (this.installed || this.wasDismissedRecently()) return;
  setTimeout(() => {
    if (game.state === 'IDLE' && !this.installed && el('username-modal')?.classList.contains('hidden')) {
      openPwaInstallModal();
    }
  }, 1400);
};

refreshPwaChip({ native: Boolean(pwa.deferredPrompt), ios: pwa.isIOS(), installed: pwa.installed });
updateOfflineUI(navigator.onLine);
if (lb.hasProfile()) {
  pwa.tryAutoPromptAfterLogin();
}

el('btn-pwa-install')?.addEventListener('click', openPwaInstallModal);
el('btn-close-pwa')?.addEventListener('click', () => {
  pwa.dismissPrompt();
  el('pwa-install-modal')?.classList.add('hidden');
});
el('btn-pwa-later')?.addEventListener('click', () => {
  pwa.dismissPrompt();
  el('pwa-install-modal')?.classList.add('hidden');
});
el('btn-pwa-confirm-install')?.addEventListener('click', async () => {
  const res = await pwa.triggerInstall();
  const st = el('pwa-install-status');
  if (res.status === 'accepted') {
    if (st) {
      st.textContent = '🎉 Installing Police & Thief! You can now launch offline from your Home Screen!';
      st.style.color = '#19e07e';
      st.classList.remove('hidden');
    }
    setTimeout(() => el('pwa-install-modal')?.classList.add('hidden'), 1500);
  } else if (res.status === 'show_ios_guide') {
    el('pwa-ios-guide')?.classList.remove('hidden');
  } else if (res.status === 'show_manual_guide') {
    el('pwa-generic-guide')?.classList.remove('hidden');
  }
});
el('btn-open-chars')?.addEventListener('click', () => {
  openShopModal(store.getRole() === 'police' ? 'policeChars' : 'thiefChars');
});
el('active-char-pill')?.addEventListener('click', () => {
  openShopModal(store.getRole() === 'police' ? 'policeChars' : 'thiefChars');
});
el('btn-role-thief')?.addEventListener('click', () => {
  game.unlockAudio();
  game.sfx.playCoin(2);
  game.setRole('thief');
  updateRoleAndCharacterUI();
  track('role_selected', { role: 'thief' });
});
el('btn-role-police')?.addEventListener('click', () => {
  game.unlockAudio();
  game.sfx.playCoin(4);
  game.setRole('police');
  updateRoleAndCharacterUI();
  track('role_selected', { role: 'police' });
});
el('btn-open-shop').addEventListener('click', () => openShopModal('outfits'));
el('btn-shop-go').addEventListener('click', () => {
  game.returnToMenu();
  openShopModal(store.getRole() === 'police' ? 'policeChars' : 'thiefChars');
});
el('btn-close-shop').addEventListener('click', () => {
  el('shop-modal').classList.add('hidden');
  // Restore actually equipped cosmetics & active role (clears any temporary 3D try-on preview)
  game.applyCosmetics(false);
  updateRoleAndCharacterUI();
});
el('btn-switch-user').addEventListener('click', () => {
  lb.signOut();
  updatePlayerBadge();
  openUsernameModal('register');
});
el('btn-mute').addEventListener('click', () => {
  const muted = game.toggleMute();
  el('btn-mute').textContent = muted ? '🔇' : '🔊';
});

// Keyboard Controls (ignore when typing in an input!)
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
    e.preventDefault();
    game.swipeLeft();
  } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
    e.preventDefault();
    game.swipeRight();
  } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
    e.preventDefault();
    if (
      game.state === 'IDLE' &&
      el('queue-modal')?.classList.contains('hidden') &&
      el('match-result-modal')?.classList.contains('hidden')
    ) {
      handlePlayRequest();
    } else {
      game.jump();
    }
  } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
    e.preventDefault();
    game.slide();
  } else if (e.code === 'KeyF' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    if (game.state === 'PLAYING' && game.role === 'police') {
      e.preventDefault();
      game.throwBaton();
    }
  } else if (e.code === 'KeyE') {
    if (game.state === 'PLAYING' && !game.is1v1()) {
      e.preventDefault();
      game.activateStreetShield();
    }
  } else if (e.code === 'Escape' || e.code === 'KeyP') {
    game.togglePause();
  }
});

// Responsive Mobile Touch Swipe Controls + Subway Surfers Double-Tap Street Shield!
let touchStartX = 0;
let touchStartY = 0;
let touchHandled = false;
let lastTapTime = 0;
let lastTapX = 0;
let lastTapY = 0;
const SWIPE_THRESHOLD = 28;

canvas.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length === 0) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchHandled = false;
  },
  { passive: true }
);

canvas.addEventListener(
  'touchmove',
  (e) => {
    if (touchHandled || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;

    if (Math.abs(dx) > SWIPE_THRESHOLD || Math.abs(dy) > SWIPE_THRESHOLD) {
      touchHandled = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0) game.swipeRight();
        else game.swipeLeft();
      } else {
        if (dy < 0) game.jump();
        else game.slide();
      }
    }
  },
  { passive: true }
);

canvas.addEventListener(
  'touchend',
  (e) => {
    if (touchHandled || game.state !== 'PLAYING' || game.is1v1()) return;
    const now = Date.now();
    const ct = e.changedTouches?.[0];
    if (!ct) return;
    const dist = Math.hypot(ct.clientX - lastTapX, ct.clientY - lastTapY);
    if (now - lastTapTime < 280 && dist < 42) {
      lastTapTime = 0;
      game.activateStreetShield();
    } else {
      lastTapTime = now;
      lastTapX = ct.clientX;
      lastTapY = ct.clientY;
    }
  },
  { passive: true }
);

canvas.addEventListener('dblclick', () => {
  if (game.state === 'PLAYING' && !game.is1v1()) {
    game.activateStreetShield();
  }
});

canvas.addEventListener('click', () => {
  if (game.state === 'IDLE' && el('username-modal').classList.contains('hidden')) {
    handlePlayRequest();
  }
});
