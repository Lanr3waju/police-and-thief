import './style.css';
import { inject, track } from '@vercel/analytics';
import { LagosRunnerGame } from './game.js';
import { LeaderboardClient } from './leaderboard.js';
import { CITY_ORDER, getCityConfig } from './cities.js';

// Initialize Vercel Web Analytics (tracks visitors, pageviews, referrals, countries & devices)
inject();

const el = (id) => document.getElementById(id);
const lb = new LeaderboardClient();
let selectedCityId = localStorage.getItem('pat_selected_city') || 'lagos';

let eventBannerTimeout = null;
let voiceCaptionTimeout = null;
let authMode = 'register'; // 'register' | 'login'

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updatePlayerBadge() {
  const pill = el('player-pill');
  if (lb.hasProfile()) {
    const lock = lb.profile.has_password ? ' 🔒' : '';
    el('player-pill-name').textContent = `@${lb.profile.username}${lock}`;
    pill.classList.remove('hidden');
    el('start-best-dist').textContent = `${lb.profile.best_distance || 0}m`;
    el('start-best-naira').textContent = `₦${(lb.profile.best_naira || 0).toLocaleString()}`;
  } else {
    pill.classList.add('hidden');
  }
}

function setAuthMode(mode, prefillUser = '') {
  authMode = mode;
  el('auth-error').classList.add('hidden');
  if (prefillUser) el('input-username').value = prefillUser;

  if (mode === 'login') {
    el('auth-title').textContent = 'SIGN IN';
    el('auth-sub').textContent = 'Enter your username and password to restore your Lagos profile.';
    el('input-login-password').classList.remove('hidden');
    el('input-login-password').required = true;
    el('btn-auth-submit').textContent = 'SIGN IN';
    el('btn-auth-toggle').textContent = 'New player? Create a unique username';
  } else {
    el('auth-title').textContent = 'CHOOSE YOUR TAG';
    el('auth-sub').textContent =
      'Pick a unique username to track your distance & Naira globally.';
    el('input-login-password').classList.add('hidden');
    el('input-login-password').required = false;
    el('input-login-password').value = '';
    el('btn-auth-submit').textContent = 'ENTER LAGOS';
    el('btn-auth-toggle').textContent = 'Returning player? Sign in with password';
  }
}

function openUsernameModal(mode = 'register') {
  setAuthMode(mode);
  el('username-modal').classList.remove('hidden');
  setTimeout(() => el('input-username').focus(), 60);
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
    myBanner.innerHTML = `
      <span>YOU: <strong>#${data.me.rank}</strong> of ${data.total_players} (@${escapeHtml(data.me.username)})</span>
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
          <td>${escapeHtml(row.username)}${lock}</td>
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
            <span>${escapeHtml(row.username)}${isMe ? ' (YOU)' : ''}</span>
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
  updateBestScores(bestDist, bestNaira) {
    const d = Math.max(bestDist, lb.profile?.best_distance || 0);
    const n = Math.max(bestNaira, lb.profile?.best_naira || 0);
    el('start-best-dist').textContent = `${d}m`;
    el('start-best-naira').textContent = `₦${n.toLocaleString()}`;
  },

  showIntroCaption(text) {
    el('intro-cta-box').classList.add('hidden');
    const cap = el('intro-caption');
    el('intro-caption-text').textContent = text;
    cap.classList.remove('hidden');
  },

  enterGameplayUI() {
    el('start-screen').classList.add('hidden');
    el('gameover-screen').classList.add('hidden');
    el('pause-screen').classList.add('hidden');
    el('leaderboard-modal').classList.add('hidden');
    el('hud').classList.remove('hidden');
    this.setHeat(1);
  },

  updateStats(distance, naira) {
    el('hud-distance').textContent = `${distance}m`;
    el('hud-naira').textContent = naira.toLocaleString();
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
    const chip = el('city-header-chip');
    if (chip) chip.textContent = `🇳🇬 ${city.name.toUpperCase()} • ${city.stateTag}`;
    const desc = el('city-active-desc');
    if (desc) desc.textContent = `${city.cardSubtitle} • ${city.languageTag}`;
  },

  showStartMenu() {
    el('hud').classList.add('hidden');
    el('gameover-screen').classList.add('hidden');
    el('pause-screen').classList.add('hidden');
    el('intro-caption').classList.add('hidden');
    el('intro-cta-box').classList.remove('hidden');
    el('start-screen').classList.remove('hidden');
  },

  setPoliceWarning(active) {
    el('police-warning').classList.toggle('hidden', !active);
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

  showEventBanner(title, sub, type = 'normal') {
    const banner = el('event-banner');
    banner.classList.remove('hidden', 'danger-event', 'good-event');
    if (type === 'danger') banner.classList.add('danger-event');
    if (type === 'good') banner.classList.add('good-event');
    el('event-title').textContent = title;
    el('event-sub').textContent = sub;

    clearTimeout(eventBannerTimeout);
    eventBannerTimeout = setTimeout(() => {
      banner.classList.add('hidden');
    }, 3100);
  },

  showShortcutPrompt(side) {
    el('shortcut-dir').textContent = side < 0 ? '← SWIPE LEFT TO ENTER' : 'SWIPE RIGHT TO ENTER →';
    el('shortcut-prompt').classList.remove('hidden');
  },

  hideShortcutPrompt() {
    el('shortcut-prompt').classList.add('hidden');
  },

  showToast(text, color = 'gold') {
    const layer = el('toast-layer');
    const div = document.createElement('div');
    div.className = `float-toast ${color}`;
    div.textContent = text;
    layer.appendChild(div);
    setTimeout(() => div.remove(), 1100);
  },

  showVoiceCaption(text, priority = false) {
    const cap = el('voice-caption');
    if (!cap) return;
    cap.textContent = text;
    cap.classList.remove('hidden', 'priority');
    if (priority) cap.classList.add('priority');
    clearTimeout(voiceCaptionTimeout);
    voiceCaptionTimeout = setTimeout(() => {
      cap.classList.add('hidden');
    }, 2600);
  },

  setPaused(paused) {
    el('pause-screen').classList.toggle('hidden', !paused);
  },

  async showGameOver({ distance, naira, bestDist, reason, isNewRecord }) {
    el('hud').classList.add('hidden');
    el('busted-reason').textContent = reason;
    el('go-distance').textContent = `${distance}m`;
    el('go-naira').textContent = `₦${naira.toLocaleString()}`;
    el('go-best').textContent = `${bestDist}m`;
    el('go-rank').textContent = '#...';
    el('new-record-badge').classList.toggle('hidden', !isNewRecord);
    el('go-lb-list').innerHTML = '<div class="lb-loading">Updating global rank...</div>';

    // Show post-first-game password lock prompt if not yet secured
    const secureBox = el('secure-account-box');
    el('secure-msg').classList.add('hidden');
    el('input-new-password').value = '';
    if (lb.hasProfile() && !lb.profile.has_password) {
      el('secure-username').textContent = `@${lb.profile.username}`;
      secureBox.classList.remove('hidden');
    } else {
      secureBox.classList.add('hidden');
    }

    el('gameover-screen').classList.remove('hidden');

    // Submit run to global Supabase leaderboard & refresh standings!
    track('run_completed', {
      city: selectedCityId,
      distance: Math.floor(distance),
      naira: Math.floor(naira),
    });
    if (lb.hasProfile()) {
      const submitRes = await lb.submitRun(distance, naira);
      if (submitRes.ok) {
        el('go-rank').textContent = `#${submitRes.rank} / ${submitRes.total_players}`;
        el('go-best').textContent = `${submitRes.best_distance}m`;
        updatePlayerBadge();
      }
    }
    const board = await lb.getLeaderboard(10);
    if (board.ok && board.me) {
      el('go-rank').textContent = `#${board.me.rank} / ${board.total_players}`;
    }
    renderGameOverLeaderboard(board);
  },
};

