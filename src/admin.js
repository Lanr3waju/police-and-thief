import './admin.css';
import { getCityConfig } from './cities.js';
import { renderFlagHtml, getCountryName } from './countries.js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://cgenmautiemempnkrrrf.supabase.co';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_Al-Bh3ZMfSWr48aBZukerg_hLmJXey2';

const ADMIN_TOKEN_KEY = 'pat_admin_session_token_v1';

const el = (id) => document.getElementById(id);

let adminToken = localStorage.getItem(ADMIN_TOKEN_KEY) || '';
let adminInfo = null;
let selectedDays = 30;
let autoRefresh = true;
let refreshTimer = null;
let dashboardData = null;
let activeTab = 'players';
let activeFilter = 'all';
let activeSessionFilter = 'all';
let activeMatchFilter = 'all';
let searchQuery = '';
let sortKey = 'last_seen_at';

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
    throw new Error(txt || `Request failed (${res.status})`);
  }
  return res.json();
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (s === 0) return '0m';
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${rem}s`;
  return `${rem}s`;
}

function formatMinutesDecimal(sec) {
  const s = Math.max(0, Number(sec) || 0);
  if (s === 0) return '0.0 min';
  return `${(s / 60).toFixed(1)} min`;
}

function formatRelativeTime(iso) {
  if (!iso) return 'Never';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function formatExactTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatCityLabel(cityId) {
  const c = getCityConfig(cityId || 'lagos');
  return `${c.flag || '🇳🇬'} ${c.name}`;
}

function setLoggedInUI(isAuth) {
  el('login-view').classList.toggle('hidden', isAuth);
  el('dashboard-view').classList.toggle('hidden', !isAuth);
  if (isAuth && adminInfo) {
    el('admin-email-badge').textContent = adminInfo.email;
  }
}

function startAutoRefresh() {
  if (refreshTimer) clearInterval(refreshTimer);
  if (!autoRefresh) return;
  refreshTimer = setInterval(() => {
    if (adminToken && document.visibilityState === 'visible') {
      loadDashboard(true);
    }
  }, 15000);
}

// ==================== RENDER KPI SUMMARY ====================

function renderSummary(summary) {
  if (!summary) return;
  const totalReg = Number(summary.total_registered_players || 0);
  const returningAll = Number(summary.returning_players_all || 0);
  const returnRate = totalReg > 0 ? Math.round((returningAll / totalReg) * 100) : 0;

  const onlineNow = Number(summary.online_now || 0);
  const onlineSessions = Number(summary.online_sessions_now || 0);
  const qTotal = Number(summary.queue_now_total || 0);
  const qPolice = Number(summary.queue_now_police || 0);
  const qThief = Number(summary.queue_now_thief || 0);
  const activeMatches = Number(summary.active_1v1_matches || 0);
  const total1v1 = Number(summary.total_1v1_matches_period || 0);
  const human1v1 = Number(summary.human_1v1_matches_period || 0);
  const bot1v1 = Number(summary.bot_1v1_matches_period || 0);

  el('topbar-online-count').textContent = `${onlineNow} online now`;
  if (el('topbar-queue-count')) {
    el('topbar-queue-count').textContent =
      activeMatches > 0
        ? `${qTotal} in queue · ${activeMatches} live 1v1`
        : `${qTotal} in 1v1 queue`;
  }

  el('kpi-online').textContent = String(onlineNow);
  el('kpi-online-meta').textContent = `${onlineSessions} live sessions • ${summary.active_players_period || 0} active in range`;

  if (el('kpi-queue-now')) {
    el('kpi-queue-now').textContent = String(qTotal);
    el('kpi-queue-meta').textContent =
      qTotal > 0
        ? `${qTotal} waiting in unified 1v1 queue`
        : 'Unified queue • random Best-of-3';
  }

  if (el('kpi-1v1-matches')) {
    el('kpi-1v1-matches').textContent = total1v1.toLocaleString();
    el('kpi-1v1-meta').textContent = `${activeMatches} live now • ${human1v1} PvP • ${bot1v1} bot`;
  }

  if (el('kpi-downloads')) {
    const dlAll = Number(summary.total_downloads_all || 0);
    const dlAnd = Number(summary.downloads_android || 0);
    const dlIos = Number(summary.downloads_ios || 0);
    const dlDesk = Number(summary.downloads_desktop || 0);
    const dlLaunches = Number(summary.total_standalone_launches || 0);
    const dlToday = Number(summary.downloads_today || 0);
    el('kpi-downloads').textContent = dlAll.toLocaleString();
    el('kpi-downloads-meta').textContent = `${dlAnd} Android • ${dlIos} iOS • ${dlDesk} PC · ${dlLaunches} opens (${dlToday} today)`;
  }

  el('kpi-total-players').textContent = totalReg.toLocaleString();
  el('kpi-total-players-meta').textContent = `${summary.secured_accounts || 0} secured 🔒 • ${summary.total_unique_visitors || totalReg} visitors`;

  el('kpi-new-players').textContent = Number(summary.new_players_period || 0).toLocaleString();
  el('kpi-new-players-meta').textContent = `${summary.new_players_today || 0} joined in last 24h`;

  el('kpi-returning-players').textContent = returningAll.toLocaleString();
  el('kpi-returning-meta').textContent = `${returnRate}% return rate • ${summary.returning_sessions_period || 0} return visits`;

  el('kpi-playtime').textContent = formatDuration(summary.total_play_seconds_all);
  el('kpi-playtime-meta').textContent = `Avg ${formatDuration(summary.avg_play_seconds_per_player)} / player • ${formatDuration(summary.avg_session_seconds)} / session`;

  el('kpi-runs').textContent = Number(summary.total_runs_all || 0).toLocaleString();
  el('kpi-runs-meta').textContent = `₦${Number(summary.total_naira_economy || 0).toLocaleString()} • Best ${Number(summary.top_distance_ever || 0).toLocaleString()}m`;
}

// ==================== RENDER GRANULAR PLAYERS TABLE ====================

function getFilteredSortedPlayers() {
  const list = Array.isArray(dashboardData?.players) ? [...dashboardData.players] : [];
  const q = searchQuery.trim().toLowerCase();
  const nowMs = Date.now();

  const filtered = list.filter((p) => {
    if (activeFilter === 'online' && !p.is_online) return false;
    if (activeFilter === 'new') {
      const createdMs = new Date(p.created_at).getTime();
      if (nowMs - createdMs > 86400000) return false;
    }
    if (activeFilter === 'returning' && !p.is_returning) return false;
    if (activeFilter === 'secured' && !p.has_password) return false;

    if (q) {
      const hay = `${p.username} ${p.country_code || ''} ${getCountryName(p.country_code || 'NG')} ${p.last_city || ''} ${p.last_device || ''} ${p.last_timezone || ''} ${p.last_referrer || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sortKey === 'last_seen_at' || sortKey === 'created_at') {
      return new Date(b[sortKey] || 0).getTime() - new Date(a[sortKey] || 0).getTime();
    }
    return (Number(b[sortKey]) || 0) - (Number(a[sortKey]) || 0);
  });

  return filtered;
}

