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
} from './store.js';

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

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
    nameEl.textContent = `${isPolice ? '👮' : '🏃'} ${activeChar.name}`;
  }
  const perkEl = el('active-char-perk');
  if (perkEl) {
    const bonuses = store.getActiveStatBonuses(role);
    const gearBoosts = [];
    const spdPct = Math.round((bonuses.speedMult - 1) * 100);
    const jmpPct = Math.round((bonuses.jumpMult - 1) * 100);
    const carPct = Math.round((bonuses.vehicleRateMult - 1) * 100);
    const naiPct = Math.round((bonuses.nairaMult - 1) * 100);
    if (spdPct > 0) gearBoosts.push(`⚡+${spdPct}%`);
    if (jmpPct > 0) gearBoosts.push(`🦘+${jmpPct}%`);
    if (carPct > 0) gearBoosts.push(`🚗+${carPct}%`);
    if (naiPct > 0) gearBoosts.push(`💰+${naiPct}%`);
    if (bonuses.stumbleShield > 0) gearBoosts.push('🛡️Shield');
    perkEl.textContent = gearBoosts.length ? gearBoosts.join(' • ') : activeChar.perkLabel;
  }

  const subEl = el('city-header-sub');
  if (subEl) {
    subEl.textContent = isPolice
      ? 'Hit the siren. Dodge traffic. Catch the fleeing suspect!'
      : 'Click the laptop. Grab the cash. Outrun the boys in black.';
  }

  const playBtn = el('btn-play');
  if (playBtn) playBtn.classList.toggle('police-mode', isPolice);
  const playIcon = el('btn-play-icon');
  if (playIcon) playIcon.textContent = isPolice ? '🚔' : '💻';
  const playText = el('btn-play-text');
  if (playText) {
    playText.textContent = isPolice
      ? `CHASE AS POLICE • ${city.shortLabel}`
      : `PLAY AS THIEF • ${city.shortLabel}`;
  }
  updateWalletUI();
}

function updatePlayerBadge() {
  const pill = el('player-pill');
  if (lb.hasProfile()) {
    const lock = lb.profile.has_password ? ' 🔒' : '';
    el('player-pill-name').textContent = `@${lb.profile.username}${lock}`;
    pill.classList.remove('hidden');
    el('start-best-dist').textContent = `${lb.profile.best_distance || 0}m`;
  } else {
    pill.classList.add('hidden');
  }
  updateWalletUI();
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

  enterGameplayUI() {
    el('start-screen').classList.add('hidden');
    el('gameover-screen').classList.add('hidden');
    el('pause-screen').classList.add('hidden');
    el('leaderboard-modal').classList.add('hidden');
    el('shop-modal').classList.add('hidden');
    el('casualties-modal').classList.add('hidden');
    el('cities-modal')?.classList.add('hidden');
    el('hud').classList.remove('hidden');
    this.setHeat(1);
    this.updateLivesHUD(store.data.extraLives);
    this.updateArrestsHUD(0, store.getRole() === 'police');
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
    const idx = Math.max(0, CITY_ORDER.indexOf(city.id));
    const chip = el('city-header-chip');
    if (chip) {
      chip.textContent = `${city.flag || '🇳🇬'} ${city.name.toUpperCase()} (${idx + 1}/${CITY_ORDER.length}) • SWITCH ▾`;
    }
    const desc = el('city-active-desc');
    if (desc) {
      desc.textContent = `${city.environmentBadge || ''} • ${city.cardSubtitle}`;
    }
    const playText = el('btn-play-text');
    if (playText) {
      playText.textContent =
        store.getRole() === 'police'
          ? `CHASE AS POLICE • ${city.shortLabel}`
          : `PLAY AS THIEF • ${city.shortLabel}`;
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
    el('intro-cta-box').classList.remove('hidden');
    el('start-screen').classList.remove('hidden');
    updateRoleAndCharacterUI();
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

    // Submit run + granular telemetry to Supabase & refresh standings!
    const runCity = cityId || selectedCityId;
    track('run_completed', {
      city: runCity,
      distance: Math.floor(distance),
      naira: Math.floor(naira),
    });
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
      });
      if (submitRes.ok) {
        el('go-rank').textContent = `#${submitRes.rank} / ${submitRes.total_players}`;
        el('go-best').textContent = `${submitRes.best_distance}m`;
        updatePlayerBadge();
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

// Build interactive 9-City 3x3 Selector Grid (ALL 9 West African Cities visible at once!)
function renderCitySelector() {
  const grid = el('city-grid');
  if (!grid) return;
  grid.innerHTML = CITY_ORDER.map((id) => {
    const c = getCityConfig(id);
    const active = id === selectedCityId ? 'active' : '';
    const shortName =
      id === 'portharcourt'
        ? 'PH City'
        : id === 'oyo'
        ? 'Oyo'
        : id === 'benin'
        ? 'Benin'
        : c.name.split(' ')[0];
    return `
      <button type="button" class="city-card ${active}" data-city="${id}" aria-pressed="${id === selectedCityId}">
        <span class="city-card-emoji">${c.flag || '🇳🇬'}</span>
        <span class="city-card-name">${shortName}</span>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('.city-card').forEach((btn) => {
    btn.addEventListener('click', () => selectCity(btn.getAttribute('data-city'), false));
  });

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
            <span class="city-sc-name">${c.flag} ${escapeHtml(c.name)} ${isActive ? '✓' : ''}</span>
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
        telemetry.syncNow();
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
        telemetry.syncNow();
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
el('btn-change-city-go').addEventListener('click', () => {
  game.returnToMenu();
  openCitiesModal();
});
el('btn-change-city-pause').addEventListener('click', () => {
  game.returnToMenu();
  openCitiesModal();
});
el('btn-open-cities-modal')?.addEventListener('click', openCitiesModal);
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
