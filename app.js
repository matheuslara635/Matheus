{
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const p2 = n => String(n).padStart(2, '0');
const key = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const parse = k => { const [y, m, d] = k.split('-'); return new Date(+y, m - 1, +d); };
const shift = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
const monday = k => shift(k, -((parse(k).getDay() + 6) % 7));

/* ---------- Dados fixos ---------- */
const PATHS = {
  forca: '<path d="M8 12h8M5 7h3v10H5zM16 7h3v10h-3zM2.5 10v4M21.5 10v4"/>',
  inteligencia: '<path d="M12 5a3 3 0 0 0-5.8-.9A3.5 3.5 0 0 0 4 10a3.6 3.6 0 0 0 1 6 3.5 3.5 0 0 0 7 1.5zM12 5a3 3 0 0 1 5.8-.9A3.5 3.5 0 0 1 20 10a3.6 3.6 0 0 1-1 6 3.5 3.5 0 0 1-7 1.5zM8.5 9.5c1 0 2 .6 2 2M15.5 9.5c-1 0-2 .6-2 2"/>',
  velocidade: '<path d="M13 2 4.500 13.500H11L10 22l9-12h-6.500z"/>',
  menos: '<path d="M6 12h12"/>',
  sorte: '<path d="M12 11C9 9 6 7.500 7.500 5S12 5 12 7c0-2 3-4.500 4.500-2S15 9 12 11zM12 11c-3 2-6 3.500-4.500 6S12 17 12 15c0 2 3 4.500 4.500 2S15 13 12 11zM12 15c0 3 .500 5 2.500 7"/>',
  esq: '<path d="M15 5l-7 7 7 7"/>',
  dir: '<path d="M9 5l7 7-7 7"/>',
  volta: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3.500V8h-4.500"/>',
  olho: '<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  status: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.500-7.500 8-7.500s8 2.500 8 7.500"/>',
  missoes: '<path d="M9 6h12M9 12h12M9 18h12M3 6l1.300 1.300L6.500 5M3 12l1.300 1.300L6.500 11M3 18l1.300 1.300L6.500 17"/>',
  chefes: '<path d="M4 3l3 5h10l3-5v9c0 5-4 9-8 9s-8-4-8-9zM8 12.500l2.500 1.500M16 12.500 13.500 14M10 17.500h4"/>',
  perfil: '<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 1.500 5.500 4.500 6M17 5h4c0 4-1.500 5.500-4.500 6M12 14v4M8 21h8"/>',
  ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  edit: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  gold: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 5-4 5-4-5z"/>',
  hex: '<path d="M12 1.500l9 5.200v10.600l-9 5.200-9-5.200V6.700z"/><path d="M12 7l1.500 3.300 3.500.400-2.600 2.400.700 3.500L12 14.900 8.900 16.600l.700-3.500L7 10.700l3.500-.400z"/>'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
/* Atributos iniciais; a pessoa pode criar, renomear e excluir. */
const ATTR0 = { forca: 'Força', inteligencia: 'Inteligência', velocidade: 'Velocidade', sorte: 'Sorte' };
const attrs0 = xp => Object.entries(ATTR0).map(([id, t]) => ({ id, t, xp: xp(id) }));
const attrIco = a => ico(Object.hasOwn(ATTR0, a) ? a : 'hex');
const RANKS = [['E', 1, '#4d8dff', 'Iniciante'], ['D', 5, '#35c3ea', 'Aprendiz'], ['C', 10, '#3fd6b0', 'Veterano'], ['B', 20, '#a58bff', 'Elite'], ['A', 35, '#ff7ab0', 'Mestre'], ['S', 50, '#ffcf5c', 'Lendário']];
const VIEWS = { status: 'Status', missoes: 'Missões', chefes: 'Chefes', gold: 'Gold', perfil: 'Perfil' };
const DAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'], DAYN = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const cents = s => {
  s = String(s).replace(/R\$|\s/g, '').replace(/^\((.+)\)$/, '-$1');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^-?\d+(\.\d{0,2})?$/.test(s) ? Math.round(s * 100) : NaN;
};
const num = (n, d = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
/* Quantos ganhos ficam detalhados; o total de cada dia fica em log para sempre. */
const HIST = 600;
const STEP_XP = 20, BONUS = 50;

const GRADES = [[1, 'Novato'], [3, 'Praticante'], [5, 'Especialista'], [10, 'Mestre'], [20, 'Lenda']];
const grade = n => GRADES.findLast(g => n >= g[0])[1];
const skills0 = () => [['jj', 'Jiu-jitsu', 'forca'], ['en', 'Inglês', 'inteligencia'], ['es', 'Espanhol', 'inteligencia']].map(([id, t, a]) => ({ id, t, a, xp: 0 }));

const seed = () => ({
  v: 5, at: 0, since: key(), name: 'Matheus', cls: 'Empresário', xp: 0, coins: 0, done: 0, bosses: 0, best: 0,
  attrs: attrs0(() => 0),
  quests: [
    ['q1', 'Treinar musculação', 'forca', 50], ['q2', 'Estudar por 30 minutos', 'inteligencia', 40], ['q3', 'Ler 10 páginas', 'inteligencia', 30],
    ['q4', 'Concluir uma meta empresarial', '', 100], ['q5', 'Tempo de qualidade com a família', '', 50], ['q6', 'Meditar ou orar', '', 30]
  ].map(([id, t, a, xp]) => ({ id, t, a, xp, type: 'daily', days: [0, 1, 2, 3, 4, 5, 6], sk: '', last: '', awards: [] }))
    .concat({ id: 'q7', t: 'Planejar a próxima semana', a: '', xp: 80, type: 'weekly', days: [], sk: '', last: '', awards: [] }),
  goals: [{ id: 'b1', t: 'Tirar do papel um projeto parado', a: '', xp: 300, won: '', steps: [['Escolher qual projeto', 0], ['Definir o resultado e o prazo', 0], ['Fazer a primeira entrega', 0], ['Concluir e apresentar', 0]].map(([t, d]) => ({ t, d: !!d })) }],
  rewards: [{ id: 'r1', t: 'Um episódio da série favorita', c: 40 }, { id: 'r2', t: 'Refeição livre', c: 120 }, { id: 'r3', t: 'Comprar algo que eu quero', c: 600 }],
  skills: skills0(), hist: [], bought: [], log: {}, ach: {}, accounts: [], hide: false
});

/* Aceita só o formato esperado: usado no que vem do aparelho, da nuvem e de backups. */
const norm = r => {
  if (!r || typeof r !== 'object' || !Array.isArray(r.quests)) return null;
  const n = (x, lo = 0, hi = 1e9) => Math.min(hi, Math.max(lo, Math.round(Number(x)) || 0));
  const s = (x, l = 120) => String(x ?? '').slice(0, l), dt = x => /^\d{4}-\d\d-\d\d$/.test(x) ? x : '';
  const at = a => o.attrs.some(x => x.id === a) ? a : '', arr = x => Array.isArray(x) ? x.filter(o => o && typeof o === 'object') : [];
  const id = x => /^[\w-]{1,40}$/.test(x) ? x : uid();
  const o = { v: 5, at: n(r.at, 0, 1e15), since: dt(r.since) || key(), name: s(r.name, 30) || 'Jogador', cls: s(r.cls, 30), xp: n(r.xp), coins: n(r.coins, -1e9), done: n(r.done), bosses: n(r.bosses), best: n(r.best), attrs: [], log: {}, ach: {} };
  const ver = Number(r.v) || 1, plain = t => t.trim().normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase();
  /* Antes da versão 4 os atributos eram fixos e só o XP era guardado, em r.attr. */
  o.attrs = Array.isArray(r.attrs) ? arr(r.attrs).map(a => ({ id: id(a.id), t: s(a.t, 30), xp: n(a.xp) })) : attrs0(a => n(r.attr?.[a]));
  /* Versão 5: entra a sorte. */
  if (ver < 5 && !o.attrs.some(a => a.id === 'sorte' || plain(a.t) === 'sorte')) o.attrs.push({ id: 'sorte', t: ATTR0.sorte, xp: 0 });
  o.skills = arr(r.skills).map(h => ({ id: id(h.id), t: s(h.t, 60), a: at(h.a), xp: n(h.xp) }));
  /* Versão 1: saem as sete habilidades iniciais e entra o jiu-jitsu. Versão 2: entram inglês e espanhol. As criadas pela pessoa ficam. */
  if (ver < 2) o.skills = o.skills.filter(h => !/^h[1-7]$/.test(h.id));
  for (const h of skills0()) if (ver < (h.id === 'jj' ? 2 : 3) && !o.skills.some(x => x.id === h.id || plain(x.t) === plain(h.t))) o.skills.push(h);
  const sk = x => o.skills.some(h => h.id === x) ? x : '';
  /* Cada vez que a missão é feita entra um item em awards; antes havia só um, em award. */
  const done = q => {
    const l = arr(q.awards || [q.award]).slice(0, 20).map(w => ({ xp: n(w.xp), c: n(w.c), a: at(w.a), sk: sk(w.sk) }));
    return l.length && dt(q.last) ? { last: q.last, awards: l } : { last: '', awards: [] };
  };
  o.quests = arr(r.quests).map(q => ({ id: id(q.id), t: s(q.t), a: at(q.a), xp: n(q.xp, 5, 500), type: ['daily', 'weekly', 'monthly', 'once'].includes(q.type) ? q.type : 'daily', days: Array.isArray(q.days) ? q.days.filter(d => Number.isInteger(d) && d >= 0 && d < 7) : [], sk: sk(q.sk), p: n(q.p, 0, 99), rep: n(q.rep, 1, 20), date: dt(q.date), ...done(q) }));
  o.goals = arr(r.goals).map(b => ({ id: id(b.id), t: s(b.t), a: at(b.a), xp: n(b.xp, 50, 2000), won: dt(b.won), award: b.award ? { xp: n(b.award.xp), a: at(b.award.a) } : null, steps: arr(b.steps).map(x => ({ t: s(x.t), d: !!x.d })) }));
  /* A loja saiu do app; moedas, recompensas e resgates continuam guardados. */
  o.rewards = arr(r.rewards).map(x => ({ id: id(x.id), t: s(x.t), c: n(x.c, 1, 1e6) }));
  o.bought = arr(r.bought).slice(0, 30).map(x => ({ t: s(x.t), c: n(x.c), d: dt(x.d) || key() }));
  /* Contas digitadas na versão anterior do Gold: não aparecem mais, mas não são apagadas. */
  o.accounts = arr(r.accounts).map(x => ({ id: id(x.id), t: s(x.t), v: n(x.v, -1e13, 1e13), d: dt(x.d) || key() }));
  o.hide = !!r.hide;
  o.hist = arr(r.hist).filter(x => dt(x.d)).slice(0, HIST).map(x => ({ r: s(x.r, 60), t: s(x.t), xp: n(x.xp), d: x.d, h: /^\d\d:\d\d$/.test(x.h) ? x.h : '' }));
  for (const k in r.log || {}) if (dt(k)) { const l = r.log[k] || {}; o.log[k] = { n: n(l.n), g: n(l.g), xp: n(l.xp), b: l.b ? 1 : 0 }; }
  for (const k in r.ach || {}) if (dt(r.ach[k])) o.ach[s(k, 20)] = r.ach[k];
  return o;
};

/* ---------- Estado e gravação ---------- */
const LS = 'evolucao-v1';
let S, view = 'status', shown = '', undo = null, editing = null, ref = null, cloud = false, busy = false, dirty = false, saveErr = false;
try { S = norm(JSON.parse(localStorage.getItem(LS))); } catch { }
S ||= seed();

const keep = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch { saveErr = true; } };
const push = async () => {
  if (!ref || !cloud || busy) { dirty = true; return; }
  busy = true; dirty = false;
  try { await ref.set(JSON.parse(JSON.stringify(S))); } catch { dirty = true; }
  busy = false;
  if (dirty) setTimeout(push, 4000);
};
const connect = async () => {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = await user?.id();
    if (!db || !id) return;
    ref = db.doc('data/users/' + id + '/state');
    ref.onSnapshot(s => {
      if (s.exists) {
        const r = norm(JSON.parse(JSON.stringify(s.data())));
        if (r && r.at > S.at) { S = r; undo = null; keep(); render(); }
      }
      if (s.metadata?.fromCache) return;
      const first = !cloud; cloud = true;
      if (first && S.at && (!s.exists || S.at > (s.data().at || 0))) push();
      if (first && view === 'perfil') render();
    }, () => { cloud = false; });
  } catch { }
};