function renderPlayersTable() {
  const players = getFilteredSortedPlayers();
  el('tab-count-players').textContent = String(dashboardData?.players?.length || 0);
  const tbody = el('players-tbody');

  if (players.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" class="empty-cell">No players match the current filter.</td></tr>';
    el('players-footer').textContent = '0 matching players.';
    return;
  }

  tbody.innerHTML = players
    .map((p) => {
      const statusBadge = p.is_online
        ? '<span class="badge badge-online">ONLINE</span>'
        : p.is_returning
        ? '<span class="badge badge-returning">RETURNING</span>'
        : '<span class="badge badge-new">NEW</span>';

      const avgSessionSec = p.total_sessions > 0 ? Math.round((p.total_play_seconds || 0) / p.total_sessions) : 0;

      return `
        <tr class="clickable" data-player-id="${escapeHtml(p.id)}">
          <td>
            <div class="player-cell">
              <span class="status-dot ${p.is_online ? 'online' : 'offline'}"></span>
              <span>${renderFlagHtml(p.country_code || 'NG')}@${escapeHtml(p.username)}${p.has_password ? ' 🔒' : ''}</span>
            </div>
          </td>
          <td>${statusBadge}</td>
          <td>
            <strong>${formatRelativeTime(p.last_seen_at)}</strong>
            <span class="sub-line">${formatExactTime(p.last_seen_at)}</span>
          </td>
          <td>
            <span class="playtime-val">${formatMinutesDecimal(p.total_play_seconds)}</span>
            <span class="sub-line">${formatDuration(p.total_play_seconds)} (${formatDuration(avgSessionSec)}/visit)</span>
          </td>
          <td><strong>${p.total_sessions || 1}</strong></td>
          <td><strong>${p.games_played || 0}</strong></td>
          <td>
            <strong>${Number(p.best_distance || 0).toLocaleString()}m</strong>
            <span class="sub-line">${Number(p.total_distance || 0).toLocaleString()}m total</span>
          </td>
          <td>
            <span class="naira-val">₦${Number(p.total_naira || 0).toLocaleString()}</span>
            <span class="sub-line">Wallet ₦${Number(p.wallet_balance || 0).toLocaleString()}</span>
          </td>
          <td>${escapeHtml(formatCityLabel(p.last_city))}</td>
          <td>
            <span>${escapeHtml(p.last_device || 'Not captured yet')}</span>
            <span class="sub-line">${escapeHtml(p.last_timezone || '—')} • ${escapeHtml(p.last_referrer || 'Direct')}</span>
          </td>
          <td>
            <span>${formatRelativeTime(p.created_at)}</span>
            <span class="sub-line">${formatExactTime(p.created_at)}</span>
          </td>
        </tr>
      `;
    })
    .join('');

  el('players-footer').textContent = `Showing ${players.length} of ${dashboardData?.players?.length || 0} players — click any row for full run-by-run & session history.`;

  tbody.querySelectorAll('tr[data-player-id]').forEach((row) => {
    row.addEventListener('click', () => openPlayerDrawer(row.getAttribute('data-player-id')));
  });
}

// ==================== RENDER CHARTS & BREAKDOWNS ====================

function renderDailyPlayersChart(series) {
  const container = el('chart-daily-players');
  if (!series || series.length === 0) {
    container.innerHTML = '<div class="empty-cell">No daily activity data yet.</div>';
    return;
  }

  const W = 680;
  const H = 210;
  const padL = 34;
  const padR = 12;
  const padT = 16;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(2, ...series.map((d) => (d.new_players || 0) + (d.returning_players || 0)));
  const step = plotW / series.length;
  const barW = Math.max(4, Math.min(22, step * 0.62));

  const gridLines = [0, 0.5, 1]
    .map((r) => {
      const y = padT + plotH * (1 - r);
      const val = Math.round(maxVal * r);
      return `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(148,163,184,0.12)" />
        <text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="10">${val}</text>
      `;
    })
    .join('');

  const labelEvery = Math.max(1, Math.ceil(series.length / 7));
  const bars = series
    .map((d, i) => {
      const cx = padL + i * step + step / 2;
      const x = cx - barW / 2;
      const newH = ((d.new_players || 0) / maxVal) * plotH;
      const retH = ((d.returning_players || 0) / maxVal) * plotH;
      const yNew = padT + plotH - newH;
      const yRet = yNew - retH;
      const lbl =
        i % labelEvery === 0 || i === series.length - 1
          ? `<text x="${cx}" y="${H - 8}" text-anchor="middle" fill="#64748b" font-size="10">${escapeHtml(d.label)}</text>`
          : '';
      return `
        <g>
          <title>${escapeHtml(d.day)}: ${d.new_players} new, ${d.returning_players} returning, ${d.sessions} sessions, ${d.runs} runs</title>
          <rect x="${x}" y="${yNew}" width="${barW}" height="${Math.max(0, newH)}" rx="2" fill="#10b981" />
          <rect x="${x}" y="${yRet}" width="${barW}" height="${Math.max(0, retH)}" rx="2" fill="#38bdf8" />
          ${lbl}
        </g>
      `;
    })
    .join('');

  container.innerHTML = `<svg class="svg-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${gridLines}${bars}</svg>`;
}

