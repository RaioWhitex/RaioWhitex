// Gera profile/stats.svg (estatísticas no tema preto e dourado) e profile/banner.svg (banner com contadores) a partir da API do GitHub.
// Roda pelo GitHub Actions (.github/workflows/perfil.yml). Não precisa instalar nada: usa só o Node.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const LOGIN = process.env.GITHUB_REPOSITORY_OWNER || process.argv[2] || "RaioWhitex";
const TOKEN = process.env.GITHUB_TOKEN;
const FONTES = JSON.parse(readFileSync(new URL("./fontes.json", import.meta.url)));
const ICONES = {"commit": "<path fill=\"currentColor\" d=\"M17 12a5 5 0 0 1-4 4.9V21h-2v-4.1a5 5 0 0 1 0-9.8V3h2v4.1a5 5 0 0 1 4 4.9m-5-3a3 3 0 0 0-3 3a3 3 0 0 0 3 3a3 3 0 0 0 3-3a3 3 0 0 0-3-3\"/>", "fire": "<path fill=\"currentColor\" d=\"M17.66 11.2c-.23-.3-.51-.56-.77-.82c-.67-.6-1.43-1.03-2.07-1.66C13.33 7.26 13 4.85 13.95 3c-.95.23-1.78.75-2.49 1.32c-2.59 2.08-3.61 5.75-2.39 8.9c.04.1.08.2.08.33c0 .22-.15.42-.35.5c-.23.1-.47.04-.66-.12a.6.6 0 0 1-.14-.17c-1.13-1.43-1.31-3.48-.55-5.12C5.78 10 4.87 12.3 5 14.47c.06.5.12 1 .29 1.5c.14.6.41 1.2.71 1.73c1.08 1.73 2.95 2.97 4.96 3.22c2.14.27 4.43-.12 6.07-1.6c1.83-1.66 2.47-4.32 1.53-6.6l-.13-.26c-.21-.46-.77-1.26-.77-1.26m-3.16 6.3c-.28.24-.74.5-1.1.6c-1.12.4-2.24-.16-2.9-.82c1.19-.28 1.9-1.16 2.11-2.05c.17-.8-.15-1.46-.28-2.23c-.12-.74-.1-1.37.17-2.06c.19.38.39.76.63 1.06c.77 1 1.98 1.44 2.24 2.8c.04.14.06.28.06.43c.03.82-.33 1.72-.93 2.27\"/>", "trophy": "<path fill=\"currentColor\" d=\"M18 2c-.9 0-2 1-2 2H8c0-1-1.1-2-2-2H2v9c0 1 1 2 2 2h2.2c.4 2 1.7 3.7 4.8 4v2.08C8 19.54 8 22 8 22h8s0-2.46-3-2.92V17c3.1-.3 4.4-2 4.8-4H20c1 0 2-1 2-2V2zM6 11H4V4h2zm10 .5c0 1.93-.58 3.5-4 3.5c-3.41 0-4-1.57-4-3.5V6h8zm4-.5h-2V4h2z\"/>", "repo": "<path fill=\"currentColor\" d=\"M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2m6.75 11.5c2.75 0 3.49-2.03 3.68-3.1c.91-.29 1.57-1.14 1.57-2.15C18 7 17 6 15.75 6S13.5 7 13.5 8.25c0 .94.57 1.75 1.39 2.08C14.67 11 14 12 12 12c-1.38 0-2.34.35-3 .84V8.87c.87-.31 1.5-1.14 1.5-2.12c0-1.25-1-2.25-2.25-2.25S6 5.5 6 6.75c0 .98.63 1.81 1.5 2.12v6.26c-.87.31-1.5 1.14-1.5 2.12c0 1.25 1 2.25 2.25 2.25s2.25-1 2.25-2.25c0-.93-.56-1.75-1.37-2.07c.28-.68 1.1-1.68 3.62-1.68m-4.5 3a.75.75 0 0 1 .75.75a.75.75 0 0 1-.75.75a.75.75 0 0 1-.75-.75a.75.75 0 0 1 .75-.75m0-10.5a.75.75 0 0 1 .75.75a.75.75 0 0 1-.75.75a.75.75 0 0 1-.75-.75a.75.75 0 0 1 .75-.75m7.5 1.5a.75.75 0 0 1 .75.75a.75.75 0 0 1-.75.75a.75.75 0 0 1-.75-.75a.75.75 0 0 1 .75-.75\"/>", "people": "<path fill=\"currentColor\" d=\"M12 5a3.5 3.5 0 0 0-3.5 3.5A3.5 3.5 0 0 0 12 12a3.5 3.5 0 0 0 3.5-3.5A3.5 3.5 0 0 0 12 5m0 2a1.5 1.5 0 0 1 1.5 1.5A1.5 1.5 0 0 1 12 10a1.5 1.5 0 0 1-1.5-1.5A1.5 1.5 0 0 1 12 7M5.5 8A2.5 2.5 0 0 0 3 10.5c0 .94.53 1.75 1.29 2.18c.36.2.77.32 1.21.32s.85-.12 1.21-.32c.37-.21.68-.51.91-.87A5.42 5.42 0 0 1 6.5 8.5v-.28c-.3-.14-.64-.22-1-.22m13 0c-.36 0-.7.08-1 .22v.28c0 1.2-.39 2.36-1.12 3.31c.12.19.25.34.4.49a2.48 2.48 0 0 0 1.72.7c.44 0 .85-.12 1.21-.32c.76-.43 1.29-1.24 1.29-2.18A2.5 2.5 0 0 0 18.5 8M12 14c-2.34 0-7 1.17-7 3.5V19h14v-1.5c0-2.33-4.66-3.5-7-3.5m-7.29.55C2.78 14.78 0 15.76 0 17.5V19h3v-1.93c0-1.01.69-1.85 1.71-2.52m14.58 0c1.02.67 1.71 1.51 1.71 2.52V19h3v-1.5c0-1.74-2.78-2.72-4.71-2.95M12 16c1.53 0 3.24.5 4.23 1H7.77c.99-.5 2.7-1 4.23-1\"/>", "star": "<path fill=\"currentColor\" d=\"m12 15.39l-3.76 2.27l.99-4.28l-3.32-2.88l4.38-.37L12 6.09l1.71 4.04l4.38.37l-3.32 2.88l.99 4.28M22 9.24l-7.19-.61L12 2L9.19 8.63L2 9.24l5.45 4.73L5.82 21L12 17.27L18.18 21l-1.64-7.03z\"/>", "pr": "<path fill=\"currentColor\" d=\"M6 3a3 3 0 0 1 3 3c0 1.31-.83 2.42-2 2.83v6.34c1.17.41 2 1.52 2 2.83a3 3 0 0 1-3 3a3 3 0 0 1-3-3c0-1.31.83-2.42 2-2.83V8.83A2.99 2.99 0 0 1 3 6a3 3 0 0 1 3-3m0 2a1 1 0 0 0-1 1a1 1 0 0 0 1 1a1 1 0 0 0 1-1a1 1 0 0 0-1-1m0 12a1 1 0 0 0-1 1a1 1 0 0 0 1 1a1 1 0 0 0 1-1a1 1 0 0 0-1-1m15 1a3 3 0 0 1-3 3a3 3 0 0 1-3-3c0-1.31.83-2.42 2-2.83V7h-2v3.25L10.75 6L15 1.75V5h2a2 2 0 0 1 2 2v8.17c1.17.41 2 1.52 2 2.83m-3-1a1 1 0 0 0-1 1a1 1 0 0 0 1 1a1 1 0 0 0 1-1a1 1 0 0 0-1-1\"/>", "code": "<path fill=\"currentColor\" d=\"m14.6 16.6l4.6-4.6l-4.6-4.6L16 6l6 6l-6 6zm-5.2 0L4.8 12l4.6-4.6L8 6l-6 6l6 6z\"/>", "chart": "<path fill=\"currentColor\" d=\"M17.45 15.18L22 7.31V21H2V3h2v12.54L9.5 6L16 9.78l4.24-7.33l1.73 1l-5.23 9.05l-6.51-3.75L4.31 19h2.26l4.39-7.56z\"/>"};