/* ---------- Gold: total lido de uma planilha (ver README) ---------- */
const GK = 'evolucao-gold', CFG = window.GOLD;
let G = null, gmsg = '', mcp = null, gbusy = false;
try { const g = JSON.parse(localStorage.getItem(GK)); if (Number.isFinite(g?.v) && (!CFG || g.l === CFG.label)) G = { v: g.v, d: String(g.d || ''), l: g.l }; } catch { }
const ask = () => ['Google Sheets', 'get_values', { spreadsheetId: CFG.id, range: CFG.range }];
const goldRead = res => {
  let p = res?.payload;
  if (typeof p === 'string') try { p = JSON.parse(p); } catch { }
  const rows = Array.isArray(p?.values) ? p.values : [], low = s => String(s ?? '').trim().toLowerCase();
  gbusy = false;
  for (const row of rows) {
    const i = row.findIndex(c => low(c) === low(CFG.label)), v = i < 0 ? NaN : cents(row[i + 1] ?? '');
    if (!Number.isFinite(v)) continue;
    const at = new Date(res.cache?.storedAt || Date.now());
    G = { v, d: `${p2(at.getDate())}/${p2(at.getMonth() + 1)} às ${p2(at.getHours())}:${p2(at.getMinutes())}`, l: CFG.label }; gmsg = '';
    try { localStorage.setItem(GK, JSON.stringify(G)); } catch { }
    return goldDraw();
  }
  gmsg = `Não encontrei "${CFG.label}" na planilha.`; goldDraw();
};
const goldFail = e => {
  gbusy = false;
  gmsg = ({ consent_required: 'Autorize o Google Sheets para ler a planilha.', needs_reauth: 'Reconecte o Google Sheets nas configurações do Claude.', server_not_connected: 'Conecte o Google Sheets nas configurações do Claude.' })[e?.code] || 'Não consegui ler a planilha agora.';
  goldDraw();
};
const goldDraw = () => { if (view === 'status' || view === 'gold') render(); };
const goldStart = async () => {
  if (!CFG || !window.claude?.use) return;
  gbusy = true; goldDraw();
  mcp = await claude.use('mcp').catch(() => null);
  if (!mcp) return goldFail();
  mcp.watchTool(...ask(), ev => ev.type === 'data' ? goldRead(ev.result) : goldFail(ev.error), { refetchInterval: 600000 });
};
/* Uma linha no Status; o cartão completo fica na aba Gold. */
const goldLine = () => {
  if (!CFG && !G) return '';
  const show = G && !S.hide;
  return `<button class="gline" ${act('go', 'gold')}>${ico('gold')}<span>Gold</span><b class="num">${!G ? (gbusy ? 'Lendo planilha' : 'Sem valor') : show ? num(G.v / 100) : '••••••'}</b>${show && CFG?.goal ? `<span class="num">${num(G.v / CFG.goal)}%</span>` : ''}${ico('dir')}</button>`;
};
const goldCard = () => {
  if (!CFG && !G) return '';
  const goal = CFG?.goal, pc = goal && G ? G.v / goal : 0, show = G && !S.hide;
  const val = !G ? (gbusy ? 'Lendo planilha' : 'Sem valor') : S.hide ? '••••••' : num(G.v / 100);
  return `<div class="gold"><div class="row">${ico('gold')}<div><small>Gold</small><p><b class="num">${val}</b>${goal ? ` <span class="num">/ ${num(goal, 0)}</span>` : ''}</p></div>${mcp ? `<button class="ic" ${act('gold')} aria-label="Atualizar Gold">${ico('volta')}</button>` : ''}<button class="ic" ${act('hide')} aria-pressed="${S.hide}" aria-label="Ocultar valor">${ico('olho')}</button></div>${goal ? `<div class="bar"><i style="width:${show ? Math.min(100, Math.max(0, pc)) : 0}%"></i></div>` : ''}<div class="row"><small>${goal && show ? `<b>${num(pc)}%</b> da meta` : ''}</small><small>${esc(gmsg || (gbusy ? 'Atualizando' : G?.d ? `Lido em ${G.d}` : ''))}</small></div></div>`;
};