function renderDailyPlaytimeChart(series) {
  const container = el('chart-daily-playtime');
  if (!series || series.length === 0) {
    container.innerHTML = '<div class="empty-cell">No playtime series yet.</div>';
    return;
  }

  const W = 680;
  const H = 210;
  const padL = 38;
  const padR = 12;
  const padT = 16;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(5, ...series.map((d) => Number(d.play_minutes || 0)));
  const step = plotW / series.length;
  const barW = Math.max(4, Math.min(22, step * 0.62));

  const gridLines = [0, 0.5, 1]
    .map((r) => {
      const y = padT + plotH * (1 - r);
      const val = Math.round(maxVal * r);
      return `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(148,163,184,0.12)" />
        <text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="10">${val}m</text>
      `;
    })
    .join('');

  const labelEvery = Math.max(1, Math.ceil(series.length / 7));
  const bars = series
    .map((d, i) => {
      const mins = Number(d.play_minutes || 0);
      const cx = padL + i * step + step / 2;
      const x = cx - barW / 2;
      const h = (mins / maxVal) * plotH;
      const y = padT + plotH - h;
      const lbl =
        i % labelEvery === 0 || i === series.length - 1
          ? `<text x="${cx}" y="${H - 8}" text-anchor="middle" fill="#64748b" font-size="10">${escapeHtml(d.label)}</text>`
          : '';
      return `
        <g>
          <title>${escapeHtml(d.day)}: ${mins} min played • ${d.runs} runs</title>
          <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(0, h)}" rx="3" fill="#a78bfa" />
          ${lbl}
        </g>
      `;
    })
    .join('');

  container.innerHTML = `<svg class="svg-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${gridLines}${bars}</svg>`;
}

function renderHourlyChart(hourly) {
  const container = el('chart-hourly');
  if (!hourly || hourly.length === 0) {
    container.innerHTML = '<div class="empty-cell">No hourly data yet.</div>';
    return;
  }

  const W = 960;
  const H = 150;
  const padL = 30;
  const padR = 12;
  const padT = 12;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(2, ...hourly.map((h) => (h.sessions || 0) + (h.runs || 0)));
  const step = plotW / hourly.length;
  const barW = Math.max(8, step * 0.62);

  const bars = hourly
    .map((h, i) => {
      const total = (h.sessions || 0) + (h.runs || 0);
      const cx = padL + i * step + step / 2;
      const x = cx - barW / 2;
      const bh = (total / maxVal) * plotH;
      const y = padT + plotH - bh;
      const lbl =
        i % 3 === 0
          ? `<text x="${cx}" y="${H - 6}" text-anchor="middle" fill="#64748b" font-size="10">${String(h.hour).padStart(2, '0')}:00</text>`
          : '';
      return `
        <g>
          <title>${String(h.hour).padStart(2, '0')}:00 UTC — ${h.sessions} sessions, ${h.runs} runs</title>
          <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(2, bh)}" rx="3" fill="${total > 0 ? '#38bdf8' : 'rgba(148,163,184,0.12)'}" />
          ${lbl}
        </g>
      `;
    })
    .join('');

  container.innerHTML = `<svg class="svg-chart short" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${bars}</svg>`;
}

