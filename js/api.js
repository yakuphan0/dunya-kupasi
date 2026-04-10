/* ═══════════════════════════════════════════════════════
   FIFA WORLD CUP 2026 — API LAYER
   API-Football (api-sports.io) wrapper + Mock data
   Grup verisi: Resmi 5 Aralık 2025 çekimi (Washington D.C.)
   ═══════════════════════════════════════════════════════ */

window.API = (() => {
  /* ── Constants ── */
  const BASE_URL  = 'https://v3.football.api-sports.io';
  const LEAGUE_ID = 1;
  const SEASON    = 2026;

  /* ── State ── */
  let _apiKey = '';
  let _cache  = {};

  /* ── Helpers ── */
  function setKey(key) { _apiKey = key; }
  function getKey()    { return _apiKey; }
  function hasKey()    { return _apiKey && _apiKey.length > 10; }

  async function request(endpoint, params = {}) {
    if (!hasKey()) throw new Error('NO_KEY');
    const qs = new URLSearchParams({ league: LEAGUE_ID, season: SEASON, ...params }).toString();
    const url = `${BASE_URL}${endpoint}?${qs}`;
    if (_cache[url] && Date.now() - _cache[url].ts < 20000) return _cache[url].data;
    const res = await fetch(url, { headers: { 'x-apisports-key': _apiKey } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.errors && Object.keys(json.errors).length) throw new Error(JSON.stringify(json.errors));
    _cache[url] = { ts: Date.now(), data: json.response };
    return json.response;
  }

  async function getLiveFixtures()        { return request('/fixtures', { live: 'all' }); }
  async function getFixtureEvents(id)     {
    const url = `${BASE_URL}/fixtures/events?fixture=${id}`;
    if (_cache[url] && Date.now() - _cache[url].ts < 15000) return _cache[url].data;
    const res  = await fetch(url, { headers: { 'x-apisports-key': _apiKey } });
    const json = await res.json();
    _cache[url] = { ts: Date.now(), data: json.response };
    return json.response;
  }
  async function getStandings()           { return request('/standings'); }
  async function getFixtures(from, to)    { return request('/fixtures', { from, to }); }
  async function getTopScorers()          { return request('/players/topscorers'); }
  async function getTopAssists()          { return request('/players/topassists'); }
  async function getTopCards()            { return request('/players/topyellowcards'); }

  /* ══════════════════════════════════════════════════════════
     MOCK DATA — Turnuva henüz başlamadı (11 Haziran 2026)
     Grup çekimi: 5 Aralık 2025, Washington D.C. — RESMİ
  ══════════════════════════════════════════════════════════ */

  function mkT(name, short, flag) {
    return { name, short, flag, pos:0, played:0, won:0, drawn:0, lost:0, gf:0, ga:0, gd:0, pts:0 };
  }

  /* ── RESMİ GRUP ÇEKİMİ — 5 Aralık 2025 ── */
  const MOCK_GROUPS = [
    { name:'A', teams:[
      mkT('Mexico',          'MEX', '🇲🇽'),
      mkT('South Korea',     'KOR', '🇰🇷'),
      mkT('South Africa',    'RSA', '🇿🇦'),
      mkT('Czechia',         'CZE', '🇨🇿'),
    ]},
    { name:'B', teams:[
      mkT('Canada',          'CAN', '🇨🇦'),
      mkT('Switzerland',     'SUI', '🇨🇭'),
      mkT('Qatar',           'QAT', '🇶🇦'),
      mkT('Bosnia & Herz.',  'BIH', '🇧🇦'),
    ]},
    { name:'C', teams:[
      mkT('Brazil',          'BRA', '🇧🇷'),
      mkT('Morocco',         'MAR', '🇲🇦'),
      mkT('Scotland',        'SCO', '🏴󠁧󠁢󠁳󠁣󠁴󠁿'),
      mkT('Haiti',           'HAI', '🇭🇹'),
    ]},
    { name:'D', teams:[
      mkT('USA',             'USA', '🇺🇸'),
      mkT('Paraguay',        'PAR', '🇵🇾'),
      mkT('Australia',       'AUS', '🇦🇺'),
      mkT('Türkiye',         'TUR', '🇹🇷'),
    ]},
    { name:'E', teams:[
      mkT('Germany',         'GER', '🇩🇪'),
      mkT('Ecuador',         'ECU', '🇪🇨'),
      mkT('Ivory Coast',     'CIV', '🇨🇮'),
      mkT('Curaçao',         'CUW', '🇨🇼'),
    ]},
    { name:'F', teams:[
      mkT('Netherlands',     'NED', '🇳🇱'),
      mkT('Japan',           'JPN', '🇯🇵'),
      mkT('Tunisia',         'TUN', '🇹🇳'),
      mkT('Sweden',          'SWE', '🇸🇪'),
    ]},
    { name:'G', teams:[
      mkT('Belgium',         'BEL', '🇧🇪'),
      mkT('Iran',            'IRN', '🇮🇷'),
      mkT('Egypt',           'EGY', '🇪🇬'),
      mkT('New Zealand',     'NZL', '🇳🇿'),
    ]},
    { name:'H', teams:[
      mkT('Spain',           'ESP', '🇪🇸'),
      mkT('Uruguay',         'URU', '🇺🇾'),
      mkT('Saudi Arabia',    'KSA', '🇸🇦'),
      mkT('Cape Verde',      'CPV', '🇨🇻'),
    ]},
    { name:'I', teams:[
      mkT('France',          'FRA', '🇫🇷'),
      mkT('Senegal',         'SEN', '🇸🇳'),
      mkT('Norway',          'NOR', '🇳🇴'),
      mkT('Iraq',            'IRQ', '🇮🇶'),
    ]},
    { name:'J', teams:[
      mkT('Argentina',       'ARG', '🇦🇷'),
      mkT('Austria',         'AUT', '🇦🇹'),
      mkT('Algeria',         'ALG', '🇩🇿'),
      mkT('Jordan',          'JOR', '🇯🇴'),
    ]},
    { name:'K', teams:[
      mkT('Portugal',        'POR', '🇵🇹'),
      mkT('Colombia',        'COL', '🇨🇴'),
      mkT('Uzbekistan',      'UZB', '🇺🇿'),
      mkT('DR Congo',        'COD', '🇨🇩'),
    ]},
    { name:'L', teams:[
      mkT('England',         'ENG', '🏴󠁧󠁢󠁥󠁮󠁧󠁿'),
      mkT('Croatia',         'CRO', '🇭🇷'),
      mkT('Panama',          'PAN', '🇵🇦'),
      mkT('Ghana',           'GHA', '🇬🇭'),
    ]},
  ];

  /* ── CANLI MAÇLAR: Turnuva başlamadı → boş ── */
  const MOCK_LIVE_MATCHES = [];

  /* ── MAÇ TAKVİMİ ──
     Kaynak: FIFA resmi sitesi, Fox Sports, Sky Sports, CBS Sports
     Saatler UTC — Gösterim katmanı dile göre yerel saate çevirir.
     Saat bilgisi kesinleşmediğinde yerel ev sahibi şehir saatine göre
     tahmini saat girilmiştir (US Eastern = UTC-4 Yaz).
  ── */
  const MOCK_SCHEDULE = [
    /* ════════════════════
       GRUP A — Mexico · South Korea · South Africa · Czechia
    ════════════════════ */
    { id:1001, date:'2026-06-11', utcTime:'23:00', home:{name:'Mexico',flag:'🇲🇽'},       away:{name:'South Africa',flag:'🇿🇦'}, score:null, status:'NS', stage:'Grup A' },
    { id:1002, date:'2026-06-12', utcTime:'02:00', home:{name:'South Korea',flag:'🇰🇷'},  away:{name:'Czechia',flag:'🇨🇿'},      score:null, status:'NS', stage:'Grup A' },
    { id:1003, date:'2026-06-18', utcTime:'22:00', home:{name:'Mexico',flag:'🇲🇽'},       away:{name:'South Korea',flag:'🇰🇷'},  score:null, status:'NS', stage:'Grup A' },
    { id:1004, date:'2026-06-18', utcTime:'22:00', home:{name:'South Africa',flag:'🇿🇦'}, away:{name:'Czechia',flag:'🇨🇿'},      score:null, status:'NS', stage:'Grup A' },
    { id:1005, date:'2026-06-25', utcTime:'02:00', home:{name:'Mexico',flag:'🇲🇽'},       away:{name:'Czechia',flag:'🇨🇿'},      score:null, status:'NS', stage:'Grup A' },
    { id:1006, date:'2026-06-25', utcTime:'02:00', home:{name:'South Korea',flag:'🇰🇷'},  away:{name:'South Africa',flag:'🇿🇦'}, score:null, status:'NS', stage:'Grup A' },

    /* ════════════════════
       GRUP B — Canada · Switzerland · Qatar · Bosnia & Herz.
    ════════════════════ */
    { id:2001, date:'2026-06-12', utcTime:'23:00', home:{name:'Canada',flag:'🇨🇦'},       away:{name:'Bosnia & Herz.',flag:'🇧🇦'}, score:null, status:'NS', stage:'Grup B' },
    { id:2002, date:'2026-06-13', utcTime:'02:00', home:{name:'Switzerland',flag:'🇨🇭'},   away:{name:'Qatar',flag:'🇶🇦'},          score:null, status:'NS', stage:'Grup B' },
    { id:2003, date:'2026-06-18', utcTime:'22:00', home:{name:'Canada',flag:'🇨🇦'},       away:{name:'Qatar',flag:'🇶🇦'},          score:null, status:'NS', stage:'Grup B' },
    { id:2004, date:'2026-06-19', utcTime:'01:00', home:{name:'Switzerland',flag:'🇨🇭'},   away:{name:'Bosnia & Herz.',flag:'🇧🇦'}, score:null, status:'NS', stage:'Grup B' },
    { id:2005, date:'2026-06-24', utcTime:'22:00', home:{name:'Canada',flag:'🇨🇦'},       away:{name:'Switzerland',flag:'🇨🇭'},    score:null, status:'NS', stage:'Grup B' },
    { id:2006, date:'2026-06-24', utcTime:'22:00', home:{name:'Qatar',flag:'🇶🇦'},        away:{name:'Bosnia & Herz.',flag:'🇧🇦'}, score:null, status:'NS', stage:'Grup B' },

    /* ════════════════════
       GRUP C — Brazil · Morocco · Scotland · Haiti
    ════════════════════ */
    { id:3001, date:'2026-06-13', utcTime:'22:00', home:{name:'Brazil',flag:'🇧🇷'},       away:{name:'Morocco',flag:'🇲🇦'},       score:null, status:'NS', stage:'Grup C' },
    { id:3002, date:'2026-06-14', utcTime:'01:00', home:{name:'Scotland',flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿'},    away:{name:'Haiti',flag:'🇭🇹'},          score:null, status:'NS', stage:'Grup C' },
    { id:3003, date:'2026-06-19', utcTime:'22:00', home:{name:'Morocco',flag:'🇲🇦'},      away:{name:'Scotland',flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿'},    score:null, status:'NS', stage:'Grup C' },
    { id:3004, date:'2026-06-20', utcTime:'01:00', home:{name:'Brazil',flag:'🇧🇷'},       away:{name:'Haiti',flag:'🇭🇹'},          score:null, status:'NS', stage:'Grup C' },
    { id:3005, date:'2026-06-24', utcTime:'02:00', home:{name:'Scotland',flag:'🏴󠁧󠁢󠁳󠁣󠁴󠁿'},    away:{name:'Brazil',flag:'🇧🇷'},         score:null, status:'NS', stage:'Grup C' },
    { id:3006, date:'2026-06-24', utcTime:'02:00', home:{name:'Morocco',flag:'🇲🇦'},      away:{name:'Haiti',flag:'🇭🇹'},          score:null, status:'NS', stage:'Grup C' },

    /* ════════════════════
       GRUP D — USA · Paraguay · Australia · Türkiye
    ════════════════════ */
    { id:4001, date:'2026-06-12', utcTime:'23:00', home:{name:'USA',flag:'🇺🇸'},          away:{name:'Paraguay',flag:'🇵🇾'},      score:null, status:'NS', stage:'Grup D' },
    { id:4002, date:'2026-06-13', utcTime:'02:00', home:{name:'Australia',flag:'🇦🇺'},    away:{name:'Türkiye',flag:'🇹🇷'},       score:null, status:'NS', stage:'Grup D' },
    { id:4003, date:'2026-06-19', utcTime:'22:00', home:{name:'USA',flag:'🇺🇸'},          away:{name:'Australia',flag:'🇦🇺'},     score:null, status:'NS', stage:'Grup D' },
    { id:4004, date:'2026-06-20', utcTime:'01:00', home:{name:'Türkiye',flag:'🇹🇷'},      away:{name:'Paraguay',flag:'🇵🇾'},      score:null, status:'NS', stage:'Grup D' },
    { id:4005, date:'2026-06-25', utcTime:'02:00', home:{name:'USA',flag:'🇺🇸'},          away:{name:'Türkiye',flag:'🇹🇷'},       score:null, status:'NS', stage:'Grup D' },
    { id:4006, date:'2026-06-25', utcTime:'02:00', home:{name:'Australia',flag:'🇦🇺'},    away:{name:'Paraguay',flag:'🇵🇾'},      score:null, status:'NS', stage:'Grup D' },

    /* ════════════════════
       GRUP E — Germany · Ecuador · Ivory Coast · Curaçao
    ════════════════════ */
    { id:5001, date:'2026-06-14', utcTime:'19:00', home:{name:'Germany',flag:'🇩🇪'},      away:{name:'Curaçao',flag:'🇨🇼'},      score:null, status:'NS', stage:'Grup E' },
    { id:5002, date:'2026-06-14', utcTime:'22:00', home:{name:'Ivory Coast',flag:'🇨🇮'},  away:{name:'Ecuador',flag:'🇪🇨'},       score:null, status:'NS', stage:'Grup E' },
    { id:5003, date:'2026-06-20', utcTime:'22:00', home:{name:'Germany',flag:'🇩🇪'},      away:{name:'Ivory Coast',flag:'🇨🇮'},   score:null, status:'NS', stage:'Grup E' },
    { id:5004, date:'2026-06-20', utcTime:'22:00', home:{name:'Ecuador',flag:'🇪🇨'},      away:{name:'Curaçao',flag:'🇨🇼'},      score:null, status:'NS', stage:'Grup E' },
    { id:5005, date:'2026-06-25', utcTime:'22:00', home:{name:'Ecuador',flag:'🇪🇨'},      away:{name:'Germany',flag:'🇩🇪'},       score:null, status:'NS', stage:'Grup E' },
    { id:5006, date:'2026-06-25', utcTime:'22:00', home:{name:'Curaçao',flag:'🇨🇼'},     away:{name:'Ivory Coast',flag:'🇨🇮'},   score:null, status:'NS', stage:'Grup E' },

    /* ════════════════════
       GRUP F — Netherlands · Japan · Tunisia · Sweden
    ════════════════════ */
    { id:6001, date:'2026-06-14', utcTime:'19:00', home:{name:'Netherlands',flag:'🇳🇱'},  away:{name:'Japan',flag:'🇯🇵'},         score:null, status:'NS', stage:'Grup F' },
    { id:6002, date:'2026-06-14', utcTime:'22:00', home:{name:'Tunisia',flag:'🇹🇳'},      away:{name:'Sweden',flag:'🇸🇪'},        score:null, status:'NS', stage:'Grup F' },
    { id:6003, date:'2026-06-20', utcTime:'19:00', home:{name:'Netherlands',flag:'🇳🇱'},  away:{name:'Sweden',flag:'🇸🇪'},        score:null, status:'NS', stage:'Grup F' },
    { id:6004, date:'2026-06-20', utcTime:'19:00', home:{name:'Japan',flag:'🇯🇵'},        away:{name:'Tunisia',flag:'🇹🇳'},       score:null, status:'NS', stage:'Grup F' },
    { id:6005, date:'2026-06-25', utcTime:'22:00', home:{name:'Netherlands',flag:'🇳🇱'},  away:{name:'Tunisia',flag:'🇹🇳'},       score:null, status:'NS', stage:'Grup F' },
    { id:6006, date:'2026-06-25', utcTime:'22:00', home:{name:'Japan',flag:'🇯🇵'},        away:{name:'Sweden',flag:'🇸🇪'},        score:null, status:'NS', stage:'Grup F' },

    /* ════════════════════
       GRUP G — Belgium · Iran · Egypt · New Zealand
    ════════════════════ */
    { id:7001, date:'2026-06-15', utcTime:'19:00', home:{name:'Belgium',flag:'🇧🇪'},      away:{name:'Iran',flag:'🇮🇷'},          score:null, status:'NS', stage:'Grup G' },
    { id:7002, date:'2026-06-15', utcTime:'22:00', home:{name:'Egypt',flag:'🇪🇬'},        away:{name:'New Zealand',flag:'🇳🇿'},   score:null, status:'NS', stage:'Grup G' },
    { id:7003, date:'2026-06-21', utcTime:'19:00', home:{name:'Belgium',flag:'🇧🇪'},      away:{name:'Egypt',flag:'🇪🇬'},         score:null, status:'NS', stage:'Grup G' },
    { id:7004, date:'2026-06-21', utcTime:'19:00', home:{name:'Iran',flag:'🇮🇷'},         away:{name:'New Zealand',flag:'🇳🇿'},   score:null, status:'NS', stage:'Grup G' },
    { id:7005, date:'2026-06-26', utcTime:'02:00', home:{name:'Belgium',flag:'🇧🇪'},      away:{name:'New Zealand',flag:'🇳🇿'},   score:null, status:'NS', stage:'Grup G' },
    { id:7006, date:'2026-06-26', utcTime:'02:00', home:{name:'Iran',flag:'🇮🇷'},         away:{name:'Egypt',flag:'🇪🇬'},         score:null, status:'NS', stage:'Grup G' },

    /* ════════════════════
       GRUP H — Spain · Uruguay · Saudi Arabia · Cape Verde
    ════════════════════ */
    { id:8001, date:'2026-06-15', utcTime:'19:00', home:{name:'Spain',flag:'🇪🇸'},        away:{name:'Cape Verde',flag:'🇨🇻'},    score:null, status:'NS', stage:'Grup H' },
    { id:8002, date:'2026-06-15', utcTime:'22:00', home:{name:'Uruguay',flag:'🇺🇾'},      away:{name:'Saudi Arabia',flag:'🇸🇦'},  score:null, status:'NS', stage:'Grup H' },
    { id:8003, date:'2026-06-21', utcTime:'22:00', home:{name:'Spain',flag:'🇪🇸'},        away:{name:'Uruguay',flag:'🇺🇾'},       score:null, status:'NS', stage:'Grup H' },
    { id:8004, date:'2026-06-22', utcTime:'01:00', home:{name:'Saudi Arabia',flag:'🇸🇦'}, away:{name:'Cape Verde',flag:'🇨🇻'},    score:null, status:'NS', stage:'Grup H' },
    { id:8005, date:'2026-06-26', utcTime:'22:00', home:{name:'Spain',flag:'🇪🇸'},        away:{name:'Saudi Arabia',flag:'🇸🇦'},  score:null, status:'NS', stage:'Grup H' },
    { id:8006, date:'2026-06-26', utcTime:'22:00', home:{name:'Uruguay',flag:'🇺🇾'},      away:{name:'Cape Verde',flag:'🇨🇻'},    score:null, status:'NS', stage:'Grup H' },

    /* ════════════════════
       GRUP I — France · Senegal · Norway · Iraq
    ════════════════════ */
    { id:9001, date:'2026-06-16', utcTime:'22:00', home:{name:'France',flag:'🇫🇷'},       away:{name:'Senegal',flag:'🇸🇳'},       score:null, status:'NS', stage:'Grup I' },
    { id:9002, date:'2026-06-17', utcTime:'01:00', home:{name:'Norway',flag:'🇳🇴'},       away:{name:'Iraq',flag:'🇮🇶'},          score:null, status:'NS', stage:'Grup I' },
    { id:9003, date:'2026-06-22', utcTime:'19:00', home:{name:'France',flag:'🇫🇷'},       away:{name:'Iraq',flag:'🇮🇶'},          score:null, status:'NS', stage:'Grup I' },
    { id:9004, date:'2026-06-22', utcTime:'19:00', home:{name:'Senegal',flag:'🇸🇳'},      away:{name:'Norway',flag:'🇳🇴'},        score:null, status:'NS', stage:'Grup I' },
    { id:9005, date:'2026-06-26', utcTime:'22:00', home:{name:'France',flag:'🇫🇷'},       away:{name:'Norway',flag:'🇳🇴'},        score:null, status:'NS', stage:'Grup I' },
    { id:9006, date:'2026-06-26', utcTime:'22:00', home:{name:'Senegal',flag:'🇸🇳'},      away:{name:'Iraq',flag:'🇮🇶'},          score:null, status:'NS', stage:'Grup I' },

    /* ════════════════════
       GRUP J — Argentina · Austria · Algeria · Jordan
    ════════════════════ */
    { id:10001, date:'2026-06-17', utcTime:'01:00', home:{name:'Argentina',flag:'🇦🇷'},   away:{name:'Algeria',flag:'🇩🇿'},       score:null, status:'NS', stage:'Grup J' },
    { id:10002, date:'2026-06-17', utcTime:'22:00', home:{name:'Austria',flag:'🇦🇹'},     away:{name:'Jordan',flag:'🇯🇴'},        score:null, status:'NS', stage:'Grup J' },
    { id:10003, date:'2026-06-22', utcTime:'22:00', home:{name:'Argentina',flag:'🇦🇷'},   away:{name:'Austria',flag:'🇦🇹'},       score:null, status:'NS', stage:'Grup J' },
    { id:10004, date:'2026-06-23', utcTime:'01:00', home:{name:'Algeria',flag:'🇩🇿'},     away:{name:'Jordan',flag:'🇯🇴'},        score:null, status:'NS', stage:'Grup J' },
    { id:10005, date:'2026-06-27', utcTime:'02:00', home:{name:'Argentina',flag:'🇦🇷'},   away:{name:'Jordan',flag:'🇯🇴'},        score:null, status:'NS', stage:'Grup J' },
    { id:10006, date:'2026-06-27', utcTime:'02:00', home:{name:'Austria',flag:'🇦🇹'},     away:{name:'Algeria',flag:'🇩🇿'},       score:null, status:'NS', stage:'Grup J' },

    /* ════════════════════
       GRUP K — Portugal · Colombia · Uzbekistan · DR Congo
    ════════════════════ */
    { id:11001, date:'2026-06-17', utcTime:'22:00', home:{name:'Portugal',flag:'🇵🇹'},    away:{name:'Uzbekistan',flag:'🇺🇿'},    score:null, status:'NS', stage:'Grup K' },
    { id:11002, date:'2026-06-18', utcTime:'01:00', home:{name:'Colombia',flag:'🇨🇴'},    away:{name:'DR Congo',flag:'🇨🇩'},      score:null, status:'NS', stage:'Grup K' },
    { id:11003, date:'2026-06-23', utcTime:'19:00', home:{name:'Portugal',flag:'🇵🇹'},    away:{name:'Colombia',flag:'🇨🇴'},      score:null, status:'NS', stage:'Grup K' },
    { id:11004, date:'2026-06-23', utcTime:'19:00', home:{name:'Uzbekistan',flag:'🇺🇿'},  away:{name:'DR Congo',flag:'🇨🇩'},      score:null, status:'NS', stage:'Grup K' },
    { id:11005, date:'2026-06-27', utcTime:'22:00', home:{name:'Portugal',flag:'🇵🇹'},    away:{name:'DR Congo',flag:'🇨🇩'},      score:null, status:'NS', stage:'Grup K' },
    { id:11006, date:'2026-06-27', utcTime:'22:00', home:{name:'Colombia',flag:'🇨🇴'},    away:{name:'Uzbekistan',flag:'🇺🇿'},    score:null, status:'NS', stage:'Grup K' },

    /* ════════════════════
       GRUP L — England · Croatia · Panama · Ghana
    ════════════════════ */
    { id:12001, date:'2026-06-17', utcTime:'22:00', home:{name:'England',flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿'},   away:{name:'Croatia',flag:'🇭🇷'},        score:null, status:'NS', stage:'Grup L' },
    { id:12002, date:'2026-06-18', utcTime:'01:00', home:{name:'Ghana',flag:'🇬🇭'},       away:{name:'Panama',flag:'🇵🇦'},        score:null, status:'NS', stage:'Grup L' },
    { id:12003, date:'2026-06-23', utcTime:'22:00', home:{name:'England',flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿'},   away:{name:'Ghana',flag:'🇬🇭'},          score:null, status:'NS', stage:'Grup L' },
    { id:12004, date:'2026-06-24', utcTime:'01:00', home:{name:'Croatia',flag:'🇭🇷'},     away:{name:'Panama',flag:'🇵🇦'},        score:null, status:'NS', stage:'Grup L' },
    { id:12005, date:'2026-06-27', utcTime:'22:00', home:{name:'England',flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿'},   away:{name:'Panama',flag:'🇵🇦'},        score:null, status:'NS', stage:'Grup L' },
    { id:12006, date:'2026-06-27', utcTime:'22:00', home:{name:'Croatia',flag:'🇭🇷'},     away:{name:'Ghana',flag:'🇬🇭'},         score:null, status:'NS', stage:'Grup L' },
  ];

  /* ── İSTATİSTİKLER: Turnuva öncesi → boş ── */
  const MOCK_SCORERS = [];
  const MOCK_ASSISTS = [];
  const MOCK_CARDS   = [];

  /* ── Transforms ── */
  function transformStandings(raw) {
    return raw.map(group => ({
      name: group[0]?.group?.replace('Group ','') || '?',
      teams: group.map(t => ({
        name:    t.team.name,
        short:   t.team.name.substring(0,3).toUpperCase(),
        flag:    '🏳',
        pos:     t.rank,
        played:  t.all.played,
        won:     t.all.win,
        drawn:   t.all.draw,
        lost:    t.all.lose,
        gf:      t.all.goals.for,
        ga:      t.all.goals.against,
        gd:      t.goalsDiff,
        pts:     t.points,
      }))
    }));
  }

  function transformFixtures(raw) {
    return raw.map(f => ({
      id:      f.fixture.id,
      date:    f.fixture.date.split('T')[0],
      utcTime: f.fixture.date.split('T')[1]?.substring(0,5) || '00:00',
      home:    { name: f.teams.home.name, flag: '🏳' },
      away:    { name: f.teams.away.name, flag: '🏳' },
      score:   (f.goals.home !== null) ? { home: f.goals.home, away: f.goals.away } : null,
      status:  f.fixture.status.short,
      minute:  f.fixture.status.elapsed || null,
      stage:   f.league.round || '',
    }));
  }

  function transformLive(raw) {
    return raw.map(f => ({
      id:     f.fixture.id,
      home:   { name: f.teams.home.name, short: f.teams.home.name.substring(0,3).toUpperCase(), flag: '🏳', score: f.goals.home || 0 },
      away:   { name: f.teams.away.name, short: f.teams.away.name.substring(0,3).toUpperCase(), flag: '🏳', score: f.goals.away || 0 },
      status: f.fixture.status.short === 'HT' ? 'HT' : 'LIVE',
      minute: f.fixture.status.elapsed || 0,
      stage:  f.league.round || '',
      events: [],
    }));
  }

  function transformEvents(raw, matchData) {
    return raw.map(e => ({
      minute: e.time.elapsed,
      type:   e.type === 'Goal' ? 'goal' : e.type === 'Card' ? (e.detail.includes('Yellow') ? 'yellow' : 'red') : 'substitution',
      player: e.player.name,
      assist: e.assist?.name || null,
      team:   (e.team.name === matchData.home.name) ? 'home' : 'away',
    }));
  }

  function transformScorers(raw) {
    return raw.map((p,i) => ({
      rank:    i+1, player: p.player.name, flag: '🏳',
      team:    p.statistics[0]?.team?.name || '',
      goals:   p.statistics[0]?.goals?.total || 0,
      assists: p.statistics[0]?.goals?.assists || 0,
    }));
  }

  function transformAssists(raw) {
    return raw.map((p,i) => ({
      rank:    i+1, player: p.player.name, flag: '🏳',
      team:    p.statistics[0]?.team?.name || '',
      assists: p.statistics[0]?.goals?.assists || 0,
      goals:   p.statistics[0]?.goals?.total || 0,
    }));
  }

  /* ── Public API ── */
  return {
    setKey, getKey, hasKey,

    async fetchGroups() {
      if (!hasKey()) return { data: MOCK_GROUPS, source: 'mock' };
      try {
        const raw = await getStandings();
        const standings = raw[0]?.league?.standings || [];
        if (!standings.length) return { data: MOCK_GROUPS, source: 'mock' };
        return { data: transformStandings(standings), source: 'api' };
      } catch(e) {
        console.warn('API groups:', e.message);
        return { data: MOCK_GROUPS, source: 'mock' };
      }
    },

    async fetchLive() {
      if (!hasKey()) return { data: MOCK_LIVE_MATCHES, source: 'mock' };
      try {
        const raw  = await getLiveFixtures();
        if (!raw?.length) return { data: [], source: 'api' };
        const live = transformLive(raw);
        for (const m of live) {
          try { m.events = transformEvents(await getFixtureEvents(m.id), m); } catch {}
        }
        return { data: live, source: 'api' };
      } catch(e) {
        console.warn('API live:', e.message);
        return { data: [], source: 'api_error' };
      }
    },

    async fetchSchedule(filter) {
      if (!hasKey()) {
        let data = [...MOCK_SCHEDULE];
        const todayStr = new Date().toISOString().split('T')[0];
        if (filter === 'today')    data = data.filter(m => m.date === todayStr);
        if (filter === 'upcoming') data = data.filter(m => m.status === 'NS' && m.date >= todayStr);
        if (filter === 'finished') data = data.filter(m => m.status === 'FT');
        return { data, source: 'mock' };
      }
      try {
        const today = new Date();
        const from  = new Date(today); from.setDate(from.getDate()-5);
        const to    = new Date(today); to.setDate(to.getDate()+14);
        const fmt   = d => d.toISOString().split('T')[0];
        let data    = transformFixtures(await getFixtures(fmt(from), fmt(to)));
        const todayStr = fmt(today);
        if (filter === 'today')    data = data.filter(m => m.date === todayStr);
        if (filter === 'upcoming') data = data.filter(m => m.status === 'NS');
        if (filter === 'finished') data = data.filter(m => m.status === 'FT');
        return { data, source: 'api' };
      } catch(e) {
        console.warn('API schedule:', e.message);
        return { data: MOCK_SCHEDULE, source: 'mock' };
      }
    },

    async fetchScorers() {
      if (!hasKey()) return { data: MOCK_SCORERS, source: 'mock' };
      try { return { data: transformScorers(await getTopScorers()), source: 'api' }; }
      catch { return { data: [], source: 'api_error' }; }
    },

    async fetchAssists() {
      if (!hasKey()) return { data: MOCK_ASSISTS, source: 'mock' };
      try { return { data: transformAssists(await getTopAssists()), source: 'api' }; }
      catch { return { data: [], source: 'api_error' }; }
    },

    async fetchCards() {
      if (!hasKey()) return { data: MOCK_CARDS, source: 'mock' };
      try { return { data: transformScorers(await getTopCards()), source: 'api' }; }
      catch { return { data: [], source: 'api_error' }; }
    },
  };
})();
