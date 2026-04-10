/* ═══════════════════════════════════════════════════════════
   FIFA WORLD CUP 2026 — MAIN APPLICATION
   Handles: i18n, navigation, countdown, polling, all renderers
   ═══════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  /* ══════════════════════════════
     STATE
  ══════════════════════════════ */
  const STATE = {
    lang:          localStorage.getItem('wc26_lang') || 'tr',
    section:       'home',
    scheduleFilter:'all',
    statsTab:      'scorers',
    liveData:      [],
    groupsData:    [],
    scheduleData:  [],
    scorersData:   [],
    assistsData:   [],
    cardsData:     [],
    pollingActive: false,
    previousLiveScores: {},
  };

  /* ══════════════════════════════
     TOURNAMENT DATE
  ══════════════════════════════ */
  const TOURNAMENT_START = new Date('2026-06-11T15:00:00Z');
  const TOURNAMENT_END   = new Date('2026-07-19T22:00:00Z');
  function isTournamentLive() {
    const now = Date.now();
    return now >= TOURNAMENT_START.getTime() && now <= TOURNAMENT_END.getTime();
  }
  function isTournamentOver() { return Date.now() > TOURNAMENT_END.getTime(); }

  /* ══════════════════════════════
     TİMEZONE — Dil → Saat Dilimi
  ══════════════════════════════ */
  const LANG_TIMEZONE = {
    tr: 'Europe/Istanbul',     // UTC+3
    en: 'America/New_York',    // UTC-5/-4 (ev sahibi ABD)
    es: 'America/Mexico_City', // UTC-6
    fr: 'Europe/Paris',        // UTC+1/+2
    de: 'Europe/Berlin',       // UTC+1/+2
    ar: 'Asia/Riyadh',         // UTC+3
    zh: 'Asia/Shanghai',       // UTC+8
    ja: 'Asia/Tokyo',          // UTC+9
    pt: 'America/Sao_Paulo',   // UTC-3
    ru: 'Europe/Moscow',       // UTC+3
  };

  /**
   * UTC saat stringini (örn. "20:00") ve tarihi (örn. "2026-06-11")
   * seçili dile göre yerel saate çevirir.
   * Gün sınırı geçerse tarihi de günceller.
   * @returns { localTime: "23:00", localDate: "2026-06-11", tzLabel: "EST" }
   */
  function convertToLocalTime(utcDateStr, utcTimeStr) {
    if (!utcTimeStr || utcTimeStr === '--:--') return { localTime: utcTimeStr, localDate: utcDateStr, tzLabel: '' };
    const tz = LANG_TIMEZONE[STATE.lang] || 'UTC';
    // Tam ISO string oluştur — Z ile UTC işaretle
    const isoStr = `${utcDateStr}T${utcTimeStr}:00Z`;
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return { localTime: utcTimeStr, localDate: utcDateStr, tzLabel: '' };

    const localTime = d.toLocaleTimeString('en-GB', {
      timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false
    });
    const localDate = d.toLocaleDateString('en-CA', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit'
    }); // YYYY-MM-DD formatı

    // Saat dilimi kısaltması
    let tzLabel = '';
    try {
      const parts = new Intl.DateTimeFormat('en', {
        timeZone: tz, timeZoneName: 'short'
      }).formatToParts(d);
      tzLabel = parts.find(p => p.type === 'timeZoneName')?.value || '';
    } catch {}

    return { localTime, localDate, tzLabel };
  }

  /* ══════════════════════════════
     I18N
  ══════════════════════════════ */
  function t(key) {
    const parts = key.split('.');
    let obj = window.TRANSLATIONS[STATE.lang] || window.TRANSLATIONS['tr'];
    for (const p of parts) { obj = obj?.[p]; if (obj === undefined) break; }
    if (obj === undefined) {
      // fallback to English
      let fb = window.TRANSLATIONS['en'];
      for (const p of parts) { fb = fb?.[p]; }
      return fb || key;
    }
    return obj;
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (val !== undefined) el.textContent = val;
    });
    // Update html dir attribute
    const langMeta = window.LANGUAGES.find(l => l.code === STATE.lang);
    document.documentElement.lang = STATE.lang;
    document.documentElement.dir  = langMeta?.dir || 'ltr';
    // Update nav language button
    const flag = document.getElementById('current-lang-flag');
    const name = document.getElementById('current-lang-name');
    if (flag && langMeta) flag.textContent = langMeta.flag;
    if (name && langMeta) name.textContent  = langMeta.code.toUpperCase();
  }

  function setLanguage(code) {
    STATE.lang = code;
    localStorage.setItem('wc26_lang', code);
    applyTranslations();
    // Re-render current section
    renderCurrentSection();
    updateLangGrids();
    closeLangDropdown();
    showToast(`${window.LANGUAGES.find(l=>l.code===code)?.flag} ${window.LANGUAGES.find(l=>l.code===code)?.name}`);
  }

  /* ══════════════════════════════
     NAVIGATION
  ══════════════════════════════ */
  function navigate(section) {
    STATE.section = section;
    // Show/hide sections
    document.querySelectorAll('.section').forEach(s => {
      s.classList.remove('active');
      s.classList.add('hidden');
    });
    const target = document.getElementById(`section-${section}`);
    if (target) {
      target.classList.remove('hidden');
      target.classList.add('active');
    }
    // Update nav buttons
    document.querySelectorAll('.nav-btn[data-section]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.section === section);
    });
    // Close mobile nav
    const mobileNav = document.getElementById('mobile-nav');
    if (mobileNav) mobileNav.classList.add('hidden');
    document.getElementById('hamburger')?.classList.remove('open');
    // Render
    renderCurrentSection();
    // Scroll top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderCurrentSection() {
    switch(STATE.section) {
      case 'home':     renderHome();     break;
      case 'live':     renderLive();     break;
      case 'groups':   renderGroups();   break;
      case 'schedule': renderSchedule(); break;
      case 'stats':    renderStats();    break;
      case 'settings': renderSettings(); break;
    }
  }

  /* ══════════════════════════════
     COUNTDOWN
  ══════════════════════════════ */
  let _cdInterval = null;
  function startCountdown() {
    if (_cdInterval) clearInterval(_cdInterval);
    updateCountdown();
    _cdInterval = setInterval(updateCountdown, 1000);
  }

  function updateCountdown() {
    const wrap = document.getElementById('countdown-wrap');
    const liveBanner = document.getElementById('tournament-live-wrap');
    if (!wrap) return;

    const now  = Date.now();
    const diff = TOURNAMENT_START.getTime() - now;

    if (diff <= 0) {
      wrap.classList.add('hidden');
      liveBanner?.classList.remove('hidden');
      return;
    }

    wrap.classList.remove('hidden');
    liveBanner?.classList.add('hidden');

    const days    = Math.floor(diff / 86400000);
    const hours   = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    setNum('cd-days',    String(days).padStart(2,'0'));
    setNum('cd-hours',   String(hours).padStart(2,'0'));
    setNum('cd-minutes', String(minutes).padStart(2,'0'));
    setNum('cd-seconds', String(seconds).padStart(2,'0'));
  }

  let _prevNums = {};
  function setNum(id, val) {
    const el = document.getElementById(id);
    if (!el) return;
    if (_prevNums[id] !== val) {
      el.textContent = val;
      el.classList.remove('updated');
      void el.offsetWidth;
      el.classList.add('updated');
      _prevNums[id] = val;
    }
  }

  /* ══════════════════════════════
     HOME RENDERER
  ══════════════════════════════ */
  function renderHome() {
    const preTournament = Date.now() < TOURNAMENT_START.getTime();
    const liveCount  = STATE.liveData.length;
    const today      = new Date().toISOString().split('T')[0];
    const todayCount = STATE.scheduleData.filter(m => m.date === today).length;
    const totalGoals = STATE.scorersData.reduce((a, p) => a + (p.goals || 0), 0);
    const leader     = STATE.scorersData[0]?.player?.split(' ').pop() || '—';

    if (preTournament) {
      // Turnuva öncesi: canlı maç yok, gol yok, lider yok
      setElText('qs-live',   '0');
      setElText('qs-goals',  '0');
      setElText('qs-leader', '—');
      // Bugüne denk gelen resmi maç tarihi var mı?
      setElText('qs-today',  todayCount > 0 ? String(todayCount) : '0');
    } else {
      setElText('qs-live',   String(liveCount));
      setElText('qs-today',  String(todayCount));
      setElText('qs-goals',  String(totalGoals));
      setElText('qs-leader', leader);
    }

    // Live badge on nav (only when there are actual live matches)
    const badge = document.getElementById('live-count-badge');
    if (badge) {
      badge.textContent = String(liveCount);
      badge.classList.toggle('hidden', liveCount === 0);
    }

    // Home live preview
    const preview = document.getElementById('home-live-preview');
    const cards   = document.getElementById('home-live-cards');
    if (liveCount > 0 && preview && cards) {
      preview.classList.remove('hidden');
      cards.innerHTML = STATE.liveData.slice(0, 3).map(m => buildMatchCardHTML(m)).join('');
    } else if (preview) {
      preview.classList.add('hidden');
    }
  }

  /* ══════════════════════════════
     LIVE RENDERER
  ══════════════════════════════ */
  function renderLive() {
    const container = document.getElementById('live-container');
    if (!container) return;

    updateLastUpdated('live-last-updated');

    if (STATE.liveData.length === 0) {
      container.innerHTML = buildNoLiveHTML();
      return;
    }

    container.innerHTML = `<div class="live-matches-list">
      ${STATE.liveData.map(m => buildMatchCardHTML(m)).join('')}
    </div>`;
  }

  function buildNoLiveHTML() {
    const isLive   = isTournamentLive();
    const isOver   = isTournamentOver();
    const icon     = isOver ? '🏆' : '⏳';
    const title    = isLive ? t('live.no_matches_title') : (isOver ? t('schedule.final') : t('live.no_matches_title'));
    const sub      = isTournamentLive() ? t('live.no_matches_sub') : t('live.tournament_soon');

    return `<div class="no-live-wrap">
      <div class="no-live-icon">${icon}</div>
      <div class="no-live-title">${title}</div>
      <div class="no-live-sub">${sub}</div>
    </div>`;
  }

  function buildMatchCardHTML(m) {
    const isLive = m.status === 'LIVE';
    const isHT   = m.status === 'HT';
    const isFT   = m.status === 'FT' || m.status === 'AET' || m.status === 'PEN';
    const active = isLive || isHT;

    let statusHTML = '';
    if (isLive)     statusHTML = `<span class="match-status live-status"><span class="status-dot"></span> ${m.minute}' LIVE</span>`;
    else if (isHT)  statusHTML = `<span class="match-status live-status"><span class="status-dot"></span> ${t('common.halftime')}</span>`;
    else if (isFT)  statusHTML = `<span class="match-status finished-status"><span class="status-dot"></span> ${t('common.fulltime')}</span>`;
    else            statusHTML = `<span class="match-status scheduled-status"><span class="status-dot"></span> ${t('common.loading')}</span>`;

    const scoreClass = active ? 'match-score live-score' : 'match-score';
    const scoreHTML  = `<span class="${scoreClass}">${m.home.score} — ${m.away.score}</span>`;

    const eventsHTML = (m.events || []).map(e => {
      const icon = e.type === 'goal' ? '⚽' : e.type === 'yellow' ? '🟨' : e.type === 'red' ? '🟥' : '🔄';
      const side = e.team === 'home' ? m.home.short : m.away.short;
      const assist = e.assist ? `<span class="event-assist">(${e.assist})</span>` : '';
      return `<div class="event-row">
        <span class="event-minute">${e.minute}'</span>
        <span class="event-icon">${icon}</span>
        <span class="event-player">${e.player}</span>
        ${assist}
        <span class="event-team-side">${side}</span>
      </div>`;
    }).join('');

    return `<div class="match-card ${active ? 'live' : (isFT ? 'finished' : '')} glass-card">
      <div class="match-header">
        <span class="match-stage">${m.stage}</span>
        ${statusHTML}
      </div>
      <div class="match-body">
        <div class="match-team">
          <div class="team-flag">${m.home.flag}</div>
          <div class="team-name">${m.home.name}</div>
          <div class="team-name-short">${m.home.short}</div>
        </div>
        <div class="match-score-wrap">
          ${scoreHTML}
        </div>
        <div class="match-team away">
          <div class="team-flag">${m.away.flag}</div>
          <div class="team-name">${m.away.name}</div>
          <div class="team-name-short">${m.away.short}</div>
        </div>
      </div>
      ${eventsHTML ? `<div class="match-events">${eventsHTML}</div>` : ''}
    </div>`;
  }

  /* ══════════════════════════════
     GROUPS RENDERER
  ══════════════════════════════ */
  function renderGroups() {
    const container = document.getElementById('groups-container');
    if (!container) return;
    updateLastUpdated('groups-last-updated');

    if (STATE.groupsData.length === 0) {
      container.innerHTML = loadingHTML();
      return;
    }

    container.innerHTML = STATE.groupsData.map(g => buildGroupCardHTML(g)).join('');
  }

  function buildGroupCardHTML(group) {
    const gName     = `${t('groups.group')} ${group.name}`;
    // Turnuva başlamadan önce hiç maç oynanmamış — sıralama/renk gösterme
    const pretournament = (group.teams || []).every(tm => tm.played === 0);

    const rows = (group.teams || []).map((team, i) => {
      const pos      = i + 1;
      // Yalnızca maç oynandıysa renklendirme yap
      const posClass = pretournament ? 'out-pos'
                      : pos <= 2    ? 'q-pos'
                      : pos === 3   ? 'p-pos'
                      :               'out-pos';
      const gd      = team.gd !== undefined ? team.gd : (team.gf - team.ga);
      const gdStr   = gd > 0 ? `+${gd}` : String(gd);
      const gdClass = gd > 0 ? 'pos' : (gd < 0 ? 'neg' : '');

      return `<tr class="team-row">
        <td><div class="team-cell">
          <div class="pos-circle ${posClass}">${pos}</div>
          <span class="team-flag-sm">${team.flag}</span>
          <span class="team-name-sm">${team.name}</span>
        </div></td>
        <td>${team.played}</td>
        <td>${team.won}</td>
        <td>${team.drawn}</td>
        <td>${team.lost}</td>
        <td>${team.gf}</td>
        <td>${team.ga}</td>
        <td class="td-gd ${gdClass}">${pretournament ? '—' : gdStr}</td>
        <td class="td-pts" style="color:${pretournament ? 'var(--text3)' : 'var(--gold)'}">${team.pts}</td>
      </tr>`;
    }).join('');

    const subHeader = pretournament
      ? `<span class="group-pre-badge">📋 Grup Çekimi</span>`
      : `<span class="group-match-count">${group.teams?.[0]?.played || 0}/3 ${t('groups.played')}</span>`;

    return `<div class="group-card glass-card">
      <div class="group-card-header">
        <span class="group-name">${gName}</span>
        ${subHeader}
      </div>
      <table class="group-table">
        <thead><tr>
          <th>${t('groups.pos')}</th>
          <th>${t('groups.played')}</th>
          <th>${t('groups.won')}</th>
          <th>${t('groups.drawn')}</th>
          <th>${t('groups.lost')}</th>
          <th>${t('groups.gf')}</th>
          <th>${t('groups.ga')}</th>
          <th>${t('groups.gd')}</th>
          <th>${t('groups.pts')}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  }

  /* ══════════════════════════════
     SCHEDULE RENDERER
  ══════════════════════════════ */
  function renderSchedule() {
    const container = document.getElementById('schedule-container');
    if (!container) return;
    updateLastUpdated('schedule-last-updated');

    if (STATE.scheduleData.length === 0) {
      container.innerHTML = loadingHTML();
      return;
    }

    // Eşleşmeleri YEREL tarihe göre grupla (UTC tarihinden farklı olabilir)
    const byDate = {};
    STATE.scheduleData.forEach(m => {
      // utcTime alanı varsa kullan, yoksa time alanını fallback yap
      const utcTime = m.utcTime || m.time || '00:00';
      const { localDate } = convertToLocalTime(m.date, utcTime);
      const key = localDate || m.date;
      if (!byDate[key]) byDate[key] = [];
      byDate[key].push({ ...m, _localDate: key, _utcTime: utcTime });
    });

    const html = Object.entries(byDate)
      .sort(([a],[b]) => a.localeCompare(b))
      .map(([date, matches]) => {
        const d = new Date(date + 'T12:00:00');
        const dayLabel = formatDateLabel(d);
        const matchesHTML = matches.map(m => buildScheduleRowHTML(m)).join('');
        return `<div class="schedule-day-group">
          <div class="schedule-day-header">${dayLabel}</div>
          <div class="schedule-matches">${matchesHTML}</div>
        </div>`;
      }).join('');

    container.innerHTML = html || `<div class="empty-wrap">
      <div class="empty-icon">📭</div>
      <div class="empty-text">${t('schedule.no_matches')}</div>
    </div>`;
  }

  function buildScheduleRowHTML(m) {
    const isLive  = m.status === 'LIVE' || m.status === '1H' || m.status === '2H';
    const isHT    = m.status === 'HT';
    const isFT    = m.status === 'FT' || m.status === 'AET' || m.status === 'PEN';
    const isNS    = m.status === 'NS';
    const active  = isLive || isHT;

    // Saat dilimine dönüştür
    const utcTime = m._utcTime || m.utcTime || m.time || '--:--';
    const { localTime, tzLabel } = convertToLocalTime(m._localDate || m.date, utcTime);
    const displayTime = localTime || utcTime;

    let statusHTML, scoreHTML;

    if (isFT) {
      statusHTML = `<span class="sch-status done">${t('common.fulltime')}</span>`;
      scoreHTML  = `<div class="sch-score-box"><div class="sch-score">${m.score?.home ?? 0} - ${m.score?.away ?? 0}</div></div>`;
    } else if (active) {
      const minStr = isHT ? t('common.halftime') : `${m.minute}'`;
      statusHTML = `<span class="sch-status live">🔴 ${minStr}</span>`;
      scoreHTML  = `<div class="sch-score-box"><div class="sch-score live-sch">${m.score?.home ?? 0} - ${m.score?.away ?? 0}</div></div>`;
    } else {
      statusHTML = `<span class="sch-status soon">${displayTime}${tzLabel ? '<span class="sch-tz"> '+tzLabel+'</span>' : ''}</span>`;
      scoreHTML  = `<div class="sch-score-box"><div class="sch-vs">vs</div></div>`;
    }

    // Sol sütun: canlı ise dakika, bitti ise ✓, planlı ise yerel saat
    const leftCol = isFT ? '✓' : active ? `${m.minute}'` : displayTime;

    return `<div class="schedule-match ${active ? 'is-live' : ''}">
      <div class="sch-time">${leftCol}</div>
      <div class="sch-team">
        <span class="sch-team-flag">${m.home.flag}</span>
        <span class="sch-team-name">${m.home.name}</span>
      </div>
      ${scoreHTML}
      <div class="sch-team right">
        <span class="sch-team-flag">${m.away.flag}</span>
        <span class="sch-team-name">${m.away.name}</span>
      </div>
      ${statusHTML}
    </div>`;
  }

  function formatDateLabel(d) {
    const tz      = LANG_TIMEZONE[STATE.lang] || 'UTC';
    const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: tz });
    const dateStr  = d.toLocaleDateString('en-CA', { timeZone: tz });
    const tomorrowDate = new Date(); tomorrowDate.setDate(new Date().getDate()+1);
    const tomorrowStr  = tomorrowDate.toLocaleDateString('en-CA', { timeZone: tz });
    const yesterdayDate = new Date(); yesterdayDate.setDate(new Date().getDate()-1);
    const yesterdayStr  = yesterdayDate.toLocaleDateString('en-CA', { timeZone: tz });

    const longLabel = d.toLocaleDateString(STATE.lang, {
      timeZone: tz, weekday:'long', day:'numeric', month:'long', year:'numeric'
    });
    const shortLabel = d.toLocaleDateString(STATE.lang, {
      timeZone: tz, day:'numeric', month:'long'
    });

    if (dateStr === todayStr)     return `📅 ${t('schedule.today')} — ${shortLabel}`;
    if (dateStr === tomorrowStr)  return `⏭ ${longLabel}`;
    if (dateStr === yesterdayStr) return `⏮ ${longLabel}`;
    return longLabel;
  }

  /* ══════════════════════════════
     STATS RENDERER
  ══════════════════════════════ */
  function renderStats() {
    const container = document.getElementById('stats-container');
    if (!container) return;
    updateLastUpdated('stats-last-updated');

    switch(STATE.statsTab) {
      case 'scorers':  renderScorers(container);  break;
      case 'assists':  renderAssists(container);  break;
      case 'cards':    renderCards(container);    break;
    }
  }

  function renderScorers(container) {
    if (!STATE.scorersData.length) { container.innerHTML = emptyStatsHTML(); return; }
    const rows = STATE.scorersData.map((p, i) => `<tr>
      <td class="stats-rank ${rankClass(i)}">${rankIcon(i)}</td>
      <td><div class="player-cell">
        <span class="player-flag">${p.flag}</span>
        <div class="player-info">
          <span class="player-name">${p.player}</span>
          <span class="player-team">${p.team}</span>
        </div>
      </div></td>
      <td class="stat-num">${p.goals}</td>
      <td style="color:var(--text2);font-size:14px;text-align:right">${p.assists}</td>
    </tr>`).join('');

    container.innerHTML = `<div class="stats-table-wrap"><table class="stats-table">
      <thead><tr>
        <th>${t('stats.rank')}</th>
        <th>${t('stats.player')}</th>
        <th style="text-align:right">${t('stats.goals')}</th>
        <th style="text-align:right">${t('stats.assists_col')}</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
  }

  function renderAssists(container) {
    if (!STATE.assistsData.length) { container.innerHTML = emptyStatsHTML(); return; }
    const rows = STATE.assistsData.map((p, i) => `<tr>
      <td class="stats-rank ${rankClass(i)}">${rankIcon(i)}</td>
      <td><div class="player-cell">
        <span class="player-flag">${p.flag}</span>
        <div class="player-info">
          <span class="player-name">${p.player}</span>
          <span class="player-team">${p.team}</span>
        </div>
      </div></td>
      <td class="stat-num">${p.assists}</td>
      <td style="color:var(--text2);font-size:14px;text-align:right">${p.goals}</td>
    </tr>`).join('');

    container.innerHTML = `<div class="stats-table-wrap"><table class="stats-table">
      <thead><tr>
        <th>${t('stats.rank')}</th>
        <th>${t('stats.player')}</th>
        <th style="text-align:right">${t('stats.assists_col')}</th>
        <th style="text-align:right">${t('stats.goals')}</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
  }

  function renderCards(container) {
    if (!STATE.cardsData.length) { container.innerHTML = emptyStatsHTML(); return; }
    const rows = STATE.cardsData.map((p, i) => `<tr>
      <td class="stats-rank ${rankClass(i)}">${rankIcon(i)}</td>
      <td><div class="player-cell">
        <span class="player-flag">${p.flag}</span>
        <div class="player-info">
          <span class="player-name">${p.player}</span>
          <span class="player-team">${p.team}</span>
        </div>
      </div></td>
      <td style="text-align:right"><span style="background:rgba(255,214,10,0.15);color:#ffd60a;padding:3px 10px;border-radius:6px;font-weight:700">${p.yellow} 🟨</span></td>
      <td style="text-align:right"><span style="background:rgba(230,57,70,0.15);color:var(--red);padding:3px 10px;border-radius:6px;font-weight:700">${p.red} 🟥</span></td>
    </tr>`).join('');

    container.innerHTML = `<div class="stats-table-wrap"><table class="stats-table">
      <thead><tr>
        <th>${t('stats.rank')}</th>
        <th>${t('stats.player')}</th>
        <th style="text-align:right">${t('stats.yellow')}</th>
        <th style="text-align:right">${t('stats.red')}</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
  }

  function rankClass(i) { return i===0?'gold':i===1?'silver':i===2?'bronze':''; }
  function rankIcon(i)  { return i===0?'🥇':i===1?'🥈':i===2?'🥉':String(i+1); }

  function emptyStatsHTML() {
    const preTournament = Date.now() < TOURNAMENT_START.getTime();
    if (preTournament) {
      return `<div class="empty-wrap">
        <div class="empty-icon">⏳</div>
        <div class="empty-text">${t('stats.no_data')}</div>
        <div class="empty-sub" style="margin-top:8px;font-size:13px;color:var(--text3)">
          11 Haziran 2026 · USA · Canada · Mexico
        </div>
        <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
          <div class="hero-tag">🗓️ ${ Math.ceil((TOURNAMENT_START - Date.now()) / 86400000) } gün kaldı</div>
          <div class="hero-tag">⚽ 104 Maç</div>
          <div class="hero-tag">👥 48 Takım</div>
        </div>
      </div>`;
    }
    return `<div class="empty-wrap">
      <div class="empty-icon">📊</div>
      <div class="empty-text">${t('stats.no_data')}</div>
    </div>`;
  }

  /* ══════════════════════════════
     SETTINGS RENDERER
  ══════════════════════════════ */
  function renderSettings() {
    updateApiModeUI();
    buildSettingsLangGrid();
  }

  function updateApiModeUI() {
    const badge    = document.getElementById('mode-badge');
    const modeText = document.getElementById('mode-text');
    const hasKey   = API.hasKey();

    if (badge) {
      badge.className = `mode-badge ${hasKey ? 'live-mode' : 'demo'}`;
    }
    if (modeText) {
      modeText.textContent = hasKey ? t('settings.live_mode') : t('settings.demo_mode');
    }
    // Update dot inside badge
    const dot = badge?.querySelector('.mode-dot');
    if (dot) {
      dot.className = `mode-dot ${hasKey ? 'live-dot-badge' : 'demo-dot'}`;
    }
  }

  function buildSettingsLangGrid() {
    const grid = document.getElementById('settings-lang-grid');
    if (!grid) return;
    grid.innerHTML = window.LANGUAGES.map(l => `<button
      class="lang-option-btn ${l.code === STATE.lang ? 'active' : ''}"
      data-lang="${l.code}">
      <span>${l.flag}</span>
      <span>${l.native}</span>
    </button>`).join('');
    grid.querySelectorAll('[data-lang]').forEach(btn => {
      btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
    });
  }

  /* ══════════════════════════════
     LANGUAGE DROPDOWN
  ══════════════════════════════ */
  function buildLangDropdown() {
    const dd = document.getElementById('lang-dropdown');
    if (!dd) return;
    dd.innerHTML = window.LANGUAGES.map(l => `<button
      class="lang-option ${l.code === STATE.lang ? 'active' : ''}"
      data-lang="${l.code}">
      <span class="lang-flag">${l.flag}</span>
      <span>${l.name}</span>
      <span class="lang-native">${l.native}</span>
    </button>`).join('');
    dd.querySelectorAll('[data-lang]').forEach(btn => {
      btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
    });
  }

  function updateLangGrids() {
    buildLangDropdown();
    buildSettingsLangGrid();
  }

  function closeLangDropdown() {
    document.getElementById('lang-dropdown')?.classList.add('hidden');
  }

  /* ══════════════════════════════
     DATA FETCHING & POLLING
  ══════════════════════════════ */
  let _liveInterval     = null;
  let _groupsInterval   = null;
  let _scheduleInterval = null;
  let _statsInterval    = null;

  async function fetchAllData() {
    await Promise.allSettled([
      fetchLive(),
      fetchGroups(),
      fetchSchedule(),
      fetchStats(),
    ]);
    renderHome();
  }

  async function fetchLive() {
    try {
      const { data } = await API.fetchLive();
      // Check for score changes to trigger animations
      data.forEach(m => {
        const prevKey  = `${m.id}`;
        const prevHome = STATE.previousLiveScores[`${prevKey}_h`];
        const prevAway = STATE.previousLiveScores[`${prevKey}_a`];
        if (prevHome !== undefined && prevHome !== m.home.score) triggerGoalCelebration();
        if (prevAway !== undefined && prevAway !== m.away.score) triggerGoalCelebration();
        STATE.previousLiveScores[`${prevKey}_h`] = m.home.score;
        STATE.previousLiveScores[`${prevKey}_a`] = m.away.score;
      });
      STATE.liveData = data;

      // Update live badge
      const badge = document.getElementById('live-count-badge');
      if (badge) {
        badge.textContent = String(data.length);
        badge.classList.toggle('hidden', data.length === 0);
      }
      if (STATE.section === 'live') renderLive();
    } catch(e) { console.error('fetchLive error:', e); }
  }

  async function fetchGroups() {
    try {
      const { data } = await API.fetchGroups();
      STATE.groupsData = data;
      if (STATE.section === 'groups') renderGroups();
    } catch(e) { console.error('fetchGroups error:', e); }
  }

  async function fetchSchedule() {
    try {
      const { data } = await API.fetchSchedule(STATE.scheduleFilter);
      STATE.scheduleData = data;
      if (STATE.section === 'schedule') renderSchedule();
    } catch(e) { console.error('fetchSchedule error:', e); }
  }

  async function fetchStats() {
    try {
      const [s, a, c] = await Promise.all([
        API.fetchScorers(),
        API.fetchAssists(),
        API.fetchCards(),
      ]);
      STATE.scorersData = s.data;
      STATE.assistsData = a.data;
      STATE.cardsData   = c.data;
      if (STATE.section === 'stats') renderStats();
    } catch(e) { console.error('fetchStats error:', e); }
  }

  function startPolling() {
    if (_liveInterval) return;
    const liveInterval = isTournamentLive() ? 30000 : 60000;
    _liveInterval     = setInterval(fetchLive,    liveInterval);
    _groupsInterval   = setInterval(fetchGroups,  60000);
    _scheduleInterval = setInterval(fetchSchedule, 300000);
    _statsInterval    = setInterval(fetchStats,    300000);
    STATE.pollingActive = true;
  }

  /* ══════════════════════════════
     GOAL CELEBRATION
  ══════════════════════════════ */
  function triggerGoalCelebration() {
    const overlay = document.getElementById('goal-overlay');
    if (!overlay) return;
    overlay.classList.remove('hidden');
    launchConfetti();
    setTimeout(() => overlay.classList.add('hidden'), 2000);
  }

  function launchConfetti() {
    const colors = ['#f0b840','#e63946','#4cc9f0','#2dc653','#ffffff'];
    for (let i = 0; i < 60; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.cssText = `
        left: ${Math.random()*100}%;
        top: -20px;
        background: ${colors[Math.floor(Math.random()*colors.length)]};
        width: ${Math.random()*10+5}px;
        height: ${Math.random()*10+5}px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-duration: ${Math.random()*2+1.5}s;
        animation-delay: ${Math.random()*0.5}s;
      `;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 4000);
    }
  }

  /* ══════════════════════════════
     HELPERS
  ══════════════════════════════ */
  function loadingHTML() {
    return `<div class="loading-wrap">
      <div class="spinner"></div>
      <div class="loading-text">${t('common.loading')}</div>
    </div>`;
  }

  function setElText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function updateLastUpdated(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const now  = new Date();
    const time = now.toLocaleTimeString(STATE.lang, { hour:'2-digit', minute:'2-digit', second:'2-digit' });
    el.textContent = time;
  }

  function showToast(msg, type='') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.className   = `toast ${type}`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2500);
  }

  /* ══════════════════════════════
     EVENT LISTENERS
  ══════════════════════════════ */
  function bindEvents() {
    // Navigation
    document.querySelectorAll('.nav-btn[data-section]').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.section));
    });

    // Logo → Home
    document.getElementById('logo-btn')?.addEventListener('click', () => navigate('home'));

    // Quick stat cards
    document.querySelectorAll('[data-goto]').forEach(el => {
      el.addEventListener('click', () => navigate(el.dataset.goto));
    });

    // Language toggle
    document.getElementById('lang-toggle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const dd = document.getElementById('lang-dropdown');
      dd?.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#lang-selector')) closeLangDropdown();
    });

    // Hamburger
    document.getElementById('hamburger')?.addEventListener('click', () => {
      const mobileNav = document.getElementById('mobile-nav');
      const hamburger = document.getElementById('hamburger');
      mobileNav?.classList.toggle('hidden');
      hamburger?.classList.toggle('open');
    });

    // Schedule filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        STATE.scheduleFilter = btn.dataset.filter;
        document.getElementById('schedule-container').innerHTML = loadingHTML();
        fetchSchedule().then(renderSchedule);
      });
    });

    // Stats tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        STATE.statsTab = btn.dataset.tab;
        renderStats();
      });
    });

    // Refresh buttons
    document.getElementById('live-refresh-btn')?.addEventListener('click', async function() {
      this.classList.add('spinning');
      await fetchLive();
      setTimeout(() => this.classList.remove('spinning'), 700);
    });
    document.getElementById('groups-refresh-btn')?.addEventListener('click', async function() {
      this.classList.add('spinning');
      await fetchGroups();
      setTimeout(() => this.classList.remove('spinning'), 700);
    });

    // API Key
    document.getElementById('toggle-api-key')?.addEventListener('click', () => {
      const input = document.getElementById('api-key-input');
      input.type  = input.type === 'password' ? 'text' : 'password';
    });

    document.getElementById('save-api-key')?.addEventListener('click', async () => {
      const key     = document.getElementById('api-key-input').value.trim();
      const saveMsg = document.getElementById('save-msg');
      API.setKey(key);
      localStorage.setItem('wc26_apikey', key);
      updateApiModeUI();
      saveMsg?.classList.remove('hidden');
      setTimeout(() => saveMsg?.classList.add('hidden'), 2500);
      showToast('✅ ' + t('settings.saved'), 'success');
      // Re-fetch with new key
      await fetchAllData();
    });

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
      document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });

    // Click on goal-overlay to dismiss
    document.getElementById('goal-overlay')?.addEventListener('click', () => {
      document.getElementById('goal-overlay')?.classList.add('hidden');
    });
  }

  /* ══════════════════════════════
     INIT
  ══════════════════════════════ */
  async function init() {
    // Restore saved API key
    const savedKey = localStorage.getItem('wc26_apikey') || '';
    if (savedKey) {
      API.setKey(savedKey);
      const input = document.getElementById('api-key-input');
      if (input) input.value = savedKey;
    }

    // Build language UI
    buildLangDropdown();
    buildSettingsLangGrid();

    // Apply translations
    applyTranslations();

    // Start countdown
    startCountdown();

    // Bind all events
    bindEvents();

    // Fetch data with loading placeholders
    document.getElementById('groups-container').innerHTML   = loadingHTML();
    document.getElementById('schedule-container').innerHTML = loadingHTML();
    document.getElementById('live-container').innerHTML     = loadingHTML();
    document.getElementById('stats-container').innerHTML    = loadingHTML();

    // Initial data fetch
    await fetchAllData();

    // Start polling
    startPolling();

    // Render home
    navigate('home');
  }

  // Boot after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