// ---------------- dados ----------------
async function gql(query, variables) {
  if (process.env.MOCK) return mock(query, variables);
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json", "User-Agent": "perfil-stats" },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!r.ok || j.errors) throw new Error(JSON.stringify(j.errors || j));
  return j.data;
}

const Q_PERFIL = `query($login:String!){ user(login:$login){
  createdAt
  followers { totalCount }
  repositories(first:100, ownerAffiliations:[OWNER], isFork:false, privacy:PUBLIC){
    totalCount
    nodes { stargazerCount languages(first:10, orderBy:{field:SIZE, direction:DESC}){ edges { size node { name } } } }
  }
  contributionsCollection { totalCommitContributions totalPullRequestContributions }
}}`;

const Q_CAL = `query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){
  contributionsCollection(from:$from, to:$to){ contributionCalendar{ weeks{ contributionDays{ date contributionCount } } } }
}}`;

async function coletar() {
  const { user } = await gql(Q_PERFIL, { login: LOGIN });
  const agora = new Date();
  const inicio = new Date(user.createdAt);
  const dias = new Map();
  for (let ano = inicio.getUTCFullYear(); ano <= agora.getUTCFullYear(); ano++) {
    const from = new Date(Math.max(inicio, Date.UTC(ano, 0, 1)));
    const to = new Date(Math.min(agora, Date.UTC(ano, 11, 31, 23, 59, 59)));
    const d = await gql(Q_CAL, { login: LOGIN, from: from.toISOString(), to: to.toISOString() });
    for (const w of d.user.contributionsCollection.contributionCalendar.weeks)
      for (const day of w.contributionDays) dias.set(day.date, day.contributionCount);
  }
  const lista = [...dias.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const langs = {};
  let estrelas = 0;
  for (const repo of user.repositories.nodes) {
    estrelas += repo.stargazerCount;
    for (const e of repo.languages.edges) langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
  }
  return {
    criado: user.createdAt.slice(0, 10),
    seguidores: user.followers.totalCount,
    repos: user.repositories.totalCount,
    estrelas,
    commitsAno: user.contributionsCollection.totalCommitContributions,
    prsAno: user.contributionsCollection.totalPullRequestContributions,
    dias: lista,
    langs,
  };
}

// ---------------- cálculos ----------------
function sequencias(dias) {
  let maior = 0, maiorIni = null, maiorFim = null, atual = 0, ini = null;
  for (const [data, n] of dias) {
    if (n > 0) {
      if (atual === 0) ini = data;
      atual++;
      if (atual > maior) { maior = atual; maiorIni = ini; maiorFim = data; }
    } else atual = 0;
  }
  // sequência atual: conta de trás pra frente (se hoje ainda está zerado, começa de ontem)
  let i = dias.length - 1;
  if (i >= 0 && dias[i][1] === 0) i--;
  let seq = 0, fim = i >= 0 ? dias[i][0] : null, comeco = fim;
  while (i >= 0 && dias[i][1] > 0) { seq++; comeco = dias[i][0]; i--; }
  return { atual: seq, atualIni: comeco, atualFim: fim, maior, maiorIni, maiorFim };
}

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const dataBR = (s) => { if (!s) return "—"; const [a, m, d] = s.split("-"); return `${+d} ${MESES[+m - 1]}. ${a}`; };
const num = (n) => n.toLocaleString("pt-BR");
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const ic = (k, x, y, s, cor) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24">${ICONES[k].replaceAll("currentColor", cor)}</svg>`;

// ---------------- desenho ----------------
function desenhar(d) {
  const W = 1000, H = 640, GOLD = "#d4af37", GL = "#f5d27a", MUTED = "#a8a29e", WHITE = "#f5f5f5";
  const total = d.dias.reduce((s, [, n]) => s + n, 0);
  const sq = sequencias(d.dias);
  const out = [];

  // título
  out.push(`<text x="${W / 2}" y="62" text-anchor="middle" class="cz" font-size="30" letter-spacing="4" fill="url(#gold)">ESTATÍSTICAS DO GITHUB</text>
<rect x="${W / 2 - 170}" y="79.4" width="156" height="1.2" fill="url(#goldH)"/><rect x="${W / 2 + 14}" y="79.4" width="156" height="1.2" fill="url(#goldH)"/>
<path d="M${W / 2} 74 L${W / 2 + 6} 80 L${W / 2} 86 L${W / 2 - 6} 80 Z" fill="${GOLD}"/>`);

  // cartões principais
  const cards = [
    ["commit", "CONTRIBUIÇÕES", num(total), `${dataBR(d.criado)} – hoje`],
    ["fire", "SEQUÊNCIA ATUAL", `${sq.atual} ${sq.atual === 1 ? "dia" : "dias"}`, sq.atual ? `${dataBR(sq.atualIni)} – ${dataBR(sq.atualFim)}` : "comece hoje!"],
    ["trophy", "MAIOR SEQUÊNCIA", `${sq.maior} ${sq.maior === 1 ? "dia" : "dias"}`, sq.maior ? `${dataBR(sq.maiorIni)} – ${dataBR(sq.maiorFim)}` : "—"],
    ["repo", "REPOSITÓRIOS", num(d.repos), "públicos"],
  ];
  const cw = 212, gap = 17, x0 = (W - (4 * cw + 3 * gap)) / 2, cy = 112;
  cards.forEach(([k, rot, val, sub], i) => {
    const x = x0 + i * (cw + gap);
    const destaque = k === "fire";
    out.push(`<g class="pop" style="animation-delay:${i * 0.12}s">
<rect x="${x}" y="${cy}" width="${cw}" height="150" rx="16" fill="#121212" stroke="${GOLD}" stroke-opacity="${destaque ? 0.9 : 0.35}"/>
${destaque ? `<circle class="ringA" cx="${x + cw / 2}" cy="${cy + 44}" r="26" fill="none" stroke="url(#gold)" stroke-width="3" stroke-dasharray="164"/>` : `<circle cx="${x + cw / 2}" cy="${cy + 44}" r="26" fill="#1a1608" stroke="${GOLD}" stroke-opacity=".5"/>`}
<g class="${destaque ? "flame" : ""}">${ic(k, x + cw / 2 - 14, cy + 30, 28, destaque ? GL : GOLD)}</g>
<text x="${x + cw / 2}" y="${cy + 104}" text-anchor="middle" class="t800" font-size="28" fill="${destaque ? GL : WHITE}">${esc(val)}</text>
<text x="${x + cw / 2}" y="${cy + 124}" text-anchor="middle" class="t600" font-size="10.5" letter-spacing="1.6" fill="${GOLD}">${rot}</text>
<text x="${x + cw / 2}" y="${cy + 141}" text-anchor="middle" class="t400" font-size="10.5" fill="${MUTED}">${esc(sub)}</text></g>`);
  });

  // mini indicadores
  const pl = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;
  const minis = [["commit", pl(d.commitsAno, "commit", "commits"), "em 12 meses"], ["pr", pl(d.prsAno, "pull request", "pull requests"), ""],
                 ["people", pl(d.seguidores, "seguidor", "seguidores"), ""], ["star", pl(d.estrelas, "estrela", "estrelas"), "recebidas"]];
  minis.forEach(([k, t, s], i) => {
    const x = x0 + i * (cw + gap), y = cy + 166;
    out.push(`<rect x="${x}" y="${y}" width="${cw}" height="40" rx="20" fill="#0f0f0f" stroke="${GOLD}" stroke-opacity=".25"/>
${ic(k, x + 16, y + 11, 18, GOLD)}<text x="${x + 42}" y="${y + 25}" class="t600" font-size="12.5" fill="${WHITE}">${esc(t)} <tspan fill="${MUTED}" class="t400">${esc(s)}</tspan></text>`);
  });

  // linguagens
  const py = 346, ph = 260;
  const lx = x0, lw = 2 * cw + gap;
  out.push(`<rect x="${lx}" y="${py}" width="${lw}" height="${ph}" rx="16" fill="#121212" stroke="${GOLD}" stroke-opacity=".35"/>
${ic("code", lx + 20, py + 18, 22, GOLD)}<text x="${lx + 50}" y="${py + 36}" class="cz" font-size="16" letter-spacing="2" fill="url(#gold)">LINGUAGENS MAIS USADAS</text>`);
  const somaL = Object.values(d.langs).reduce((a, b) => a + b, 0) || 1;
  const top = Object.entries(d.langs).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const tons = ["#f5d27a", "#e0b341", "#c9982a", "#a87d1f", "#7f5e17"];
  if (!top.length) out.push(`<text x="${lx + lw / 2}" y="${py + 140}" text-anchor="middle" class="t400" font-size="13" fill="${MUTED}">Sem linguagens ainda</text>`);
  top.forEach(([nome, v], i) => {
    const pct = (v / somaL) * 100, y = py + 72 + i * 38, bw = lw - 40;
    out.push(`<text x="${lx + 20}" y="${y}" class="t600" font-size="13" fill="${WHITE}">${esc(nome)}</text>
<text x="${lx + lw - 20}" y="${y}" text-anchor="end" class="t600" font-size="12.5" fill="${GL}">${pct.toFixed(1).replace(".", ",")}%</text>
<rect x="${lx + 20}" y="${y + 8}" width="${bw}" height="8" rx="4" fill="#232323"/>
<rect class="grow" style="animation-delay:${0.3 + i * 0.12}s" x="${lx + 20}" y="${y + 8}" width="${Math.max(6, (bw * pct) / 100).toFixed(1)}" height="8" rx="4" fill="${tons[i]}"/>`);
  });

  // atividade (últimos 30 dias)
  const ax = lx + lw + gap, aw = lw;
  const ult = d.dias.slice(-30);
  const max = Math.max(1, ...ult.map(([, n]) => n));
  out.push(`<rect x="${ax}" y="${py}" width="${aw}" height="${ph}" rx="16" fill="#121212" stroke="${GOLD}" stroke-opacity=".35"/>
${ic("chart", ax + 20, py + 18, 22, GOLD)}<text x="${ax + 50}" y="${py + 36}" class="cz" font-size="16" letter-spacing="2" fill="url(#gold)">ATIVIDADE · 30 DIAS</text>`);
  const gx = ax + 40, gy = py + 70, gw = aw - 64, gh = 140;
  for (let k = 0; k <= 4; k++) {
    const y = gy + (gh * k) / 4;
    out.push(`<line x1="${gx}" y1="${y}" x2="${gx + gw}" y2="${y}" stroke="#2a2a2a" stroke-dasharray="3 4"/>`);
    out.push(`<text x="${gx - 8}" y="${y + 4}" text-anchor="end" class="t400" font-size="9.5" fill="${MUTED}">${Math.round(max * (1 - k / 4))}</text>`);
  }
  const pts = ult.map(([, n], i) => [gx + (gw * i) / Math.max(1, ult.length - 1), gy + gh - (gh * n) / max]);
  if (pts.length) {
    const linha = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    out.push(`<path d="${linha} L${pts.at(-1)[0].toFixed(1)} ${gy + gh} L${pts[0][0].toFixed(1)} ${gy + gh} Z" fill="url(#area)"/>
<path class="draw" d="${linha}" fill="none" stroke="url(#gold)" stroke-width="2.4" stroke-linejoin="round" pathLength="1000" stroke-dasharray="1000"/>`);
    pts.forEach(([x, y], i) => { if (ult[i][1] > 0) out.push(`<circle class="dot" style="animation-delay:${1 + i * 0.03}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${GL}"/>`); });
    [0, 10, 20, 29].filter((i) => i < ult.length).forEach((i) => {
      const [a, m, dd] = ult[i][0].split("-");
      out.push(`<text x="${pts[i][0].toFixed(1)}" y="${gy + gh + 22}" text-anchor="middle" class="t400" font-size="10" fill="${MUTED}">${dd}/${m}</text>`);
    });
  }

  const hoje = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  out.push(`<text x="${W / 2}" y="${H - 14}" text-anchor="middle" class="t400" font-size="10.5" fill="${MUTED}">Atualizado automaticamente em ${hoje}</text>`);

  const css = `@font-face{font-family:'Cinzel';font-weight:700;src:url(data:font/woff2;base64,${FONTES.cinzel700}) format('woff2')}
@font-face{font-family:'Montserrat';font-weight:400;src:url(data:font/woff2;base64,${FONTES.mont400}) format('woff2')}
@font-face{font-family:'Montserrat';font-weight:600;src:url(data:font/woff2;base64,${FONTES.mont600}) format('woff2')}
@font-face{font-family:'Montserrat';font-weight:800;src:url(data:font/woff2;base64,${FONTES.mont800}) format('woff2')}
.cz{font-family:'Cinzel',serif;font-weight:700}.t400{font-family:'Montserrat',sans-serif;font-weight:400}
.t600{font-family:'Montserrat',sans-serif;font-weight:600}.t800{font-family:'Montserrat',sans-serif;font-weight:800}
.pop{animation:pop .6s ease-out both}@keyframes pop{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}

.ringA{animation:ring 1.4s .4s ease-out both;transform-box:fill-box;transform-origin:center;rotate:-90deg}@keyframes ring{from{stroke-dashoffset:164}to{stroke-dashoffset:0}}
.flame{animation:flame 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes flame{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
.grow{animation:grow 1s ease-out both;transform-box:fill-box;transform-origin:left}@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.draw{animation:draw 2s .5s ease-out both}@keyframes draw{from{stroke-dashoffset:1000}to{stroke-dashoffset:0}}
.dot{animation:dot .4s ease-out both}@keyframes dot{from{opacity:0}to{opacity:1}}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<style>${css}</style>
<defs>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e29c"/><stop offset=".45" stop-color="#d4af37"/><stop offset=".75" stop-color="#f5d27a"/><stop offset="1" stop-color="#9a7420"/></linearGradient>
<linearGradient id="goldH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a7420" stop-opacity="0"/><stop offset=".35" stop-color="#d4af37"/><stop offset=".5" stop-color="#f9e29c"/><stop offset=".8" stop-color="#d4af37"/><stop offset="1" stop-color="#9a7420" stop-opacity="0"/></linearGradient>
<linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4af37" stop-opacity=".35"/><stop offset="1" stop-color="#d4af37" stop-opacity="0"/></linearGradient>
<radialGradient id="glow" cx=".5" cy="0" r=".8"><stop offset="0" stop-color="#d4af37" stop-opacity=".10"/><stop offset="1" stop-color="#d4af37" stop-opacity="0"/></radialGradient>
</defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="#0a0a0a"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="url(#glow)"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="none" stroke="url(#gold)" stroke-opacity=".55" stroke-width="1.5"/>
${out.join("\n")}
</svg>`;
}

// ---------------- dados de teste (MOCK=1) ----------------
function mock(query) {
  if (query.includes("followers")) return { user: { createdAt: "2026-03-24T12:00:00Z", followers: { totalCount: 2 },
    repositories: { totalCount: 6, nodes: [
      { stargazerCount: 1, languages: { edges: [{ size: 52000, node: { name: "HTML" } }, { size: 31000, node: { name: "CSS" } }, { size: 18000, node: { name: "JavaScript" } }] } },
      { stargazerCount: 0, languages: { edges: [{ size: 9000, node: { name: "Python" } }, { size: 4000, node: { name: "Java" } }] } }] },
    contributionsCollection: { totalCommitContributions: 391, totalPullRequestContributions: 4 } } };
  const days = []; const d = new Date("2026-03-24T00:00:00Z"); const end = new Date("2026-12-02T00:00:00Z");
  let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  while (d <= end) { days.push({ date: d.toISOString().slice(0, 10), contributionCount: rnd() < 0.45 ? 0 : Math.floor(rnd() * 9) }); d.setUTCDate(d.getUTCDate() + 1); }
  return { user: { contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: days }] } } } };
}

const dados = await coletar();
mkdirSync("profile", { recursive: true });
writeFileSync("profile/stats.svg", desenhar(dados));

// Banner da SHINNARE: copia o modelo trocando os contadores pelos números reais
const total = dados.dias.reduce((s, [, n]) => s + n, 0);
const modelo = readFileSync("assets/banner-modelo.svg", "utf8");
writeFileSync("profile/banner.svg", modelo.replaceAll("{{SEGUIDORES}}", num(dados.seguidores)).replaceAll("{{CONTRIBUICOES}}", num(total)));
console.log("profile/stats.svg gerado:", dados.dias.length, "dias,", Object.keys(dados.langs).length, "linguagens");