/* ---------- Regras ---------- */
const level = (xp, base, inc) => { let n = 1, need = base; while (xp >= need) { xp -= need; n++; need += inc; } return { n, cur: xp, need, pc: xp / need * 100 }; };
const lvl = () => level(S.xp, 500, 100), attr = id => S.attrs.find(a => a.id === id), attrOpts = () => [['', 'Nenhum'], ...S.attrs.map(a => [a.id, esc(a.t)])], slvl = h => level(h.xp, 100, 50), skill = id => S.skills.find(h => h.id === id);
const rank = n => RANKS.findLast(r => n >= r[1]);
const coinsOf = xp => Math.round(xp / 5);
const due = (q, k) => q.type === 'daily' && k >= (q.date || '') && q.days.includes(parse(k).getDay());
/* A data é o dia da missão única, o primeiro dia das que se repetem e o início da diária. */
const inMonth = (ym, date) => { const [y, m] = ym.split('-'); return `${ym}-${p2(Math.min(+date.slice(8), new Date(+y, +m, 0).getDate()))}`; };
const falls = (q, d) => q.type === 'daily' ? due(q, d) : !!q.date && d >= q.date && (q.type === 'once' ? d === q.date : q.type === 'weekly' ? parse(d).getDay() === parse(q.date).getDay() : d === inMonth(d.slice(0, 7), q.date));
const target = q => {
  if (!q.date || q.type === 'daily') return '';
  const k = key(), d = q.type === 'weekly' ? shift(monday(k), (parse(q.date).getDay() + 6) % 7) : q.type === 'monthly' ? inMonth(k.slice(0, 7), q.date) : q.date;
  return d < q.date ? q.date : d;
};
const dayName = d => { const k = key(); return d === k ? 'hoje' : d === shift(k, 1) ? 'amanhã' : parse(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', ...(d.slice(0, 4) === k.slice(0, 4) ? {} : { year: 'numeric' }) }); };
const dateTag = q => {
  if (q.type === 'daily') return q.date > key() ? `<small>Começa ${dayName(q.date)}</small>` : '';
  const d = target(q); if (!d) return '';
  return d < key() && !isDone(q) ? `<small class="late">Atrasada, era ${dayName(d)}</small>` : `<small>Data: ${dayName(d)}</small>`;
};
const SAME = { daily: d => d === key(), weekly: d => monday(d) === monday(key()), monthly: d => d.slice(0, 7) === key().slice(0, 7), once: () => true };
const count = q => q.last && SAME[q.type](q.last) ? q.awards.length : 0;
const times = q => q.type === 'daily' ? q.rep || 1 : 1;
const isDone = q => count(q) >= times(q);
/* Prioridade 1 vem primeiro; sem número (0) vai para o fim; no empate vale a data e depois a ordem de criação. */
const byPrio = a => [...a].sort((x, y) => (x.p || 100) - (y.p || 100) || (target(x) || '9').localeCompare(target(y) || '9'));
const prio = q => q.p ? `<span class="pr num" aria-label="Prioridade ${q.p}">${q.p}</span>` : '';
const today = () => byPrio(S.quests.filter(q => due(q, key())));
const day = k => S.log[k] ||= { n: 0, g: 0, xp: 0, b: 0 };
const hit = l => l && l.g > 0 && l.n * 2 >= l.g;
const streak = () => {
  let k = key(), n = hit(S.log[k]) ? 1 : 0;
  for (k = shift(k, -1); k >= S.since; k = shift(k, -1)) {
    if (hit(S.log[k])) n++;
    else if (S.log[k]?.g || S.quests.some(q => due(q, k))) break;
  }
  return n;
};
/* what = [id, nome]: entra no histórico ao ganhar e sai dele ao desmarcar. */
const gain = (xp, c, a, k, what, sign = 1) => {
  const now = new Date();
  if (sign > 0) { S.hist.unshift({ r: what[0], t: what[1], xp, d: k, h: `${p2(now.getHours())}:${p2(now.getMinutes())}` }); S.hist.length = Math.min(HIST, S.hist.length); }
  else { const i = S.hist.findIndex(x => x.r === what[0]); if (i >= 0) k = S.hist.splice(i, 1)[0].d; }
  S.xp = Math.max(0, S.xp + sign * xp); S.coins += sign * c; const t = attr(a); if (t) t.xp = Math.max(0, t.xp + sign * xp);
  const l = day(k); l.xp = Math.max(0, l.xp + sign * xp);
};
const ACH = [
  ['first', 'Despertar', 'Concluir a primeira missão', () => S.done >= 1],
  ['full', 'Dia perfeito', 'Concluir todas as missões diárias', () => Object.values(S.log).some(l => l.b)],
  ['s3', 'Ritmo', 'Sequência de 3 dias', () => S.best >= 3],
  ['s7', 'Semana de ferro', 'Sequência de 7 dias', () => S.best >= 7],
  ['s30', 'Inabalável', 'Sequência de 30 dias', () => S.best >= 30],
  ['b1', 'Caçador de chefes', 'Derrotar o primeiro chefe', () => S.bosses >= 1],
  ['b5', 'Terror das masmorras', 'Derrotar 5 chefes', () => S.bosses >= 5],
  ['h5', 'Especialista', 'Levar uma habilidade ao nível 5', () => S.skills.some(h => slvl(h).n >= 5)],
  ['m100', 'Centurião', 'Concluir 100 missões', () => S.done >= 100],
  ['bal', 'Equilíbrio', 'Todos os atributos no nível 3', () => S.attrs.length > 1 && S.attrs.every(a => slvl(a).n >= 3)],
  ['l10', 'Rank C', 'Chegar ao nível 10', () => lvl().n >= 10],
  ['l50', 'Lenda viva', 'Chegar ao nível 50', () => lvl().n >= 50]
];

/* Toda mudança passa por aqui: guarda o ponto de desfazer, grava e avisa. */
const change = (msg, fn) => {
  const prev = JSON.stringify(S), l0 = lvl().n;
  const said = fn(); if (typeof said === 'string') msg = said;
  const l = S.log[key()];
  if (l) { const t = today(); l.g = t.length; l.n = t.filter(isDone).length; }
  S.best = Math.max(S.best, streak());
  const got = ACH.filter(a => !S.ach[a[0]] && a[3]());
  got.forEach(a => S.ach[a[0]] = key());
  S.at = Math.max(Date.now(), S.at + 1);
  undo = prev; keep(); push(); render();
  toast(got.length ? `Conquista: ${got.map(a => a[1]).join(', ')}` : msg, true);
  const l1 = lvl().n;
  if (l1 > l0) levelUp(l0, l1);
};
let tm, shownDays = 30;
const toast = (msg, u) => { $('tt').textContent = msg; $('tu').hidden = !u; $('toast').hidden = false; clearTimeout(tm); tm = setTimeout(() => $('toast').hidden = true, 6000); };
$('tu').onclick = () => {
  if (undo) { const at = S.at; S = norm(JSON.parse(undo)); S.at = Math.max(Date.now(), at + 1); undo = null; keep(); push(); render(); }
  toast('Desfeito');
};
const levelUp = (a, b) => {
  const r = rank(b), up = rank(a)[0] !== r[0];
  $('up').innerHTML = `<h2 id="uph">Você subiu de nível</h2><p class="num">${p2(b)}</p><p>${up ? `Novo rank: <b>${r[0]}, ${r[3]}</b>` : `Rank ${r[0]}, ${r[3]}`}</p><form method="dialog"><button class="btn">Continuar</button></form>`;
  if (!$('up').open) $('up').showModal();
  navigator.vibrate?.([60, 40, 120]);
};

/* ---------- Ilustrações ---------- */
const gate = () => `<svg viewBox="0 0 800 430" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Caçador diante de um portal">
<defs><radialGradient id="g1"><stop stop-color="#fff"/><stop offset=".3" stop-color="var(--pale)"/><stop offset="1" stop-color="var(--aura)"/></radialGradient>
<radialGradient id="g2"><stop stop-color="var(--aura)" stop-opacity=".6"/><stop offset="1" stop-color="var(--aura)" stop-opacity="0"/></radialGradient>
<linearGradient id="g3" x2="0" y2="1"><stop offset=".45" stop-color="#070c18" stop-opacity="0"/><stop offset=".88" stop-color="#070c18"/></linearGradient>
<linearGradient id="g4" x2="0" y2="1"><stop stop-color="#1c2f57"/><stop offset="1" stop-color="#0a1224"/></linearGradient></defs>
<path fill="#0a1328" d="M0 0h800v430H0z"/><ellipse cx="400" cy="170" rx="390" ry="250" fill="url(#g2)"/>
<path fill="#142447" d="M0 60l60-30 50 70 40-20 50 110 20 240H0zM800 40l-70-20-40 80-50-10-40 100-20 240h220z"/>
<path fill="url(#g4)" d="M0 150l50-20 40 60 60 20 40 90 60 130H0zM800 130l-60 10-30 60-70 30-30 80-70 120h260z"/>
<path fill="#0d1830" d="M282 350V165C282 78 340 22 400 22s118 56 118 143v185h-28V168c0-68-42-114-90-114s-90 46-90 114v182z"/>
<path fill="none" stroke="var(--aura)" stroke-width="2" opacity=".8" d="M310 350V168c0-68 42-114 90-114s90 46 90 114v182"/>
<path fill="url(#g1)" d="M313 350V168c0-66 41-111 87-111s87 45 87 111v182z"/>
<path fill="none" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round" d="M335 250c-8-90 40-150 85-130s50 100 0 120-60-50-22-66M350 310c40 20 100 0 112-60M345 130c15-30 40-45 65-42"/>
<path fill="#0d1830" d="M250 350h300l24 22H226z"/><path fill="var(--aura)" opacity=".4" d="M313 350h174l60 80H253z"/>
<g fill="#050914"><path d="M400 164c-15 0-23 11-22 26 0 8 3 14 7 18-19 5-31 14-34 32-6 34-14 82-22 122 14 7 26 2 34 7 12-7 22 3 36 3s24-9 38-3c10-6 20 1 33-7-9-42-15-88-21-122-3-18-15-27-34-32 4-4 7-10 7-18 1-15-7-26-22-26z"/><path d="M380 340h16l-2 62h-18zM404 340h16l4 62h-18z"/></g>
<path fill="none" stroke="var(--pale)" stroke-width="2.500" stroke-linecap="round" d="M421 186c1 9-2 17-6 22 19 5 31 14 34 32 5 33 12 78 20 116M379 186c-1 9 2 17 6 22-19 5-31 14-34 32"/>
<path stroke="#dceaff" stroke-width="4" stroke-linecap="round" d="M462 292l44 78"/><path stroke="#0b1326" stroke-width="7" stroke-linecap="round" d="M455 280l8 14M455 300l16-10"/>
<g fill="var(--pale)"><circle cx="250" cy="180" r="2.500"/><circle cx="560" cy="120" r="3"/><circle cx="590" cy="240" r="2"/><circle cx="210" cy="90" r="2"/><circle cx="530" cy="290" r="2.500"/><circle cx="268" cy="290" r="3"/></g>
<path fill="url(#g3)" d="M0 0h800v431H0z"/></svg>`;
const beast = i => {
  const c = ['#e0405a', '#a45cf0', '#e8752c', '#22b3a4'][i % 4];
  return `<svg class="art" viewBox="0 0 440 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="k${i}"><stop stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
<path fill="#0c1222" d="M0 0h440v170H0z"/><ellipse cx="220" cy="85" rx="230" ry="110" fill="url(#k${i})"/>
<path fill="#1a1830" d="M0 170V90l40-30 20 50 40-10 30 70zM440 170V70l-50 20-10 40-40-10-30 50z"/>
<path fill="#080b16" d="M90 170c8-44 40-60 74-64-10-14-12-30-8-44-30-4-44-26-42-54 14 22 34 28 56 26 14-10 32-14 50-14s36 4 50 14c22 2 42-4 56-26 2 28-12 50-42 54 4 14 2 30-8 44 34 4 66 20 74 64z"/>

<path fill="${c}" d="M178 62l32 14c-12 10-28 4-32-14zM262 62l-32 14c12 10 28 4 32-14z"/><path fill="#fff" d="M192 70l10 5-8 1zM248 70l-10 5 8 1z"/>
<path fill="#e9ecf8" d="M186 100l8 16 8-12 8 12 10-12 10 12 8-12 8 12 8-16c-20 8-48 8-68 0z"/></svg>`;
};

/* ---------- Telas ---------- */
const act = (a, v = '') => `data-a="${a}" data-v="${esc(v)}"`;
const more = (a, v, t) => `<button class="ic" ${act(a, v)} aria-label="Editar ${esc(t)}">${ico('edit')}</button>`;
const when = q => (times(q) > 1 ? `${times(q)}x por dia · ` : '') + ( q.type === 'weekly' ? 'Semanal' : q.type === 'monthly' ? 'Mensal' : q.type === 'once' ? 'Única' : q.days.length === 7 ? 'Todos os dias' : q.days.map(d => DAYN[d].slice(0, 3)).join(', '));
const quest = (q, full) => {
  const c = count(q), n = times(q), part = c > 0 && c < n;
  return `<li><button class="chk" role="checkbox" aria-checked="${part ? 'mixed' : c >= n}" ${act('toggle', q.id)}><span class="o"${part ? ` style="background:conic-gradient(var(--aura) ${c / n * 100}%,transparent 0)"` : ''}>${part ? `<b class="num">${c}</b>` : ico('ok')}</span>${prio(q)}<span class="t"><b>${esc(q.t)}</b>${n > 1 ? `<small>${Math.min(c, n)} de ${n} vezes hoje</small>` : ''}${dateTag(q)}${full ? `<small>${[attr(q.a)?.t, skill(q.sk)?.t, when(q)].filter(Boolean).map(esc).join(' · ')}</small>` : ''}</span><span class="p">+${q.xp} XP</span></button>${part ? `<button class="ic" ${act('less', q.id)} aria-label="Tirar uma vez de ${esc(q.t)}">${ico('menos')}</button>` : ''}${more('quest', q.id, q.t)}</li>`;
};
const still = (q, tag) => `<li><span class="chk">${prio(q)}<span class="t"><b>${esc(q.t)}</b>${tag ? dateTag(q) : ''}<small>${[attr(q.a)?.t, when(q)].filter(Boolean).map(esc).join(' · ')}</small></span><span class="p">+${q.xp} XP</span></span>${more('quest', q.id, q.t)}</li>`;
const list = (a, full, none) => a.length ? `<ul class="list">${a.map(q => quest(q, full)).join('')}</ul>` : `<p class="empty">${none}</p>`;
const top = (t, r = '') => `<header class="top"><h1>${t}</h1>${r}</header>`;

const cal = { on: false, ym: key().slice(0, 7), sel: key() };
const calendar = () => {
  const [y, m] = cal.ym.split('-').map(Number), k = key(), n = new Date(y, m, 0).getDate(), pad = new Date(y, m - 1, 1).getDay();
  const dated = S.quests.filter(q => q.type !== 'daily'), on = byPrio(S.quests.filter(q => falls(q, cal.sel)));
  const cells = Array.from({ length: n }, (_, i) => {
    const d = `${cal.ym}-${p2(i + 1)}`, c = dated.filter(q => falls(q, d)).length;
    return `<button ${act('pickday', d)} ${i ? '' : `style="grid-column:${pad + 1}"`} class="${d === k ? 'now' : ''}" aria-pressed="${d === cal.sel}" aria-label="${parse(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}${c ? `, ${c} com data` : ''}">${i + 1}<i>${'<s></s>'.repeat(Math.min(3, c))}</i></button>`;
  }).join('');
  return `<div class="two"><section><div class="row"><button class="ic" ${act('month', -1)} aria-label="Mês anterior">${ico('esq')}</button><h2 class="cap">${new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2><button class="ic" ${act('month', 1)} aria-label="Próximo mês">${ico('dir')}</button></div>
<div class="cal"><div>${DAYS.map(d => `<span>${d}</span>`).join('')}</div><div>${cells}</div></div></section>
<section><div class="h row"><h2 class="cap">${parse(cal.sel).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</h2><button class="btn g" ${act('quest', cal.sel)}>Marcar</button></div>${on.length ? `<ul class="list">${on.map(q => still(q)).join('')}</ul>` : '<p class="empty">Nada marcado para este dia.</p>'}</section></div>`;
};
const SCREENS = {
  status() {
    const l = lvl(), t = today(), d = t.filter(isDone).length, st = streak();
    const all = byPrio([...t, ...S.quests.filter(q => q.type !== 'daily' && !isDone(q) && target(q) <= shift(key(), 7))]);
    return `<div class="hero">${gate()}<div class="who"><div><h1>${esc(S.name)}</h1><p class="cls">${S.cls ? `${esc(S.cls)}, ` : ''}Rank ${rank(l.n)[0]}<br>${st} ${st === 1 ? 'dia' : 'dias'} de sequência</p></div><div class="lv"><small>Nível</small><b class="num">${p2(l.n)}</b></div></div></div>
<div class="day1"><div class="xp"><div><span class="soft">Experiência</span><span class="num">${l.cur} / ${l.need} XP</span></div><div class="bar" role="progressbar" aria-label="Experiência" aria-valuenow="${Math.round(l.pc)}"><i style="width:${l.pc}%"></i></div></div>
<section><div class="h row"><h2>Missões de hoje</h2>${t.length ? `<span class="soft">${d} de ${t.length} diárias</span>` : ''}</div>${list(all, false, 'Nenhuma missão para hoje. Crie uma na aba Missões.')}
${t.length ? `<p class="soft" style="margin-top:8px">${d === t.length ? `Dia perfeito. Bônus de ${BONUS} XP recebido.` : `Faça todas as diárias e ganhe +${BONUS} XP.`}</p>` : ''}</section>
${goldLine()}</div>`;
  },
  missoes() {
    const by = t => byPrio(S.quests.filter(q => q.type === t));
    const head = top('Missões', `<button class="btn" ${act('quest')}>Nova missão</button>`) + `<div class="tabs">${[['', 'Lista'], ['1', 'Calendário']].map(([v, t]) => `<button ${act('cal', v)} aria-pressed="${!!v === cal.on}">${t}</button>`).join('')}</div>`;
    if (cal.on) return head + calendar();
    return head + `<div class="two"><section><h2>Diárias</h2>${(() => {
      const on = by('daily').filter(q => due(q, key())), off = by('daily').filter(q => !due(q, key()));
      return list(on, true, 'Nenhuma missão diária para hoje.') + (off.length ? `<p class="soft sec">Não são para hoje</p><ul class="list">${off.map(q => still(q, true)).join('')}</ul>` : '');
    })()}</section><div><section><h2>Semanais</h2>${list(by('weekly'), true, 'Nenhuma missão semanal.')}</section><section class="sec"><h2>Mensais</h2>${list(by('monthly'), true, 'O que você faz uma vez por mês, como revisar as metas.')}</section><section class="sec"><h2>Únicas</h2>${list(by('once'), true, 'Tarefas que acontecem uma vez só, como fechar um contrato.')}</section></div></div>`;
  },
  chefes() {
    const c = (b, i) => { const d = b.steps.filter(s => s.d).length, n = b.steps.length, hp = Math.round((n - d) / n * 100) || 0; return `<article class="boss ${b.won ? 'w' : ''}">${beast(i)}<div class="b"><div class="row"><h3>${esc(b.t)}</h3>${more('goal', b.id, b.t)}</div>
<div class="hp soft"><span>${b.won ? `Derrotado em ${parse(b.won).toLocaleDateString('pt-BR')}` : `Vida ${hp}%`}</span><span>${b.a ? `${esc(attr(b.a).t)} · ` : ''}+${b.xp} XP</span></div><div class="bar r"><i style="width:${b.won ? 0 : hp}%"></i></div>
${b.won ? `<button class="btn g" style="margin:14px 0 8px" ${act('revive', b.id)}>Desfazer vitória</button>` : `<ul class="list">${b.steps.map((s, j) => `<li><button class="chk" role="checkbox" aria-checked="${s.d}" ${act('hit', b.id + ':' + j)}><span class="o">${ico('ok')}</span><span class="t"><b>${esc(s.t)}</b></span><span class="p">+${STEP_XP} XP</span></button></li>`).join('')}</ul>`}</div></article>`; };
    const all = S.goals.map((b, i) => [b, i]), live = all.filter(x => !x[0].won), won = all.filter(x => x[0].won);
    return top('Chefes', `<button class="btn" ${act('goal')}>Novo chefe</button>`) + `<p class="soft" style="margin-bottom:18px">Cada chefe é uma meta grande. Cada etapa concluída tira vida dele.</p><div class="two">${live.map(x => c(...x)).join('') || '<p class="empty">Nenhum chefe ativo. Invoque sua próxima meta grande.</p>'}</div>${won.length ? `<section class="sec"><div class="h"><h2>Derrotados</h2></div><div class="two">${won.map(x => c(...x)).join('')}</div></section>` : ''}`;
  },
  gold() {
    const left = CFG?.goal && G ? CFG.goal * 100 - G.v : NaN;
    return top('Gold') + (goldCard() || '<p class="empty">O Gold aparece no app aberto pelo Claude, com a planilha conectada.</p>')
      + (Number.isFinite(left) ? `<div class="stats"><div><b class="num">${S.hide ? '••••••' : left > 0 ? num(left / 100) : 'Meta alcançada'}</b><small>${left > 0 ? 'faltam para a meta' : 'parabéns'}</small></div></div>` : '');
  },
  historico() {
    const k = key(), sum = d => Array.from({ length: d }, (_, i) => S.log[shift(k, -i)]?.xp || 0).reduce((a, b) => a + b);
    const days = Object.keys(S.log).filter(d => S.log[d].xp > 0).sort().reverse(), by = {};
    for (const x of S.hist) (by[x.d] ||= []).push(x);
    const name = d => d === k ? 'Hoje' : d === shift(k, -1) ? 'Ontem' : parse(d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', ...(d.slice(0, 4) === k.slice(0, 4) ? {} : { year: 'numeric' }) });
    const line = (t, h, xp) => `<li class="row"><span>${esc(t)}${h ? `<br><small>${h}</small>` : ''}</span><span class="p">+${xp} XP</span></li>`;
    return top('Histórico de XP', `<button class="btn g" ${act('go', 'perfil')}>Voltar</button>`) + `<div class="stats" style="margin-top:0">${[[sum(1), 'hoje'], [sum(7), 'em 7 dias'], [S.xp, 'no total']].map(([x, t]) => `<div><b class="num">${x}</b><small>${t}</small></div>`).join('')}</div>
${days.slice(0, shownDays).map(d => { const l = by[d] || [], rest = S.log[d].xp - l.reduce((t, x) => t + x.xp, 0); return `<section class="sec day"><div class="h"><h2>${name(d)}</h2><span class="num">+${S.log[d].xp} XP</span></div><ul class="list">${l.map(x => line(x.t, x.h, x.xp)).join('')}${rest > 0 ? line(l.length ? 'Outros ganhos, sem detalhe' : 'Total do dia, sem detalhe', '', rest) : ''}</ul></section>`; }).join('') || '<p class="empty sec">Conclua uma missão e o XP ganho aparece aqui.</p>'}
${days.length > shownDays ? `<button class="btn g" style="margin-top:20px" ${act('days')}>Mostrar dias anteriores</button>` : ''}`;
  },
  perfil() {
    const n = lvl().n, k = key(), mx = Math.max(300, ...Object.values(S.log).map(l => l.xp));
    const cells = Array.from({ length: 56 }, (_, i) => { const d = shift(k, i - 55), x = S.log[d]?.xp || 0, t = `${parse(d).toLocaleDateString('pt-BR')}: ${x} XP`; return `<i title="${t}" style="${x ? `background:color-mix(in srgb,var(--aura) ${25 + Math.round(x / mx * 75)}%,var(--card2))` : ''}"></i>`; }).join('');
    const week = Array.from({ length: 7 }, (_, i) => S.log[shift(k, -i)]?.xp || 0).reduce((a, b) => a + b);
    return top('Perfil', `<button class="btn g" ${act('me')}>Editar</button>`) + `<div class="two"><div><section><div class="h"><h2>Atributos</h2><button class="btn g" ${act('attr')}>Novo</button></div>${S.attrs.length ? `<div class="attrs">${S.attrs.map(a => { const x = slvl(a); return `<button ${act('attr', a.id)}><span class="n">${attrIco(a.id)}<span>${esc(a.t)}</span></span><b class="num">Nv. ${p2(x.n)}</b><div class="bar s"><i style="width:${x.pc}%"></i></div></button>`; }).join('')}</div>` : '<p class="empty">Crie um atributo que você quer evoluir.</p>'}</section>
<section class="sec"><div class="h"><h2>Habilidades</h2><button class="btn g" ${act('skill')}>Nova</button></div>${S.skills.length ? `<ul class="list skills">${S.skills.map(h => { const x = slvl(h); return `<li><button ${act('skill', h.id)}>${attrIco(h.a)}<span class="t"><span class="row"><b>${esc(h.t)}</b><span class="num">Nv. ${p2(x.n)}</span></span><span class="row"><small>${grade(x.n)}</small><small>${x.cur} / ${x.need} XP</small></span><span class="bar s"><i style="width:${x.pc}%"></i></span></span></button></li>`; }).join('')}</ul>` : '<p class="empty">Crie uma habilidade que você quer dominar.</p>'}</section>
<section class="sec"><h2 style="margin-bottom:12px">Ranks</h2><div class="ranks">${RANKS.map(r => `<div class="${n >= r[1] ? 'on' : ''}" style="--c:${r[2]}"><b class="num">${r[0]}</b>Nv. ${r[1]}</div>`).join('')}</div></section>
<section class="sec"><div class="h"><h2>Últimas 8 semanas</h2><button class="lk" ${act('go', 'historico')}>Ver histórico</button></div><p class="soft" style="margin-bottom:10px">${week} XP em 7 dias</p><div class="heat" role="img" aria-label="XP por dia nas últimas 8 semanas">${cells}</div><div class="stats"><div><b class="num">${S.done}</b><small>missões feitas</small></div><div><b class="num">${S.best} ${S.best === 1 ? 'dia' : 'dias'}</b><small>melhor sequência</small></div><div><b class="num">${S.xp}</b><small>XP total</small></div></div></section></div>
<div><section><h2 style="margin-bottom:8px">Conquistas</h2><div class="ach">${ACH.map(a => `<div class="${S.ach[a[0]] ? 'on' : ''}">${ico('hex')}<span><b>${a[1]}</b><small>${a[2]}${S.ach[a[0]] ? ', obtida' : ''}</small></span></div>`).join('')}</div></section>
<section class="sec"><div class="h"><h2>Seus dados</h2></div><p class="soft">${saveErr && !cloud ? 'Este navegador bloqueou a gravação. Copie um backup antes de sair.' : cloud ? 'Progresso salvo na sua conta e disponível nos seus aparelhos.' : 'Progresso salvo só neste aparelho. Copie um backup de vez em quando.'}</p><div class="act"><button class="btn g" ${act('backup')}>Backup</button><button class="btn d" ${act('reset')}>Recomeçar do zero</button></div></section></div></div>`;
  }
};
const render = () => {
  const f = document.activeElement?.dataset, fa = f?.a, fv = f?.v;
  shown = key();
  document.documentElement.style.setProperty('--aura', rank(lvl().n)[2]);
  $('app').innerHTML = SCREENS[view]();
  $('nav').innerHTML = Object.entries(VIEWS).map(([v, n]) => `<button ${act('go', v)} ${v === (view === 'historico' ? 'perfil' : view) ? 'aria-current="page"' : ''}>${ico(v)}${n}</button>`).join('');
  if (fa) [...document.querySelectorAll('[data-a]')].find(e => e.dataset.a === fa && e.dataset.v === fv)?.focus({ preventScroll: true });
};

/* ---------- Formulários ---------- */
const field = (n, l, h) => `<label class="f" for="f-${n}">${l}${h}</label>`;
const text = (n, l, v, x = '') => field(n, l, `<input id="f-${n}" name="${n}" value="${esc(v)}" maxlength="120" required autocomplete="off" ${x}>`);
const pick = (n, l, o, v) => field(n, l, `<select id="f-${n}" name="${n}">${o.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select>`);
const nums = (n, l, v, a, b) => text(n, l, v, `type="number" inputmode="numeric" min="${a}" max="${b}" step="1"`);
const FORMS = {
  quest(id) {
    const o = S.quests.find(q => q.id === id), h = skill(id), day0 = /^\d{4}-\d\d-\d\d$/.test(id) ? id : '', q = o || { date: day0, t: h ? `${h.a === 'inteligencia' ? 'Estudar' : 'Treinar'} ${h.t}`.slice(0, 120) : '', a: h ? h.a : attr(id) ? id : S.attrs[0]?.id || '', xp: 50, type: day0 ? 'once' : 'daily', days: [0, 1, 2, 3, 4, 5, 6], sk: h ? h.id : '' };
    return { h: o ? 'Editar missão' : 'Nova missão', del: o && 'Excluir', body: text('t', 'O que você vai fazer', q.t) + `<div class="pair">${pick('a', 'Atributo', attrOpts(), q.a)}${nums('xp', 'XP (5 a 500)', q.xp, 5, 500)}</div>` + pick('sk', 'Habilidade treinada', [['', 'Nenhuma'], ...S.skills.map(h => [h.id, esc(h.t)])], q.sk) + `<div class="pair">${pick('type', 'Repetição', [['daily', 'Diária'], ['weekly', 'Semanal'], ['monthly', 'Mensal'], ['once', 'Única']], q.type)}${nums('p', 'Prioridade (1 a 99)', q.p || '', 1, 99).replace(' required', ' placeholder="Sem número"')}</div>` + field('date', 'Data (opcional)', `<input type="date" id="f-date" name="date" value="${q.date || ''}" min="2020-01-01" max="2099-12-31">`) + '<p class="soft" id="dh" style="margin-top:5px"></p>' + `<div id="dw"><p class="soft" style="margin-top:14px">Dias da semana</p><div class="days">${DAYS.map((d, i) => `<label><input type="checkbox" id="f-d${i}" name="days" value="${i}" aria-label="${DAYN[i]}" ${q.days.includes(i) ? 'checked' : ''}><span>${d}</span></label>`).join('')}</div>${nums('rep', 'Vezes por dia (cada vez dá o XP da missão)', q.rep || 1, 1, 20)}</div>`,
      save(f) {
        const days = f.getAll('days').map(Number), type = f.get('type');
        if (type === 'daily' && !days.length) return 'Escolha pelo menos um dia da semana.';
        const n = { t: f.get('t').trim(), a: f.get('a'), xp: +f.get('xp'), type, days, sk: f.get('sk'), p: +f.get('p') || 0, rep: +f.get('rep') || q.rep || 1, date: f.get('date') || '' };
        change(o ? 'Missão atualizada' : 'Missão criada', () => { const x = S.quests.find(q => q.id === id); x ? Object.assign(x, n) : S.quests.push({ id: uid(), last: '', awards: [], ...n }); });
      }, rm: () => change('Missão excluída', () => { S.quests = S.quests.filter(q => q.id !== id); }) };
  },
  goal(id) {
    const o = S.goals.find(b => b.id === id), b = o || { t: '', a: '', xp: 300, steps: [] };
    return { h: o ? 'Editar chefe' : 'Novo chefe', del: o && 'Excluir', body: text('t', 'Meta grande', b.t) + `<div class="pair">${pick('a', 'Atributo', attrOpts(), b.a)}${nums('xp', 'XP da vitória', b.xp, 50, 2000)}</div>` + (o?.won ? '' : field('steps', 'Etapas, uma por linha', `<textarea id="f-steps" name="steps" required>${esc(b.steps.map(s => s.t).join('\n'))}</textarea>`)),
      save(f) {
        const old = [...b.steps], steps = o?.won ? old : (f.get('steps') || '').split('\n').map(s => s.trim().slice(0, 120)).filter(Boolean).slice(0, 50).map(t => { const i = old.findIndex(s => s.t === t); return { t, d: i >= 0 && old.splice(i, 1)[0].d }; });
        if (!steps.length) return 'Escreva pelo menos uma etapa.';
        if (!o?.won && steps.every(s => s.d)) return 'Deixe pelo menos uma etapa por fazer e conclua-a na tela de chefes.';
        const n = { t: f.get('t').trim(), a: f.get('a'), xp: +f.get('xp'), steps };
        change(o ? 'Chefe atualizado' : 'Chefe invocado', () => { const x = S.goals.find(b => b.id === id); x ? Object.assign(x, n) : S.goals.push({ id: uid(), won: '', ...n }); });
      }, rm: () => change('Chefe excluído', () => { S.goals = S.goals.filter(b => b.id !== id); }) };
  },
  skill(id) {
    const o = skill(id), l = o && slvl(o), q = o ? S.quests.filter(x => x.sk === id) : [];
    return { h: o ? esc(o.t) : 'Nova habilidade', del: o && 'Excluir', body: (o ? `<div class="row" style="margin:12px 0 4px"><b class="num" style="font-size:34px;color:var(--pale)">Nv. ${p2(l.n)}</b><span class="soft">${grade(l.n)} · ${l.cur} / ${l.need} XP</span></div><div class="bar"><i style="width:${l.pc}%"></i></div><p class="soft" style="margin-top:14px">${q.length ? `Treinada por: ${q.map(x => esc(x.t)).join(', ')}.` : 'Nenhuma missão treina esta habilidade ainda.'}</p><button type="button" class="btn" id="nq" style="margin-top:10px">Criar missão de treino</button>` : '<p class="soft">Depois, ligue missões a ela para ganhar XP.</p>')
      + text('t', 'Nome', o?.t || '', 'placeholder="Ex.: Inglês, vendas, oratória"').replace('maxlength="120"', 'maxlength="60"') + pick('a', 'Atributo', attrOpts(), o ? o.a : attr('inteligencia') ? 'inteligencia' : ''),
      save(f) { const n = { t: f.get('t').trim(), a: f.get('a') }; change(o ? 'Habilidade atualizada' : 'Habilidade criada', () => { const x = skill(id); x ? Object.assign(x, n) : S.skills.push({ id: uid(), xp: 0, ...n }); }); },
      rm: () => change('Habilidade excluída', () => { S.skills = S.skills.filter(h => h.id !== id); S.quests.forEach(x => { if (x.sk === id) x.sk = ''; }); }) };
  },
  me: () => ({ h: 'Seu personagem', body: text('t', 'Nome', S.name, 'maxlength="30"').replace('maxlength="120"', '') + text('cls', 'Classe', S.cls, 'list="cl"').replace('maxlength="120"', 'maxlength="30"') + `<datalist id="cl">${['Empresário', 'Atleta', 'Estudioso', 'Criador', 'Líder', 'Guardião'].map(c => `<option value="${c}">`).join('')}</datalist>`, save(f) { change('Perfil atualizado', () => { S.name = f.get('t').trim(); S.cls = f.get('cls').trim(); }); } }),
  attr(id) {
    const o = attr(id), l = o && slvl(o), q = o ? S.quests.filter(x => x.a === id) : [];
    return { h: o ? esc(o.t) : 'Novo atributo', del: o && 'Excluir', body: (o ? `<div class="row" style="margin:12px 0 4px"><b class="num" style="font-size:34px;color:var(--pale)">Nv. ${p2(l.n)}</b><span class="soft">${l.cur} / ${l.need} XP</span></div><div class="bar"><i style="width:${l.pc}%"></i></div><p class="soft" style="margin-top:14px">${q.length ? `Treinado por: ${q.map(x => esc(x.t)).join(', ')}.` : 'Nenhuma missão treina este atributo ainda.'}</p><button type="button" class="btn" id="nq" style="margin-top:10px">Nova missão</button>` : '<p class="soft">Depois, crie ou edite missões e escolha este atributo para ele ganhar XP.</p>')
      + text('t', 'Nome', o?.t || '', 'placeholder="Ex.: Resistência, foco, carisma"').replace('maxlength="120"', 'maxlength="30"'),
      save(f) {
        const t = f.get('t').trim();
        if (S.attrs.some(a => a.id !== id && a.t.toLowerCase() === t.toLowerCase())) return 'Já existe um atributo com esse nome.';
        change(o ? 'Atributo atualizado' : 'Atributo criado', () => { const x = attr(id); x ? x.t = t : S.attrs.push({ id: uid(), t, xp: 0 }); });
      }, rm: () => change('Atributo excluído', () => { S.attrs = S.attrs.filter(a => a.id !== id); [...S.quests, ...S.goals, ...S.skills].forEach(x => { if (x.a === id) x.a = ''; }); }) };
  },
  backup: () => ({ h: 'Backup', ok: 'Restaurar', body: `<p class="soft">Copie este texto e guarde nas suas notas. Para restaurar, cole um backup aqui.</p>` + field('raw', 'Texto do backup', `<textarea id="f-raw" name="raw" required spellcheck="false">${esc(JSON.stringify(S))}</textarea>`) + `<button type="button" class="btn g" id="cp" style="margin-top:12px">Copiar</button>`,
    save(f) { let r; try { r = norm(JSON.parse(f.get('raw'))); } catch { } if (!r) return 'Esse texto não é um backup válido.'; const at = S.at; change('Backup restaurado', () => { S = r; S.at = at; }); } }),
  reset: () => ({ h: 'Recomeçar do zero?', ok: 'Apagar e recomeçar', body: '<p>Nível, missões, atributos, habilidades e conquistas voltam ao início. Você pode desfazer logo em seguida.</p>', save() { const { name, cls, at, accounts, hide } = S; change('Tudo recomeçado', () => { S = { ...seed(), name, cls, at, accounts, hide }; }); } })
};
const open = (k, v) => {
  const f = FORMS[k](v), d = $('ed'); editing = [k, v];
  d.innerHTML = `<form id="ef"><h2 id="edh">${f.h}</h2>${f.body}<p id="er" role="alert" style="color:var(--red);margin-top:10px"></p><div class="act">${f.del ? `<button type="button" class="btn d" id="rm">${f.del}</button>` : ''}<button type="button" class="btn g" id="cx">Fechar</button><button class="btn">${f.ok || 'Salvar'}</button></div></form>`;
  const ty = $('f-type'); if (ty) (ty.onchange = () => { $('f-rep').disabled = $('dw').hidden = ty.value !== 'daily'; $('dh').textContent = { daily: 'A missão começa a aparecer nesta data.', weekly: 'Repete toda semana neste mesmo dia.', monthly: 'Repete todo mês neste mesmo dia.', once: 'O dia em que você quer fazer.' }[ty.value]; })();
  $('cx').onclick = () => d.close();
  if ($('rm')) $('rm').onclick = () => { d.close(); f.rm(); };
  if ($('nq')) $('nq').onclick = () => open('quest', v);
  if ($('cp')) $('cp').onclick = async () => { try { await navigator.clipboard.writeText($('f-raw').value); $('cp').textContent = 'Copiado'; } catch { $('f-raw').select(); $('cp').textContent = 'Selecionado, agora copie'; } };
  $('ef').onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(e.target), blank = ['t', 'cls'].some(n => fd.has(n) && !fd.get(n).trim());
    const r = blank ? 'Preencha o texto.' : f.save(fd);
    if (typeof r === 'string') $('er').textContent = r; else if (!r) d.close();
  };
  if (!d.open) d.showModal();
};
$('ed').addEventListener('close', () => { editing = null; });

/* ---------- Ações ---------- */
const mark = (q, undoing) => {
  const c = count(q), n = times(q), h = skill(undoing ? q.awards.at(-1).sk : q.sk), h0 = h && slvl(h).n;
  change(undoing ? (n > 1 ? `Uma vez a menos: ${c - 1} de ${n}` : 'Missão desmarcada') : `${n > 1 ? `${c + 1} de ${n}: ` : ''}+${q.xp} XP${q.a ? ` em ${attr(q.a).t}` : ''}`, () => {
    if (undoing) {
      const w = q.awards.pop();
      if (h) h.xp = Math.max(0, h.xp - w.xp);
      gain(w.xp, w.c, w.a, q.last, [q.id, q.t], -1); S.done = Math.max(0, S.done - 1);
      if (!q.awards.length) q.last = '';
    } else {
      if (!c) q.awards = [];
      q.last = key(); q.awards.push({ xp: q.xp, c: coinsOf(q.xp), a: q.a, sk: h ? h.id : '' });
      if (h) h.xp += q.xp;
      gain(q.xp, coinsOf(q.xp), q.a, q.last, [q.id, q.t]); S.done++;
    }
    const t = today(), l = day(key()), full = t.length > 0 && t.every(isDone);
    if (full !== !!l.b) { gain(BONUS, coinsOf(BONUS), '', key(), ['bonus', 'Bônus do dia perfeito'], full ? 1 : -1); l.b = full ? 1 : 0; }
    if (h && slvl(h).n > h0) return `${h.t} subiu para o nível ${slvl(h).n}`;
  });
};
const DO = {
  go(v) { view = v; shownDays = 30; render(); scrollTo(0, 0); },
  cal(v) { cal.on = !!v; render(); },
  pickday(d) { cal.sel = d; render(); },
  month(n) { const [y, m] = cal.ym.split('-'); cal.ym = key(new Date(+y, m - 1 + +n, 1)).slice(0, 7); cal.sel = cal.ym === key().slice(0, 7) ? key() : `${cal.ym}-01`; render(); },
  revive(id) {
    const b = S.goals.find(x => x.id === id), w = b.award || { xp: S.hist.find(x => x.r === id)?.xp ?? b.xp, a: b.a };
    const ref = s => `${b.id}:${s.t}`.slice(0, 60), last = S.hist.find(x => b.steps.some(s => ref(s) === x.r));
    const s = b.steps.find(s => last && ref(s) === last.r) || b.steps.at(-1);
    change(`Vitória desfeita: -${w.xp + STEP_XP} XP`, () => {
      gain(w.xp, coinsOf(w.xp), w.a, b.won, [b.id], -1);
      gain(STEP_XP, coinsOf(STEP_XP), w.a, b.won, [ref(s)], -1);
      s.d = false; b.won = ''; b.award = null; S.bosses = Math.max(0, S.bosses - 1);
    });
  },
  days() { shownDays += 30; render(); },
  gold() { gbusy = true; gmsg = ''; render(); mcp.callTool(...ask(), { cache: { refresh: true } }).then(goldRead, goldFail); },
  hide() { S.hide = !S.hide; S.at = Math.max(Date.now(), S.at + 1); undo = null; $('toast').hidden = true; keep(); push(); render(); },
  toggle(id) { const q = S.quests.find(x => x.id === id); mark(q, isDone(q)); },
  less(id) { mark(S.quests.find(x => x.id === id), true); },
  hit(v) {
    const [id, j] = v.split(':'), b = S.goals.find(x => x.id === id), s = b.steps[j], win = !s.d && b.steps.filter(x => !x.d).length === 1;
    change(win ? `Chefe derrotado! +${b.xp + STEP_XP} XP` : s.d ? 'Etapa desmarcada' : `Golpe certeiro! +${STEP_XP} XP`, () => {
      gain(STEP_XP, coinsOf(STEP_XP), b.a, key(), [`${b.id}:${s.t}`.slice(0, 60), `${s.t} (${b.t})`], s.d ? -1 : 1); s.d = !s.d;
      if (win) { b.won = key(); b.award = { xp: b.xp, a: b.a }; S.bosses++; gain(b.xp, coinsOf(b.xp), b.a, key(), [b.id, `Chefe derrotado: ${b.t}`]); }
    });
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (shown !== key()) { roll(); return; }
  const { a, v } = b.dataset;
  DO[a] ? DO[a](v) : open(a, v);
});
/* Virada do dia: missões únicas já concluídas saem da lista. */
const roll = () => { S.quests = S.quests.filter(q => q.type !== 'once' || !q.last || q.last === key()); keep(); render(); };
const tick = () => { if (shown !== key()) roll(); };
setInterval(tick, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

const start = d => {
  if (d && Object.hasOwn(SCREENS, d.view)) view = d.view;
  roll(); connect(); goldStart();
  if (d?.ed && Object.hasOwn(FORMS, d.ed[0])) {
    open(...d.ed);
    for (const e of $('ef').elements) if (e.id in (d.f || {})) e.type === 'checkbox' ? e.checked = d.f[e.id] : e.value = d.f[e.id];
    $('f-type')?.onchange();
  }
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ view, ed: editing, f: editing && $('ef') ? Object.fromEntries([...$('ef').elements].filter(e => e.id && e.name).map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value])) : null }));
hot?.ready ? hot.ready(start) : start(hot?.data);
if (!window.claude && 'serviceWorker' in navigator && location.protocol.startsWith('http') && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
}