const canvas = el('game-canvas');
const game = new LagosRunnerGame(canvas, ui, selectedCityId);
window.__lagosGame = game;

// Build interactive 5-City Selector (Lagos, Oyo, Abuja, Port Harcourt, Benin/Edo)
function renderCitySelector() {
  const grid = el('city-grid');
  if (!grid) return;
  grid.innerHTML = CITY_ORDER.map((id) => {
    const c = getCityConfig(id);
    const active = id === selectedCityId ? 'active' : '';
    const shortName = id === 'portharcourt' ? 'PH City' : id === 'oyo' ? 'Oyo' : id === 'benin' ? 'Benin' : c.name.split(' ')[0];
    return `
      <button type="button" class="city-card ${active}" data-city="${id}" aria-pressed="${id === selectedCityId}">
        <span class="city-card-emoji">${c.emoji}</span>
        <span class="city-card-name">${shortName}</span>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('.city-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-city');
      if (!id) return;
      selectedCityId = id;
      localStorage.setItem('pat_selected_city', id);
      game.unlockAudio();
      game.sfx.playCoin(3);
      game.setCity(id);
      renderCitySelector();
      track('city_selected', { city: id });
    });
  });

  ui.setCityHUD(getCityConfig(selectedCityId));
}

renderCitySelector();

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

// Initial Profile Check: prompt new players for unique username
updatePlayerBadge();
if (!lb.hasProfile()) {
  openUsernameModal('register');
}

// Username / Sign-in Form Handling
el('btn-auth-toggle').addEventListener('click', () => {
  setAuthMode(authMode === 'register' ? 'login' : 'register');
});

el('username-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = el('input-username').value.trim();
  const password = el('input-login-password').value;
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
        updatePlayerBadge();
      }
    } else {
      const res = await lb.register(username);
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
  if (!lb.hasProfile()) {
    openUsernameModal('register');
    return;
  }
  track('run_started', { city: selectedCityId });
  game.startIntro();
}

el('btn-play').addEventListener('click', handlePlayRequest);
el('btn-retry').addEventListener('click', () => {
  track('run_started', { city: selectedCityId });
  game.restartImmediate();
});
el('btn-change-city-go').addEventListener('click', () => game.returnToMenu());
el('btn-change-city-pause').addEventListener('click', () => game.returnToMenu());
el('btn-pause').addEventListener('click', () => game.togglePause());
el('btn-resume').addEventListener('click', () => game.togglePause());
el('btn-restart-pause').addEventListener('click', () => game.restartImmediate());
el('btn-open-lb').addEventListener('click', openFullLeaderboard);
el('btn-go-full-lb').addEventListener('click', openFullLeaderboard);
el('btn-close-lb').addEventListener('click', () => el('leaderboard-modal').classList.add('hidden'));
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
    if (game.state === 'IDLE') handlePlayRequest();
    else game.jump();
  } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
    e.preventDefault();
    game.slide();
  } else if (e.code === 'Escape' || e.code === 'KeyP') {
    game.togglePause();
  }
});

// Responsive Mobile Touch Swipe Controls
let touchStartX = 0;
let touchStartY = 0;
let touchHandled = false;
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

canvas.addEventListener('click', () => {
  if (game.state === 'IDLE' && el('username-modal').classList.contains('hidden')) {
    handlePlayRequest();
  }
});