function renderBarList(containerId, items, { emptyText, colorClass = '', labelFn, valFn, numFn }) {
  const box = el(containerId);
  if (!items || items.length === 0) {
    box.innerHTML = `<div class="empty-cell">${escapeHtml(emptyText)}</div>`;
    return;
  }
  const max = Math.max(1, ...items.map(numFn));
  box.innerHTML = items
    .map((item) => {
      const pct = Math.max(4, Math.round((numFn(item) / max) * 100));
      return `
        <div class="bar-row">
          <div class="bar-row-head">
            <span class="bar-row-label">${escapeHtml(labelFn(item))}</span>
            <span class="bar-row-val">${escapeHtml(valFn(item))}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${colorClass}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderBreakdowns(data) {
  renderDailyPlayersChart(data.daily_series);
  renderDailyPlaytimeChart(data.daily_series);
  renderHourlyChart(data.hourly_activity);

  renderBarList('city-breakdown-list', data.city_breakdown, {
    emptyText: 'Play runs to populate per-city analytics across Nigeria & Ghana.',
    colorClass: 'amber',
    labelFn: (c) => formatCityLabel(c.city),
    valFn: (c) => `${c.runs} runs • ${c.players} players • avg ${c.avg_distance}m • ₦${Number(c.total_naira || 0).toLocaleString()}`,
    numFn: (c) => Number(c.runs || 0),
  });

  renderBarList('bust-breakdown-list', data.bust_reasons, {
    emptyText: 'No bust causes recorded in this period yet.',
    colorClass: 'rose',
    labelFn: (b) => b.reason,
    valFn: (b) => `${b.count} runs`,
    numFn: (b) => Number(b.count || 0),
  });

  renderBarList('device-breakdown-list', data.device_breakdown, {
    emptyText: 'No device telemetry in this period yet.',
    colorClass: 'violet',
    labelFn: (d) => `${d.device_type} • ${d.os_name}`,
    valFn: (d) => `${d.sessions} sessions (${d.visitors} unique)`,
    numFn: (d) => Number(d.sessions || 0),
  });

  renderBarList('referrer-breakdown-list', data.referrer_breakdown, {
    emptyText: 'No referrer telemetry yet.',
    labelFn: (r) => r.referrer || 'Direct',
    valFn: (r) => `${r.sessions} visits (${r.visitors} unique)`,
    numFn: (r) => Number(r.sessions || 0),
  });

  renderBarList('timezone-breakdown-list', data.timezone_breakdown, {
    emptyText: 'No timezone/region data yet.',
    colorClass: 'violet',
    labelFn: (t) => t.timezone || 'Unknown',
    valFn: (t) => `${t.sessions} visits`,
    numFn: (t) => Number(t.sessions || 0),
  });
}

// ==================== RENDER SESSIONS & RECENT RUNS ====================

function renderMultiplayerTab(liveQueue, recentMatches, summary) {
  const queueList = Array.isArray(liveQueue) ? liveQueue : [];
  const allMatches = Array.isArray(recentMatches) ? recentMatches : [];
  const qPolice = Number(summary?.queue_now_police || 0);
  const qThief = Number(summary?.queue_now_thief || 0);
  const activeMatches = Number(summary?.active_1v1_matches || 0);

  if (el('tab-count-multiplayer')) {
    el('tab-count-multiplayer').textContent =
      queueList.length > 0 ? `${queueList.length} Q · ${allMatches.length}` : String(allMatches.length);
  }

  if (el('queue-role-summary')) {
    el('queue-role-summary').innerHTML = `
      <span class="badge badge-police">👮 ${qPolice} Police</span>
      <span class="badge badge-thief">🏃 ${qThief} Thief</span>
      <span class="badge badge-online">🎮 ${activeMatches} Live Matches</span>
    `;
  }

  const qBody = el('live-queue-tbody');
  if (qBody) {
    if (queueList.length === 0) {
      qBody.innerHTML =
        '<tr><td colspan="6" class="empty-cell">No players currently waiting in the 1v1 queue.</td></tr>';
    } else {
      qBody.innerHTML = queueList
        .map(
          (q) => `
          <tr class="${q.player_id ? 'clickable' : ''}" ${q.player_id ? `data-player-id="${escapeHtml(q.player_id)}"` : ''}>
            <td>
              <div class="player-cell">
                <span class="status-dot queue"></span>
                <span>${renderFlagHtml(q.country_code || 'NG')}@${escapeHtml(q.username)}</span>
              </div>
            </td>
            <td>${
              q.role === 'any'
                ? '<span class="badge badge-queue">🎲 RANDOM</span>'
                : q.role === 'police'
                ? '<span class="badge badge-police">👮 POLICE</span>'
                : '<span class="badge badge-thief">🏃 THIEF</span>'
            }</td>
            <td>${escapeHtml(formatCityLabel(q.city))}</td>
            <td><strong class="naira-val">${formatDuration(q.wait_seconds)}</strong></td>
            <td>${formatExactTime(q.created_at)}</td>
            <td>${formatRelativeTime(q.heartbeat_at)}</td>
          </tr>
        `
        )
        .join('');
      qBody.querySelectorAll('tr[data-player-id]').forEach((row) => {
        row.addEventListener('click', () => openPlayerDrawer(row.getAttribute('data-player-id')));
      });
    }
  }

  const filteredMatches = allMatches.filter((m) => {
    const isLive = ['starting', 'playing', 'resolving'].includes(m.status);
    if (activeMatchFilter === 'live') return isLive;
    if (activeMatchFilter === 'human') return !m.is_bot_match;
    if (activeMatchFilter === 'bot') return Boolean(m.is_bot_match);
    return true;
  });

  const mBody = el('matches-tbody');
  if (!mBody) return;
  if (filteredMatches.length === 0) {
    mBody.innerHTML =
      '<tr><td colspan="8" class="empty-cell">No 1v1 matches match the selected filter yet.</td></tr>';
    return;
  }

  mBody.innerHTML = filteredMatches
    .map((m) => {
      const isLive = ['starting', 'playing', 'resolving'].includes(m.status);
      const typeBadge = isLive
        ? '<span class="badge badge-online">⚡ LIVE</span>'
        : m.is_bot_match
        ? '<span class="badge badge-guest">🤖 BOT FALLBACK</span>'
        : '<span class="badge badge-pvp">👥 HUMAN PvP</span>';

      const policeLabel = `${renderFlagHtml(m.police_country || 'NG')}@${escapeHtml(m.police_username || '—')}${m.police_is_bot ? ' <span class="badge badge-guest">BOT</span>' : ''}`;
      const thiefLabel = `${renderFlagHtml(m.thief_country || 'NG')}@${escapeHtml(m.thief_username || '—')}${m.thief_is_bot ? ' <span class="badge badge-guest">BOT</span>' : ''}`;
      const pDist = m.police_crash_distance != null ? `<span class="sub-line">${Number(m.police_crash_distance).toLocaleString()}m</span>` : '';
      const tDist = m.thief_crash_distance != null ? `<span class="sub-line">${Number(m.thief_crash_distance).toLocaleString()}m</span>` : '';

      const winnerHtml =
        m.winner_role === 'police'
          ? '<span class="badge badge-police">👮 POLICE WON</span>'
          : m.winner_role === 'thief'
          ? '<span class="badge badge-thief">🏃 THIEF WON</span>'
          : m.winner_role === 'draw'
          ? '<span class="badge badge-queue">🤝 DRAW</span>'
          : isLive
          ? '<span class="badge badge-online">IN PROGRESS</span>'
          : '—';

      const clickPid = !m.police_is_bot && m.police_player_id ? m.police_player_id : !m.thief_is_bot && m.thief_player_id ? m.thief_player_id : '';
      return `
        <tr class="${clickPid ? 'clickable' : ''}" ${clickPid ? `data-player-id="${escapeHtml(clickPid)}"` : ''}>
          <td>
            <strong>${formatRelativeTime(m.created_at)}</strong>
            <span class="sub-line">${formatExactTime(m.created_at)}</span>
          </td>
          <td>${typeBadge}</td>
          <td>${policeLabel}${pDist}</td>
          <td>${thiefLabel}${tDist}</td>
          <td>${escapeHtml(formatCityLabel(m.city))}</td>
          <td>${winnerHtml}</td>
          <td><span class="playtime-val">${formatDuration(m.duration_seconds)}</span></td>
          <td>${escapeHtml(m.end_reason || m.status || '—')}</td>
        </tr>
      `;
    })
    .join('');

  mBody.querySelectorAll('tr[data-player-id]').forEach((row) => {
    row.addEventListener('click', () => openPlayerDrawer(row.getAttribute('data-player-id')));
  });
}

function renderSessionsTable(sessions) {
  const all = Array.isArray(sessions) ? sessions : [];
  const onlineCount = all.filter((s) => s.is_online).length;
  el('tab-count-sessions').textContent =
    onlineCount > 0 ? `${onlineCount} live / ${all.length}` : String(all.length);
  if (el('sessions-online-count')) {
    el('sessions-online-count').textContent = String(onlineCount);
  }

  const list = all.filter((s) => {
    if (activeSessionFilter === 'online') return Boolean(s.is_online);
    if (activeSessionFilter === 'multiplayer') {
      return s.activity_status === 'in_queue' || s.activity_status === 'in_1v1';
    }
    if (activeSessionFilter === 'registered') return Boolean(s.is_registered);
    if (activeSessionFilter === 'guest') return !s.is_registered;
    return true;
  });

  const tbody = el('sessions-tbody');

  if (list.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="11" class="empty-cell">No visitor sessions match this filter right now.</td></tr>';
    return;
  }

  tbody.innerHTML = list
    .map((s) => {
      let activityBadge = 'Ended';
      let dotClass = 'offline';
      if (s.activity_status === 'in_queue') {
        dotClass = 'queue';
        const roleTxt = s.queue_role ? ` (${s.queue_role.toUpperCase()})` : '';
        activityBadge = `<span class="badge badge-queue">⚔️ IN 1v1 QUEUE${roleTxt}</span>`;
      } else if (s.activity_status === 'in_1v1') {
        dotClass = 'online';
        activityBadge = '<span class="badge badge-pvp">🎮 PLAYING 1v1</span>';
      } else if (s.is_online) {
        dotClass = 'online';
        activityBadge = '<span class="badge badge-online">🟢 ONLINE</span>';
      }
      return `
      <tr class="${s.player_id ? 'clickable' : ''}" ${s.player_id ? `data-player-id="${escapeHtml(s.player_id)}"` : ''}>
        <td>
          <div class="player-cell">
            <span class="status-dot ${dotClass}"></span>
            <span>${s.country_code ? renderFlagHtml(s.country_code) : ''}${s.is_registered ? '@' : ''}${escapeHtml(s.username)}</span>
          </div>
        </td>
        <td>
          ${s.is_returning ? '<span class="badge badge-returning">RETURNING</span>' : '<span class="badge badge-new">NEW</span>'}
          ${!s.is_registered ? ' <span class="badge badge-guest">GUEST</span>' : ''}
        </td>
        <td>${activityBadge}</td>
        <td><span class="playtime-val">${formatDuration(s.duration_seconds)}</span></td>
        <td><strong>${s.runs_in_session || 0}</strong></td>
        <td>${escapeHtml(formatCityLabel(s.city_last))}</td>
        <td>
          <span>${escapeHtml(s.device_type || '—')} / ${escapeHtml(s.os_name || '—')}</span>
          <span class="sub-line">${escapeHtml(s.browser_name || '—')} • ${escapeHtml(s.screen_size || '')}</span>
        </td>
        <td>${escapeHtml(s.referrer || 'Direct')}</td>
        <td>${escapeHtml(s.timezone || '—')}</td>
        <td>${formatExactTime(s.started_at)}</td>
        <td>${formatRelativeTime(s.last_ping_at)}</td>
      </tr>
    `;
    })
    .join('');

  tbody.querySelectorAll('tr[data-player-id]').forEach((row) => {
    row.addEventListener('click', () => openPlayerDrawer(row.getAttribute('data-player-id')));
  });
}

function renderDownloadsTable(downloads, summary) {
  const list = Array.isArray(downloads) ? downloads : [];
  if (el('tab-count-downloads')) {
    el('tab-count-downloads').textContent = String(summary?.total_downloads_all ?? list.length);
  }
  if (el('downloads-platform-summary')) {
    el('downloads-platform-summary').innerHTML = `
      <span class="badge badge-thief">🤖 ${Number(summary?.downloads_android || 0)} Android</span>
      <span class="badge badge-police">🍎 ${Number(summary?.downloads_ios || 0)} iOS</span>
      <span class="badge badge-guest">💻 ${Number(summary?.downloads_desktop || 0)} Desktop</span>
      <span class="badge badge-queue">🚀 ${Number(summary?.total_standalone_launches || 0)} Launches</span>
    `;
  }
  const tbody = el('downloads-tbody');
  if (!tbody) return;
  if (list.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="7" class="empty-cell">No PWA downloads recorded yet — installs appear here automatically when players install on mobile or desktop.</td></tr>';
    return;
  }
  tbody.innerHTML = list
    .map((d) => {
      const platBadge = /ios/i.test(d.platform)
        ? '<span class="badge badge-police">🍎 iOS Home Screen</span>'
        : /android/i.test(d.platform)
        ? '<span class="badge badge-thief">🤖 Android PWA</span>'
        : '<span class="badge badge-guest">💻 Desktop PWA</span>';
      return `
        <tr class="${d.player_id ? 'clickable' : ''}" ${d.player_id ? `data-player-id="${escapeHtml(d.player_id)}"` : ''}>
          <td>
            <div class="player-cell">
              <span>${renderFlagHtml(d.country_code || 'NG')}${d.is_registered ? '@' : ''}${escapeHtml(d.username)}</span>
              ${!d.is_registered ? '<span class="badge badge-guest">GUEST</span>' : ''}
            </div>
          </td>
          <td>${platBadge}</td>
          <td>
            <span>${escapeHtml(d.device_type || '—')} / ${escapeHtml(d.os_name || '—')}</span>
            <span class="sub-line">${escapeHtml(d.browser_name || '—')}</span>
          </td>
          <td><span class="badge badge-returning">${escapeHtml(d.install_source || 'install')}</span></td>
          <td><strong class="naira-val">${Number(d.standalone_launches || 1)}×</strong></td>
          <td>
            <strong>${formatRelativeTime(d.installed_at)}</strong>
            <span class="sub-line">${formatExactTime(d.installed_at)}</span>
          </td>
          <td>${formatRelativeTime(d.last_launch_at)}</td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('tr[data-player-id]').forEach((row) => {
    row.addEventListener('click', () => openPlayerDrawer(row.getAttribute('data-player-id')));
  });
}

function renderRunsTable(runs) {
  const list = Array.isArray(runs) ? runs : [];
  el('tab-count-runs').textContent = String(list.length);
  const tbody = el('runs-tbody');

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="empty-cell">No runs logged yet — newly completed runs appear here in real time.</td></tr>';
    return;
  }

  tbody.innerHTML = list
    .map((r) => {
      const mode = r.match_mode || 'solo';
      const role = r.role_selected || 'thief';
      const modeBadge =
        mode === '1v1_human'
          ? '<span class="badge badge-pvp">⚔️ 1v1 PvP</span>'
          : mode === '1v1_bot'
          ? '<span class="badge badge-queue">⚔️ 1v1 Bot</span>'
          : '<span class="badge badge-guest">SOLO</span>';
      const roleBadge =
        role === 'police'
          ? '<span class="badge badge-police">👮 Police</span>'
          : '<span class="badge badge-thief">🏃 Thief</span>';
      const resTag = r.match_result ? `<span class="sub-line">${escapeHtml(String(r.match_result).toUpperCase())}</span>` : '';
      return `
      <tr class="${r.player_id ? 'clickable' : ''}" ${r.player_id ? `data-player-id="${escapeHtml(r.player_id)}"` : ''}>
        <td>
          <strong>${formatRelativeTime(r.created_at)}</strong>
          <span class="sub-line">${formatExactTime(r.created_at)}</span>
        </td>
        <td><strong>${renderFlagHtml(r.country_code || 'NG')}@${escapeHtml(r.username)}</strong></td>
        <td>${modeBadge} ${roleBadge}${resTag}</td>
        <td>${escapeHtml(formatCityLabel(r.city))}</td>
        <td><strong>${Number(r.distance || 0).toLocaleString()}m</strong></td>
        <td><span class="naira-val">₦${Number(r.naira || 0).toLocaleString()}</span></td>
        <td><span class="playtime-val">${formatDuration(r.duration_seconds)}</span></td>
        <td>Heat ${r.heat_reached || 1}</td>
        <td>${r.perks_used || 0}</td>
        <td>${escapeHtml(r.bust_reason || '—')}</td>
      </tr>
    `;
    })
    .join('');

  tbody.querySelectorAll('tr[data-player-id]').forEach((row) => {
    row.addEventListener('click', () => openPlayerDrawer(row.getAttribute('data-player-id')));
  });
}

// ==================== PLAYER DEEP-DIVE DRAWER ====================

async function openPlayerDrawer(playerId) {
  if (!playerId) return;
  el('player-drawer-backdrop').classList.remove('hidden');
  el('player-drawer').classList.remove('hidden');
  el('drawer-username').textContent = 'Loading...';
  el('drawer-subtitle').textContent = 'Fetching full telemetry timeline';
  el('drawer-body').innerHTML = '<div class="empty-cell">Loading player runs &amp; sessions...</div>';

  try {
    const res = await callRpc('pt_admin_get_player_detail', {
      p_admin_token: adminToken,
      p_player_id: playerId,
    });
    if (!res.ok) {
      el('drawer-body').innerHTML = `<div class="empty-cell">${escapeHtml(res.error || 'Could not load player.')}</div>`;
      return;
    }

    const p = res.player;
    const c = p.casualties || {};
    el('drawer-username').innerHTML = `${renderFlagHtml(p.country_code || 'NG')}@${escapeHtml(p.username)}${p.has_password ? ' 🔒' : ''}`;
    el('drawer-subtitle').textContent = `${p.is_online ? '🟢 Online now' : `Last online ${formatRelativeTime(p.last_seen_at)}`} • Joined ${formatExactTime(p.created_at)}`;

    const runsRows =
      (res.runs || []).length > 0
        ? res.runs
            .map(
              (r) => `
              <tr>
                <td>${formatExactTime(r.created_at)}</td>
                <td>${escapeHtml(formatCityLabel(r.city))}</td>
                <td><strong>${r.distance}m</strong></td>
                <td class="naira-val">₦${Number(r.naira || 0).toLocaleString()}</td>
                <td class="playtime-val">${formatDuration(r.duration_seconds)}</td>
                <td>${escapeHtml(r.bust_reason || '—')}</td>
              </tr>
            `
            )
            .join('')
        : '<tr><td colspan="6" class="empty-cell">No granular runs logged for this player yet.</td></tr>';

    const sessRows =
      (res.sessions || []).length > 0
        ? res.sessions
            .map(
              (s) => `
              <tr>
                <td>${formatExactTime(s.started_at)}</td>
                <td class="playtime-val">${formatDuration(s.duration_seconds)}</td>
                <td>${s.runs_in_session || 0}</td>
                <td>${escapeHtml(s.device_type || '—')} / ${escapeHtml(s.os_name || '—')}</td>
                <td>${escapeHtml(s.referrer || 'Direct')}</td>
              </tr>
            `
            )
            .join('')
        : '<tr><td colspan="5" class="empty-cell">No tracked sessions yet.</td></tr>';

    el('drawer-body').innerHTML = `
      <div class="drawer-stats-grid">
        <div class="mini-stat">
          <div class="mini-stat-label">Time Played</div>
          <div class="mini-stat-val accent-violet">${formatMinutesDecimal(p.total_play_seconds)}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Sessions</div>
          <div class="mini-stat-val accent-sky">${p.total_sessions || 1}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Games Played</div>
          <div class="mini-stat-val">${p.games_played || 0}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Best / Total Dist</div>
          <div class="mini-stat-val">${Number(p.best_distance || 0).toLocaleString()}m</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Total Naira</div>
          <div class="mini-stat-val accent-amber">₦${Number(p.total_naira || 0).toLocaleString()}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Wallet / Items</div>
          <div class="mini-stat-val">₦${Number(p.wallet_balance || 0).toLocaleString()} • ${p.items_owned || 0}</div>
        </div>
      </div>

      <div class="panel-card" style="padding: 14px 16px;">
        <div class="drawer-section-title">Environment &amp; Street Casualties</div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12.5px;">
          <div><span style="color:#94a3b8">Last City:</span> <strong>${escapeHtml(formatCityLabel(p.last_city))}</strong></div>
          <div><span style="color:#94a3b8">Device:</span> <strong>${escapeHtml(p.last_device || '—')}</strong></div>
          <div><span style="color:#94a3b8">Timezone:</span> <strong>${escapeHtml(p.last_timezone || '—')}</strong></div>
          <div><span style="color:#94a3b8">Referrer:</span> <strong>${escapeHtml(p.last_referrer || 'Direct')}</strong></div>
          <div><span style="color:#94a3b8">Police Hit:</span> <strong>${c.policeHit || 0}</strong> • <span style="color:#94a3b8">Hawkers:</span> <strong>${c.hawkersHit || 0}</strong></div>
          <div><span style="color:#94a3b8">Vehicles:</span> <strong>${c.vehiclesWrecked || 0}</strong> • <span style="color:#94a3b8">Stalls:</span> <strong>${c.stallsTrashed || 0}</strong></div>
        </div>
      </div>

      <div>
        <div class="drawer-section-title">Individual Runs (${(res.runs || []).length})</div>
        <div class="panel-card table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Time</th><th>City</th><th>Dist</th><th>Naira</th><th>Dur</th><th>Bust Reason</th></tr>
            </thead>
            <tbody>${runsRows}</tbody>
          </table>
        </div>
      </div>

      <div>
        <div class="drawer-section-title">Session History (${(res.sessions || []).length})</div>
        <div class="panel-card table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Started</th><th>Duration</th><th>Runs</th><th>Device</th><th>Referrer</th></tr>
            </thead>
            <tbody>${sessRows}</tbody>
          </table>
        </div>
      </div>
    `;
  } catch (err) {
    el('drawer-body').innerHTML = `<div class="empty-cell">Error: ${escapeHtml(err.message)}</div>`;
  }
}

function closePlayerDrawer() {
  el('player-drawer-backdrop').classList.add('hidden');
  el('player-drawer').classList.add('hidden');
}

// ==================== CSV EXPORT ====================

function exportPlayersCSV() {
  const rows = getFilteredSortedPlayers();
  if (!rows.length) return;
  const headers = [
    'username',
    'country_code',
    'status',
    'secured',
    'last_seen_at',
    'total_play_minutes',
    'total_play_seconds',
    'total_sessions',
    'games_played',
    'best_distance',
    'total_distance',
    'best_naira',
    'total_naira',
    'wallet_balance',
    'items_owned',
    'last_city',
    'last_device',
    'last_referrer',
    'last_timezone',
    'created_at',
  ];
  const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    headers.join(','),
    ...rows.map((p) =>
      [
        p.username,
        p.country_code || 'NG',
        p.is_online ? 'ONLINE' : p.is_returning ? 'RETURNING' : 'NEW',
        p.has_password ? 'YES' : 'NO',
        p.last_seen_at,
        ((p.total_play_seconds || 0) / 60).toFixed(2),
        p.total_play_seconds || 0,
        p.total_sessions || 1,
        p.games_played || 0,
        p.best_distance || 0,
        p.total_distance || 0,
        p.best_naira || 0,
        p.total_naira || 0,
        p.wallet_balance || 0,
        p.items_owned || 0,
        p.last_city || 'lagos',
        p.last_device || '',
        p.last_referrer || 'Direct',
        p.last_timezone || '',
        p.created_at,
      ]
        .map(csvCell)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `police-and-thief-players-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ==================== DATA LOADING ====================

async function loadDashboard(silent = false) {
  if (!adminToken) return;
  if (!silent) {
    el('last-updated-label').textContent = 'Refreshing telemetry...';
  }
  try {
    const res = await callRpc('pt_admin_get_dashboard', {
      p_admin_token: adminToken,
      p_days: selectedDays,
    });
    if (!res.ok) {
      if (res.error === 'Unauthorized') {
        handleLogout(false);
      }
      return;
    }
    dashboardData = res;
    renderSummary(res.summary);
    renderPlayersTable();
    renderMultiplayerTab(res.live_queue, res.recent_matches, res.summary);
    renderBreakdowns(res);
    renderSessionsTable(res.sessions);
    renderDownloadsTable(res.recent_downloads, res.summary);
    renderRunsTable(res.recent_runs);
    el('last-updated-label').textContent = `Updated ${new Date(res.generated_at).toLocaleTimeString()}`;
  } catch (err) {
    el('last-updated-label').textContent = `Sync error: ${err.message}`;
  }
}

async function handleLogout(callServer = true) {
  const tok = adminToken;
  adminToken = '';
  adminInfo = null;
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  if (refreshTimer) clearInterval(refreshTimer);
  setLoggedInUI(false);
  if (callServer && tok) {
    callRpc('pt_admin_logout', { p_admin_token: tok }).catch(() => {});
  }
}

// ==================== EVENT WIRING ====================

el('admin-login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = el('admin-email').value.trim();
  const password = el('admin-password').value;
  const btn = el('btn-login');
  const errEl = el('login-error');

  errEl.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Verifying...';

  try {
    const res = await callRpc('pt_admin_login', { p_email: email, p_password: password });
    if (!res.ok) {
      errEl.textContent = res.error || 'Invalid credentials.';
      errEl.classList.remove('hidden');
    } else {
      adminToken = res.token;
      adminInfo = res.admin;
      localStorage.setItem(ADMIN_TOKEN_KEY, adminToken);
      el('admin-password').value = '';
      setLoggedInUI(true);
      await loadDashboard(false);
      startAutoRefresh();
    }
  } catch (err) {
    errEl.textContent = err.message || 'Network error while signing in.';
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In to Analytics';
  }
});

el('btn-logout').addEventListener('click', () => handleLogout(true));
el('btn-refresh').addEventListener('click', () => loadDashboard(false));
el('btn-export-csv').addEventListener('click', exportPlayersCSV);

el('btn-autorefresh').addEventListener('click', () => {
  autoRefresh = !autoRefresh;
  el('btn-autorefresh').textContent = autoRefresh ? 'Live: ON' : 'Live: OFF';
  el('btn-autorefresh').classList.toggle('active', autoRefresh);
  startAutoRefresh();
});

el('range-group').querySelectorAll('.range-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedDays = Number(btn.getAttribute('data-days'));
    el('range-group').querySelectorAll('.range-btn').forEach((b) => b.classList.toggle('active', b === btn));
    loadDashboard(false);
  });
});

function switchAdminTab(tabName) {
  activeTab = tabName;
  el('section-tabs').querySelectorAll('.tab-btn').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-tab') === activeTab);
  });
  ['players', 'multiplayer', 'overview', 'sessions', 'downloads', 'runs'].forEach((t) => {
    const panel = el(`tab-${t}`);
    if (panel) panel.classList.toggle('hidden', t !== activeTab);
  });
}

el('section-tabs').querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchAdminTab(btn.getAttribute('data-tab')));
});

el('live-online-pill')?.addEventListener('click', () => {
  activeSessionFilter = 'online';
  el('session-filters')?.querySelectorAll('.pill').forEach((p) => {
    p.classList.toggle('active', p.getAttribute('data-session-filter') === 'online');
  });
  switchAdminTab('sessions');
  renderSessionsTable(dashboardData?.sessions);
});

el('live-queue-pill')?.addEventListener('click', () => {
  switchAdminTab('multiplayer');
});

el('session-filters')?.querySelectorAll('.pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    activeSessionFilter = pill.getAttribute('data-session-filter');
    el('session-filters').querySelectorAll('.pill').forEach((p) => p.classList.toggle('active', p === pill));
    renderSessionsTable(dashboardData?.sessions);
  });
});

el('match-filters')?.querySelectorAll('.pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    activeMatchFilter = pill.getAttribute('data-match-filter');
    el('match-filters').querySelectorAll('.pill').forEach((p) => p.classList.toggle('active', p === pill));
    renderMultiplayerTab(dashboardData?.live_queue, dashboardData?.recent_matches, dashboardData?.summary);
  });
});

el('player-search').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderPlayersTable();
});

el('player-filters').querySelectorAll('.pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    activeFilter = pill.getAttribute('data-filter');
    el('player-filters').querySelectorAll('.pill').forEach((p) => p.classList.toggle('active', p === pill));
    renderPlayersTable();
  });
});

el('player-sort').addEventListener('change', (e) => {
  sortKey = e.target.value;
  renderPlayersTable();
});

el('btn-close-drawer').addEventListener('click', closePlayerDrawer);
el('player-drawer-backdrop').addEventListener('click', closePlayerDrawer);

// ==================== BOOTSTRAP ====================

async function init() {
  if (!adminToken) {
    setLoggedInUI(false);
    return;
  }
  try {
    const res = await callRpc('pt_admin_verify', { p_admin_token: adminToken });
    if (res.ok) {
      adminInfo = res.admin;
      setLoggedInUI(true);
      await loadDashboard(false);
      startAutoRefresh();
      return;
    }
  } catch {
    // Fall through to login
  }
  await handleLogout(false);
}

init();
