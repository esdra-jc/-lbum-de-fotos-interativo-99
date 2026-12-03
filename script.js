/* ==========================================================
   ÁLBUM DIGITAL ROMÂNTICO — script.js
   1) EDITE A CONFIGURAÇÃO ABAIXO (textos padrão, lugares, etc.)
   2) Fotos: coloque em assets/fotos/<id>.jpg  (ex.: capa.jpg)
   3) Música padrão (opcional): assets/musicas/musica.mp3
   ========================================================== */
const CFG = {
  inicio: '', // opcional: data e hora em que vocês começaram, ex.: '2025-01-31T18:30' (também dá para definir na própria página, no botão 📅)
  paginas: [
    { k: 'carta',    n: 'Para você',               t: 'carta' },
    { k: 'hist',     n: 'Nossa história',          t: 'texto', txt: 'Escreva aqui a sua história.' },
    { k: 'cabine',   n: 'Cabine de fotos',         t: 'cabine' },
    { k: 'dic',      n: 'Dicionário do amor',      t: 'dic', itens: [['Amor', 'Uma palavra pequena para um sentimento imenso.'], ['Palavra 2', 'Significado 2'], ['Palavra 3', 'Significado 3']] },
    { k: 'porque',   n: 'Por que eu te amo',       t: 'cartoes', qtd: 6 },
    { k: 'retrato',  n: 'Nosso retrato',           t: 'retrato' },
    { k: 'musica',   n: 'Nossa música',            t: 'musica' },
    { k: 'luz',      n: 'Apague a luz',            t: 'luz' },
    { k: 'momentos', n: 'Todos os nossos momentos',t: 'mural', qtd: 6 },
    { k: 'galeria',  n: 'Galeria animada',        t: 'galeria' },
    { k: 'destinos', n: 'Onde já fomos e onde queremos ir', t: 'destinos', lugares: [['Já visitamos', 'Lugar 1', 'data'], ['Já visitamos', 'Lugar 2', 'data'], ['Queremos conhecer', 'Lugar 3', 'sonho']] },
    { k: 'fim',      n: 'Para sempre',             t: 'fim' },
    { k: 'pilar',    n: 'Pilar',                   t: 'pilar' }
  ]
};

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const load = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
let TX = load('album_textos'); // textos editados (ficam só neste navegador)
const E = (k, d, t = 'p') => `<${t} data-k="${k}">${TX[k] ?? d}</${t}>`; // texto editável
const P = (id, r = '4/5', c = '') => `<div class="slot ${c}" data-id="${id}" style="aspect-ratio:${r}"></div>`; // espaço de foto

/* ---------- IndexedDB para as fotos escolhidas no aparelho ---------- */
const DB = new Promise(res => { try { const q = indexedDB.open('album', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onsuccess = () => res(q.result); q.onerror = () => res(null); } catch (e) { res(null); } });
const idb = async (m, k, v) => { const d = await DB; if (!d) return; return new Promise(r => { const s = d.transaction('f', m === 'get' ? 'readonly' : 'readwrite').objectStore('f'); const q = m === 'get' ? s.get(k) : s.put(v, k); q.onsuccess = () => r(q.result); q.onerror = () => r(); }); };
const PH = id => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="100%" height="100%" fill="#4a0f1c"/><text x="50%" y="47%" fill="#d9b36c" font-size="24" text-anchor="middle" font-family="serif">${id}</text><text x="50%" y="55%" fill="#d9b36c" font-size="14" text-anchor="middle" font-family="serif">coloque em assets/fotos/${id}.jpg</text></svg>`);
async function fill(s) {
  const id = s.dataset.id, b = await idb('get', id), i = new Image();
  i.alt = id; i.decoding = 'async'; i.onerror = () => { i.onerror = null; i.src = PH(id); };
  i.src = b ? URL.createObjectURL(b) : `assets/fotos/${id}.jpg`;
  s.innerHTML = ''; s.append(i);
}

/* ---------- modelos de página ---------- */
let n = 0; const ph = () => P('cabine-' + String(++n).padStart(2, '0'), '1/1');

const R = {
  carta: () => `<div class="paper">${E('carta_t', 'Meu amor,', 'h2')}${E('carta', 'Escreva aqui a sua declaração. Toque em ✎ para editar.')}</div>${P('carta', '1/1', 'pol')}`,
  texto: p => E(p.k + '_t', p.n, 'h2') + E(p.k, p.txt),
  cabine: () => `<h2>Cabine de fotos</h2><div class="booth" id="booth"><div class="flash" id="flash"></div>
    <div class="marquee"><span>CABINE DE FOTOS</span>${E('cab_s', 'a preço de um sorriso', 'small')}</div>
    <div class="prints"><div class="print" style="--r:-3deg;--dl:.3s">${P('cabine-01', '4/5')}</div><div class="print" style="--r:2.5deg;--dl:.7s">${P('cabine-02', '4/5')}</div></div>
    <div class="inside"><div class="cur l"></div><div class="cur r"></div>
      <div class="row strip">${[3, 4, 5, 6].map(i => P('cabine-0' + i, '4/3')).join('')}</div>
      <div class="collage">${P('cabine-07', '1/1')}${P('cabine-08', '1/1')}${P('cabine-09', '1/1')}</div>
      <div class="row">${P('cabine-10', '1/1', 'pol')}</div>
      <div class="vint">${P('cabine-11', '4/5')}</div>
    </div>${E('cab_leg', 'Os nossos melhores momentos', 'p')}<button class="btn" id="foto">📸 Tirar fotos</button></div>`,
  dic: p => `<div class="library"><div class="shelfL"></div><div class="shelfR"></div><div class="arch"><i class="moon2"></i></div><div class="lampg"><i></i></div>
    ${[0, 1, 2, 3, 4, 5].map(i => `<span class="dust" style="left:${58 + i * 6}%;--d:${-i * 1.2}s"></span>`).join('')}</div>
    <small>O dicionário do amor</small>${E('dic_t', 'Está no dicionário', 'h2')}${E('dic_h', 'passe a lupa nas palavras', 'small')}
    <div class="open-book" id="dicb"><div class="lp">${[1, 2, 3, 4].map(i => P('dic-0' + i, '1/1')).join('')}</div>
    <dl class="rp">${p.itens.map((x, i) => `<div class="ent"><dt data-k="dw${i}">${TX['dw' + i] ?? x[0]}</dt><dd data-k="dd${i}">${TX['dd' + i] ?? x[1]}</dd></div>`).join('')}</dl><span class="lupa idle" id="lupa">🔍</span></div>
    <div class="desk"><i class="rose">🌹</i></div>`,
  cartoes: p => `${E('porq_t', p.n, 'h2')}<small class="hint">toque no pote para tirar um bilhete</small>
    <div class="room2"><div class="win2"><i class="sun2"></i><div class="skyline"></div></div><div class="curt cl"></div><div class="curt cr"></div>
      <div class="dresser"><div class="drawers"><i></i><i></i></div></div>
      <div class="jarx" id="jar"><div class="glass">${['#ffd0d8', '#fff3a8', '#bfe3ff', '#d6f5c9', '#f5c9ee', '#ffd9a8', '#ffb8a8', '#c8e8ff'].map((c, i) => `<i style="--x:${6 + (i * 29) % 62}px;--y:${4 + (i * 17) % 44}px;--c:${c};--r:${(i * 47) % 70 - 35}deg"></i>`).join('')}</div><span class="knob"></span></div></div>
    <small class="hint">todos os motivos</small>
    <div class="cards">${Array.from({ length: p.qtd }, (_, i) => E('mot' + i, 'Motivo ' + (i + 1), 'div').replace('<div', '<div class="card"')).join('')}</div>`,
  retrato: () => `${E('ret_t', 'Nosso retrato', 'h2')}
    <div class="gallery" id="gal"><div class="beam"></div>
      <div class="pinned">${P('retrato-02', '1/1')}<i class="pin"></i></div>
      <div class="plq">${E('ret_p', 'Nosso retrato', 'span')}</div>
      <div class="hang"><i class="str"></i>${P('retrato-03', '4/5')}</div>
      <div class="frameM" id="frameM">${P('retrato', '4/3')}<div class="pz" id="pz"></div></div>
      <div class="easel2"><b class="ledge"></b><i class="leg l1"></i><i class="leg l2"></i><i class="leg l3"></i></div>
      <div class="floor"></div></div>
    <button class="btn" id="puz">🧩 Montar o quebra-cabeça</button>`,
  musica: () => `<div class="nightbox"><h2>Nossa música</h2>
    <div class="nscene" id="nscene"><div class="stars3"></div><div class="moonB"></div>
      <div class="bldg"><div class="arch2"><div class="curtL"></div><div class="curtR"></div>${P('janela', '4/5')}</div><div class="flw">🌸 🌼 🌷</div><div class="balc"><i></i><i></i><i></i><i></i><i></i></div></div>
      <div class="lampost2"></div>
      <div class="boardS"><small>tocando agora</small><b id="mnome2">Escolha a música</b><div class="eq"><i></i><i></i><i></i><i></i></div></div>
      <svg class="bear" viewBox="0 0 120 130"><g><circle cx="30" cy="22" r="14" fill="#222"/><circle cx="90" cy="22" r="14" fill="#222"/><circle cx="60" cy="48" r="34" fill="#fff"/><circle cx="46" cy="44" r="8" fill="#222"/><circle cx="74" cy="44" r="8" fill="#222"/><circle cx="46" cy="44" r="3" fill="#fff"/><circle cx="74" cy="44" r="3" fill="#fff"/><ellipse cx="60" cy="58" rx="6" ry="4" fill="#222"/><ellipse cx="60" cy="100" rx="34" ry="30" fill="#fff"/><path d="M64 106L104 68" stroke="#6a3a1a" stroke-width="6" stroke-linecap="round"/><ellipse cx="60" cy="108" rx="20" ry="13" fill="#b06a30" transform="rotate(-20 60 108)"/><circle cx="30" cy="92" r="11" fill="#222"/><circle class="arm" cx="78" cy="106" r="11" fill="#222"/></g></svg>${['♪', '♫', '♪'].map((n, i) => `<span class="note" style="--d:${i * 1.3}s;--x:${(i - 1) * 40}px">${n}</span>`).join('')}
      <div class="wall"></div><div class="skyline" style="height:34px;background:#120a28"></div></div>
    <div class="player"><b id="mnome">Nenhuma música escolhida</b><label class="btn">Escolher MP3 do celular<input id="mfile" type="file" accept="audio/*" hidden></label>
    <button id="mplay">▶ Tocar</button><input id="mprog" type="range" min="0" max="100" value="0"><small id="mtempo">0:00 / 0:00</small>
    <input id="mvol" type="range" min="0" max="1" step=".05" value=".8" aria-label="Volume"></div></div>`,
  luz: () => `${E('luz_t', 'Apague a luz...', 'h2')}
    <div class="lz" id="room"><div class="lz-wall"></div>
      <div class="lz-win"><i class="lz-moon"></i></div>
      <div class="lz-stars"></div>
      <svg class="lz-heart" viewBox="0 0 100 90"><path pathLength="300" d="M50 85C10 55 0 30 15 15 30 2 45 12 50 25 55 12 70 2 85 15 100 30 90 55 50 85Z"/><path class="dots" pathLength="200" d="M50 85C10 55 0 30 15 15 30 2 45 12 50 25 55 12 70 2 85 15 100 30 90 55 50 85Z"/></svg>
      <div class="lz-ph a">${P('luz-01', '1/1')}</div><div class="lz-ph b">${P('luz-02', '1/1')}</div><div class="lz-ph c">${P('luz-03', '4/5')}</div>
      <div class="lz-msg">${E('luz_m', 'Todos os caminhos levam a você.', 'p')}</div>
      <div class="lz-note n1">${E('luz_n1', 'Escreva aqui uma lembrança.', 'p')}</div><div class="lz-note n2">${E('luz_n2', 'E mais uma.', 'p')}</div>
      <div class="lz-lamp"><i class="cone"></i><i class="shade2"></i><i class="stem"></i><i class="base"></i></div>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<span class="ff" style="--x:${8 + i * 12}%;--y:${14 + (i * 37) % 70}%;animation-delay:${-i}s"></span>`).join('')}
      <div class="lz-dim"></div><button class="lz-sw" id="sw" aria-label="Interruptor"><i></i></button></div>
    <button class="btn" id="lbtn">💡 Apagar a luz</button>`,
  mural: p => `${E('mom_t', p.n, 'h2')}<small class="hint">toque numa foto para ver maior</small>
    <div class="board" id="board"><div class="fairy"></div><div class="sweep"></div><svg class="thr" id="thr"></svg>
    ${Array.from({ length: p.qtd }, (_, i) => { const t = i % 6; return `<figure class="mem t${t}" style="--r:${[-2.5, 2, -1.5, 3, -3, 1.5][t]}deg;--dl:${.2 + i * .15}s"><i class="pn"></i>${P('memoria-' + String(i + 1).padStart(2, '0'), ['1/1', '4/5', '1/1', '4/3', '3/4', '1/1'][t])}${E('leg' + i, 'Legenda', 'figcaption')}${E('dt' + i, 'data', 'span').replace('<span', '<span class="tag"')}</figure>`; }).join('')}
    </div>`,
  destinos: p => `${E('dest_t', 'Onde já fomos, pra onde vamos', 'h2')}<small class="hint">toque numa placa para ver o cartão-postal</small>
    <div class="sky2" id="sky2" style="height:${96 + p.lugares.length * 52}px"><div class="cloud" style="top:16px;background:#fffa"></div><div class="cloud" style="top:64px;animation-delay:-9s"></div><div class="cloud" style="top:110px;animation-delay:-16s"></div>
      <div class="balloon2"><i class="env"></i><u class="bsk"></u></div>
      <div class="post2" id="post2">${p.lugares.map((l, i) => `<div role="button" tabindex="0" class="arrow ${i % 2 ? 'r' : 'l'} ${/^já/i.test(l[0]) ? 'pst' : 'nxt'}${i ? '' : ' on'}" data-i="${i}" style="top:${44 + i * 52}px;animation-delay:${-i}s">${E('lug' + i, l[1], 'span')}<small>${l[0]}</small></div>`).join('')}</div></div>
    <div class="cards2" id="cards2">${p.lugares.map((l, i) => `<div class="pcard${i ? '' : ' on'}" data-i="${i}"><div class="pface">
      <div class="pfront">${P('viagem-0' + (i + 1), '4/3')}<span class="stamp">★</span><span class="pm">${l[0].split(' ')[0]}</span><div class="pcap">${E('pt' + i, l[1], 'b')}${E('ld' + i, l[2], 'span')}</div></div>
      <div class="pback"><div class="pmsg">${E('lm' + i, 'Escreva aqui uma mensagem sobre este lugar.', 'p')}</div><span class="stamp">★</span></div></div>
      <button type="button" class="virar">↻ virar</button></div>`).join('')}</div>`,
  galeria: () => `${E('gal_t', 'Galeria animada', 'h2')}<small class="hint">arraste o cubo · deslize o carrossel</small>
    <div class="cubewrap" id="cubewrap"><div class="cube" id="cube">${['f', 'b', 'r', 'l', 't', 'u'].map((f, i) => `<div class="cf ${f}">${P('cubo-0' + (i + 1), '1/1')}</div>`).join('')}</div></div>
    <div class="car" id="car"><div class="ring" id="ring">${[1, 2, 3, 4, 5, 6].map((n, i) => `<div class="ci" style="--i:${i}">${P('memoria-0' + n, '4/5')}</div>`).join('')}</div></div>
    <div class="carbtns"><button class="btn" id="cprev" aria-label="Anterior">‹</button><button class="btn" id="cnext" aria-label="Próxima">›</button></div>
    <div class="album" id="album">${[1, 2, 3, 4].map(i => `<div class="ph${i === 1 ? ' on' : ''}">${P('album-0' + i, '4/3')}</div>`).join('')}<div class="albcap">${E('alb_c', 'Nosso álbum animado', 'span')}</div></div>`,
  pilar: () => `${E('pilar_t', 'Pilar', 'h2')}<small class="hint">faça carinho · os olhinhos seguem o seu dedo</small>
    <div class="dogwrap" id="dogwrap"><div class="rays"></div><div class="cloud" style="top:200px;background:#fffa"></div><div class="cloud" style="top:150px;animation-delay:-12s"></div>
      <svg id="dog" viewBox="0 0 240 270"><defs><filter id="glow" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <ellipse cx="120" cy="258" rx="62" ry="8" fill="#0006"/>
      <path class="tail" d="M168 210C198 204 214 176 204 150" stroke="#f1e6dc" stroke-width="10" stroke-linecap="round" fill="none"/>
      <g class="dbody"><ellipse cx="120" cy="196" rx="52" ry="52" fill="#fbf8f4"/><ellipse cx="100" cy="214" rx="20" ry="15" fill="#f2c4c0" opacity=".85"/><ellipse cx="146" cy="190" rx="13" ry="18" fill="#f2c4c0" opacity=".7"/>
        <rect x="86" y="214" width="24" height="42" rx="12" fill="#fbf8f4"/><rect x="130" y="214" width="24" height="42" rx="12" fill="#fbf8f4"/>
        <ellipse cx="98" cy="254" rx="16" ry="7" fill="#fff"/><ellipse cx="142" cy="254" rx="16" ry="7" fill="#fff"/>
        <circle cx="92" cy="254" r="1.8" fill="#e9a9a9"/><circle cx="98" cy="256" r="1.8" fill="#e9a9a9"/><circle cx="104" cy="254" r="1.8" fill="#e9a9a9"/><circle cx="136" cy="254" r="1.8" fill="#e9a9a9"/><circle cx="142" cy="256" r="1.8" fill="#e9a9a9"/><circle cx="148" cy="254" r="1.8" fill="#e9a9a9"/></g>
      <path d="M84 150Q120 172 156 150" stroke="#e8606f" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M120 172c-9-7-9-16 0-12 9-4 9 5 0 12z" fill="#e8606f"/>
      <g class="dhead"><path d="M80 82C56 78 46 112 58 134 72 138 88 118 88 96Z" fill="#efe4da"/><path d="M158 80C172 50 192 62 186 100 180 110 164 106 158 92Z" fill="#f4ebe2"/><path d="M164 84C172 68 182 72 180 94 174 98 168 96 164 88Z" fill="#f2c4c0"/>
        <circle cx="120" cy="106" r="46" fill="#fbf8f4"/><ellipse cx="96" cy="82" rx="15" ry="9" fill="#f2c4c0" opacity=".85"/><ellipse cx="146" cy="92" rx="9" ry="6" fill="#f2c4c0" opacity=".7"/><ellipse cx="120" cy="124" rx="25" ry="19" fill="#fff"/>
        <path d="M108 62q-4-12 2-16M120 60q0-13 6-15M130 63q5-9 12-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
        <g class="eye"><circle cx="102" cy="104" r="9" fill="#fff"/><circle class="pup" cx="102" cy="104" r="5.5" fill="#2a1a1a"/><circle cx="104" cy="102" r="1.8" fill="#fff"/></g>
        <g class="eye"><circle cx="138" cy="104" r="9" fill="#fff"/><circle class="pup" cx="138" cy="104" r="5.5" fill="#2a1a1a"/><circle cx="140" cy="102" r="1.8" fill="#fff"/></g>
        <ellipse cx="120" cy="116" rx="7.5" ry="5.5" fill="#3a2424"/><ellipse cx="118" cy="114" rx="2" ry="1.2" fill="#fff" opacity=".7"/>
        <path d="M120 121v6M120 127c-6 7-14 5-17-1M120 127c6 7 14 5 17-1" stroke="#3a2424" stroke-width="2" fill="none" stroke-linecap="round"/><path class="tongue" d="M113 131q7 14 14 0z" fill="#f08a9a"/>
        <ellipse class="halo" cx="120" cy="48" rx="34" ry="9" fill="none" stroke="#ffe08a" stroke-width="5" filter="url(#glow)"/></g></svg><div class="bubble" id="bubble">Au au! ❤</div></div>
    ${E('pilar_m', 'Escreva aqui uma mensagem sobre a Pilar.')}<div class="pilarfoto">${P('pilar', '1/1', 'pol')}</div><div class="fbtns"><button class="btn" id="fechar">Fechar o livro</button><button class="btn ghost" id="reler">↺ Ler de novo</button></div>`,
  fim: () => `<div class="back"><i class="cn c1">❖</i><i class="cn c2">❖</i><i class="cn c3">❖</i><i class="cn c4">❖</i>
    <svg class="flor" viewBox="0 0 160 24"><path d="M4 12h52M104 12h52"/><path d="M56 12c8-14 18-14 24 0 6-14 16-14 24 0"/><circle cx="80" cy="12" r="2.5"/></svg>
    ${E('fim_t', 'PARA SEMPRE', 'small').replace('<small', '<small class="para"')}
    ${E('fim_m', 'Escreva aqui a sua mensagem final.', 'p').replace('<p', '<p class="fmsg"')}
    <div class="heartb">❤</div>${E('fim_a', 'Feito com amor', 'small')}
    ${Array.from({ length: 10 }, (_, i) => `<span class="sp" style="left:${(i * 37 + 8) % 92}%;top:${(i * 53 + 6) % 92}%;animation-delay:${-i * .5}s">✦</span>`).join('')}</div>`
};

/* ---------- montagem do livro ---------- */
const pages = [{ k: 'sum', n: 'Sumário', t: 'sum' }, ...CFG.paginas];
let cur = 0, edit = false;
$('#pages').innerHTML = pages.map(p => `<article class="pg fut" data-t="${p.t}"><div class="in">${p.t === 'sum'
  ? `<i class="ribbon"></i>${E('sum_c','O álbum de Yasmin','small')}<h2>Sumário</h2><ul class="toc"><li data-go="-1"><span>Capa</span><b>1</b></li>${pages.map((q, i) => i ? `<li data-go="${i}"><span>${q.n}</span><b>${i + 2}</b></li>` : '').join('')}</ul><div class="orn">✦ ❦ ✦</div><button type="button" class="btn ghost" id="fxb"></button>`
  : R[p.t](p)}</div></article>`).join('');
$$('.slot').forEach(fill);

function go(i) {
  cur = Math.max(0, Math.min(pages.length - 1, i));
  $$('.pg').forEach((el, j) => el.className = 'pg ' + (j < cur ? 'past' : j > cur ? 'fut' : ''));
  $('#pg').textContent = `Página ${cur + 2} de ${pages.length + 1}`;
  $('#bar').style.width = ((cur + 1) / pages.length * 100) + '%';
  const b = $('.booth'); if (b) { b.classList.remove('open'); if (pages[cur].t === 'cabine') setTimeout(() => b.classList.add('open'), 300); }
}
$('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1); $('#toc').onclick = () => go(0);
$$('[data-go]').forEach(li => li.onclick = () => +li.dataset.go < 0 ? closeBook() : go(+li.dataset.go));

/* ---------- capa e fechamento ---------- */
const cover = $('#cover');
cover.onclick = () => { cover.classList.add('open'); $('#book').hidden = false; go(0); };
function closeBook() { cover.classList.remove('open'); $('#book').hidden = true; }
$('#fechar').onclick = closeBook;

/* (Apague a luz: ver CENA 8 no final do arquivo) */

/* ---------- música (continua tocando entre páginas) ---------- */
const aud = $('#aud'), fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
$('#mfile').onchange = e => { const f = e.target.files[0]; if (!f) return; aud.src = URL.createObjectURL(f); $('#mnome').textContent = $('#mnome2').textContent = f.name.replace(/\.[^.]+$/, ''); aud.play().catch(() => { }); };
$('#mplay').onclick = () => { if (!aud.src) aud.src = 'assets/musicas/musica.mp3'; aud.paused ? aud.play().catch(() => { $('#mnome').textContent = 'Escolha um MP3'; }) : aud.pause(); };
aud.onplay = () => $('#mplay').textContent = '⏸ Pausar'; aud.onpause = () => $('#mplay').textContent = '▶ Tocar';
aud.ontimeupdate = () => { $('#mprog').value = aud.duration ? aud.currentTime / aud.duration * 100 : 0; $('#mtempo').textContent = fmt(aud.currentTime) + ' / ' + fmt(aud.duration); };
$('#mprog').oninput = e => { if (aud.duration) aud.currentTime = e.target.value / 100 * aud.duration; };
$('#mvol').oninput = e => aud.volume = e.target.value; aud.volume = .8;

/* ---------- modo edição (✎): textos e fotos ficam salvos SÓ neste navegador/aparelho ---------- */
$('#edit').onclick = () => {
  edit = !edit; document.body.classList.toggle('edit', edit);
  $$('[data-k]').forEach(el => el.contentEditable = edit);
  if (edit) alert('Modo edição: toque nos textos para editar e nas fotos para trocar.\nAtenção: o que você salva fica apenas neste navegador e NÃO é enviado para outros aparelhos. Para todos verem, coloque as fotos na pasta assets/fotos e os textos em script.js, e publique de novo.');
};
document.addEventListener('input', e => { const k = e.target.dataset?.k; if (k && edit) { TX[k] = e.target.innerHTML; try { localStorage.setItem('album_textos', JSON.stringify(TX)); } catch (x) { } } });
document.addEventListener('click', e => {
  const s = e.target.closest('.slot'); if (!s || !edit) return;
  const inp = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; const u = URL.createObjectURL(f), m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div><img src="${u}"><br><button class="btn" id="ok">Usar esta foto</button><button class="btn" id="no">Cancelar</button></div>`; document.body.append(m);
    $('#no', m).onclick = () => m.remove(); $('#ok', m).onclick = async () => { await idb('put', s.dataset.id, f); fill(s); m.remove(); }; };
  inp.click();
});

/* ---------- partículas douradas (leves) ---------- */
(() => {
  const c = $('#fx'), x = c.getContext('2d'); let W, H; const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; rs(); addEventListener('resize', rs);
  const ps = Array.from({ length: 35 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .4, v: Math.random() * .4 + .1 }));
  (function t() { if (document.body.classList.contains('calm')) return requestAnimationFrame(t); x.clearRect(0, 0, W, H); ps.forEach(p => { p.y -= p.v; if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; } x.fillStyle = 'rgba(217,179,108,.6)'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }); requestAnimationFrame(t); })(); })();

/* ---------- pétalas/corações caindo (leve: só 12 elementos) ---------- */
(() => {
  for (let i = 0; i < 12; i++) { const p = document.createElement('span'); p.className = 'petal'; p.textContent = ['❀', '♥', '✿'][i % 3];
    p.style.cssText = `left:${Math.random() * 100}vw;font-size:${10 + Math.random() * 12}px;color:${i % 2 ? '#e8a0b0' : '#d9b36c'};animation-duration:${9 + Math.random() * 8}s;animation-delay:${-Math.random() * 14}s;--dx:${(Math.random() - .5) * 120}px`;
    document.body.append(p); } })();

/* ==========================================================
   CENÁRIOS ANIMADOS (relógio, lua, ursinho, pote, coração...)
   ========================================================== */
(() => {
  $$('.pg').forEach((el, i) => el.dataset.page = pages[i].k);
  const pg = k => $$('.pg')[pages.findIndex(p => p.k === k)];
  const add = (k, h, where = 'afterbegin') => { const el = pg(k); if (el) $('.in', el).insertAdjacentHTML(where, h); };
  const tx = (k, d) => `<b data-k="${k}">${TX[k] ?? d}</b>`;
  $$('.toc li').forEach((li, i) => li.style.setProperty('--i', i));

  // Sumário: capítulos entram em sequência (CSS) | História: relógio + contador de dias
  // CENA 2 — Torre do relógio ao entardecer: relógio com a hora real + contador (dias · horas · min · seg) desde a data que você definir
  const getInicio = () => { let v = ''; try { v = localStorage.getItem('album_inicio') || ''; } catch (e) { } v = v || CFG.inicio || ''; if (!v) return null; const d = new Date(v.length === 10 ? v + 'T00:00' : v); return isNaN(d) ? null : d; };
  add('hist', `<div class="tower-scene"><div class="sun"></div>
    <div class="cloud" style="top:30px;background:#ffd9c8aa"></div><div class="cloud" style="top:80px;animation-delay:-11s;background:#ffd9c8aa"></div>
    ${[0, 1, 2].map(i => `<span class="bird" style="--y:${20 + i * 24}px;--d:${-i * 4}s"></span>`).join('')}
    <div class="tower"><div class="roof"></div><div class="face"><i class="h"></i><i class="m"></i><i class="s"></i></div><div class="plate" id="plate">JUNTOS HÁ</div>
    <div class="cnt dayscnt" id="cd"></div><div class="cl2">dias</div>
    <div class="cntrow"><div class="cnt" id="ch"></div><i class="sep">:</i><div class="cnt" id="cm"></div><i class="sep">:</i><div class="cnt" id="cs"></div></div><div class="cl2">horas · min · seg</div></div><div class="skyline"></div></div>
    <small id="desde"></small><button type="button" class="btn ghost" id="setdate">📅 Definir data e hora de início</button>`);
  const p2 = n => String(n).padStart(2, '0');
  const setD = (el, str) => { while (el.children.length < str.length) el.append(document.createElement('b')); while (el.children.length > str.length) el.lastChild.remove();
    [...el.children].forEach((b, i) => { if (b.textContent !== str[i]) { b.textContent = str[i]; b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); } }); };
  let histOn = false, t0 = 0;
  const tick = () => {
    const now = new Date(), h = now.getHours(), m = now.getMinutes(), sec = now.getSeconds();
    $('.face .h').style.transform = `rotate(${(h % 12) * 30 + m * .5}deg)`; $('.face .m').style.transform = `rotate(${m * 6 + sec * .1}deg)`; $('.face .s').style.transform = `rotate(${sec * 6}deg)`;
    const st = getInicio(); let v = [0, 0, 0, 0];
    if (st) { const ms = Math.max(0, now - st); v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60]; }
    const k = Math.min(1, (performance.now() - t0) / 2400); if (k < 1) v = v.map(x => Math.round(x * k));
    setD($('#cd'), String(v[0]).padStart(3, '0')); setD($('#ch'), p2(v[1])); setD($('#cm'), p2(v[2])); setD($('#cs'), p2(v[3])); return k;
  };
  const loop = () => { if (!histOn) return; const k = tick(); setTimeout(loop, k < 1 ? 60 : 1000); };
  const onHist = on => { if (on && !histOn) { histOn = true; t0 = performance.now(); loop(); } if (!on) histOn = false; };
  const showDesde = () => { const st = getInicio(); $('#desde').textContent = st ? 'desde ' + st.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + p2(st.getHours()) + ':' + p2(st.getMinutes()) : 'toque no botão para definir o dia e a hora'; };
  const openDate = () => {
    const st = getInicio(), v = st ? `${st.getFullYear()}-${p2(st.getMonth() + 1)}-${p2(st.getDate())}T${p2(st.getHours())}:${p2(st.getMinutes())}` : '', o = document.createElement('div'); o.className = 'modal';
    o.innerHTML = `<div class="datebox"><b>Quando vocês começaram?</b><small>escolha o dia e a hora</small><input type="datetime-local" id="dtin" value="${v}"><div><button class="btn" id="dsave">Salvar</button> <button class="btn ghost" id="dcancel">Cancelar</button></div></div>`;
    document.body.append(o); $('#dcancel', o).onclick = () => o.remove();
    $('#dsave', o).onclick = () => { const val = $('#dtin', o).value; try { val ? localStorage.setItem('album_inicio', val) : localStorage.removeItem('album_inicio'); } catch (e) { } showDesde(); t0 = performance.now(); tick(); o.remove(); };
  };
  $('#setdate').onclick = openDate; $('#plate').onclick = openDate; showDesde(); tick();

  // Dicionário: abajur e lupa







  // Contador roda ao chegar na página; fechar o livro com animação
  const _go = go; go = function (i) { _go(i); onHist(pages[cur].k === 'hist'); };
  closeBook = function () { const b = $('#book'); cover.classList.remove('open'); b.classList.add('closing'); setTimeout(() => { b.hidden = true; b.classList.remove('closing'); }, 900); };
  $('#fechar').onclick = closeBook;
})();

/* ---------- CENA 3 — botão "Tirar fotos": flash, cortina fecha e abre, fotos saem de novo ---------- */
(() => {
  const btn = $('#foto'), fl = $('#flash'), bo = $('#booth'); if (!btn) return;
  btn.onclick = () => { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); bo.classList.remove('open'); setTimeout(() => bo.classList.add('open'), 4000); };
})();

/* ---------- CENA 4 — Dicionário: arraste a lupa sobre as palavras para revelar os significados ---------- */
(() => {
  const b = $('#dicb'), l = $('#lupa'); if (!b || !l) return;
  const lit = () => { const r = l.getBoundingClientRect(), cx = r.left + r.width * .35, cy = r.top + r.height * .35;
    $$('.ent', b).forEach(e => { const q = e.getBoundingClientRect(); e.classList.toggle('lit', cx > q.left && cx < q.right && cy > q.top - 8 && cy < q.bottom + 8); }); };
  const mv = e => { const q = b.getBoundingClientRect(); l.style.left = Math.max(0, Math.min(q.width - 40, e.clientX - q.left - 20)) + 'px'; l.style.top = Math.max(0, Math.min(q.height - 40, e.clientY - q.top - 20)) + 'px'; lit(); };
  l.onpointerdown = e => { l.classList.remove('idle'); l.setPointerCapture(e.pointerId); l.onpointermove = mv; mv(e); };
  l.onpointerup = () => l.onpointermove = null;
  ['touchstart', 'touchend'].forEach(t => l.addEventListener(t, e => e.stopPropagation(), { passive: true })); // não vira a página ao arrastar a lupa
  $$('.ent', b).forEach(e => e.onclick = () => e.classList.toggle('lit'));
  setInterval(() => { if (l.classList.contains('idle')) lit(); }, 400);
})();

/* ---------- CENA 5 — toque no pote: um bilhete sai e se abre com um motivo (sem repetir até acabarem) ---------- */
(() => {
  const jar = $('#jar'); if (!jar) return; let ord = [];
  jar.onclick = () => {
    if (edit) return; const cs = $$('.cards .card'); if (!cs.length) return;
    if (!ord.length) ord = cs.map((_, i) => i).sort(() => Math.random() - .5);
    const i = ord.pop(), m = document.createElement('div'); m.className = 'modal notepop';
    m.innerHTML = `<div class="notecard"><small>bilhete ${cs.length - ord.length} de ${cs.length}</small><p>${cs[i].innerHTML}</p><button class="btn" id="n1">Outro bilhete</button><button class="btn" id="n2">Fechar</button></div>`;
    document.body.append(m); $('#n2', m).onclick = () => m.remove(); $('#n1', m).onclick = () => { m.remove(); jar.onclick(); }; m.onclick = e => { if (e.target === m) m.remove(); };
  };
})();

/* ---------- CENA 6 — Retrato: o quebra-cabeça se monta sozinho ao chegar na página (e no botão) ---------- */
(() => {
  const f = $('#frameM'), pz = $('#pz'), btn = $('#puz'); if (!f) return;
  const run = () => {
    const img = $('.slot img', f); if (!img) return;
    const W = pz.offsetWidth, H = pz.offsetHeight, w = W / 3, h = H / 2, pcs = [];
    pz.innerHTML = ''; img.style.opacity = 0;
    for (let i = 0; i < 6; i++) {
      const c = i % 3, r = Math.floor(i / 3), d = document.createElement('i'); d.className = 'pc';
      d.style.cssText = `left:${c * w}px;top:${r * h}px;width:${w}px;height:${h}px;opacity:0;transform:translate(${(Math.random() - .5) * 280}px,${160 + Math.random() * 120}px) rotate(${(Math.random() - .5) * 140}deg)`;
      d.innerHTML = `<img src="${img.src}" alt="" style="left:${-c * w}px;top:${-r * h}px;width:${W}px;height:${H}px">`;
      pz.append(d); pcs.push(d);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => pcs.forEach((d, i) => { d.style.transition = `transform 2s cubic-bezier(.2,.8,.2,1) ${i * .3}s,opacity .6s ${i * .3}s`; d.style.opacity = 1; d.style.transform = 'none'; })));
    setTimeout(() => { img.style.opacity = 1; pz.innerHTML = ''; f.classList.remove('shine'); void f.offsetWidth; f.classList.add('shine'); }, 2000 + 6 * 300 + 300);
  };
  btn.onclick = run;
  const _g = go; go = function (i) { _g(i); if (pages[cur].k === 'retrato') setTimeout(run, 500); };
})();

/* ---------- CENA 7 — Música: cena reage ao tocar (equalizador, notas, ursinho) + botão ♫ na barra ---------- */
(() => {
  const sc = $('#nscene'), mini = $('#mini'), mus = pages.findIndex(p => p.k === 'musica');
  const on = v => { sc && sc.classList.toggle('on', v); mini && mini.classList.toggle('playing', v); };
  aud.addEventListener('play', () => on(true)); aud.addEventListener('pause', () => on(false));
  if (mini) mini.onclick = () => { if (!aud.src) return go(mus); aud.paused ? aud.play().catch(() => { }) : aud.pause(); };
})();

/* ---------- CENA 8 — Apague a luz: interruptor (ou botão) apaga devagar; fotos acendem, coração de luzinhas se desenha ---------- */
(() => {
  const room = $('#room'), btn = $('#lbtn'), sw = $('#sw'); if (!room) return;
  const click = () => { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 1800; g.gain.value = .05; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + .04); setTimeout(() => a.close(), 200); } catch (e) { } };
  const tg = v => { room.classList.toggle('dark', v); btn.textContent = room.classList.contains('dark') ? '💡 Acender a luz' : '💡 Apagar a luz'; click(); };
  btn.onclick = sw.onclick = () => tg();
  const _g = go; go = function (i) { _g(i); if (pages[cur].k !== 'luz' && room.classList.contains('dark')) { room.classList.remove('dark'); btn.textContent = '💡 Apagar a luz'; } };
})();

/* ---------- CENA 9 — Mural: fios ligando as lembranças (se desenham ao entrar) e foto ampliada ao tocar ---------- */
(() => {
  const b = $('#board'), svg = $('#thr'); if (!b) return;
  const draw = () => {
    const W = b.offsetWidth, H = b.offsetHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    const pts = $$('.mem', b).map(m => { const p = $('.pn', m); return [m.offsetLeft + p.offsetLeft + p.offsetWidth / 2, m.offsetTop + p.offsetTop + p.offsetHeight / 2]; });
    svg.innerHTML = pts.slice(1).map((q, i) => { const a = pts[i]; return `<path pathLength="100" style="transition-delay:${.8 + i * .5}s" d="M${a[0]} ${a[1]} Q${(a[0] + q[0]) / 2} ${Math.max(a[1], q[1]) + 34} ${q[0]} ${q[1]}"/>`; }).join('');
  };
  const _g = go; go = function (i) { _g(i); if (pages[cur].k === 'momentos') setTimeout(() => { draw(); svg.classList.remove('go'); void svg.offsetWidth; svg.classList.add('go'); }, 350); };
  addEventListener('resize', () => { draw(); svg.classList.add('go'); });
  document.addEventListener('click', e => {
    if (edit) return; const m = e.target.closest('.mem'); const im = m && $('.slot img', m); if (!im) return;
    const o = document.createElement('div'); o.className = 'modal';
    o.innerHTML = `<div><img src="${im.src}" alt=""><p class="lbcap">${$('figcaption', m).innerHTML} · ${$('.tag', m).innerHTML}</p><button class="btn">Fechar</button></div>`;
    document.body.append(o); o.onclick = () => o.remove();
  });
})();

/* ---------- CENA 10 — Destinos: toque numa placa para trazer o cartão-postal; "virar" mostra o verso ---------- */
(() => {
  const post = $('#post2'); if (!post) return;
  const sel = i => { $$('.arrow', post).forEach(a => a.classList.toggle('on', +a.dataset.i === i)); $$('.pcard').forEach(c => { const on = +c.dataset.i === i; c.classList.toggle('on', on); if (!on) c.classList.remove('flip'); }); };
  $$('.arrow', post).forEach(a => a.onclick = () => sel(+a.dataset.i));
  $$('.pcard').forEach(c => { $('.virar', c).onclick = e => { e.stopPropagation(); c.classList.toggle('flip'); }; c.onclick = e => { if (!edit && !e.target.closest('.slot')) c.classList.toggle('flip'); }; });
})();

/* ---------- CENA 11 — Para sempre: chuva de brilhos ao fechar o livro; "ler de novo" volta ao sumário ---------- */
(() => {
  const fb = $('#fechar'); if (!fb) return;
  const burst = b => { const r = b.getBoundingClientRect(); for (let i = 0; i < 24; i++) { const s = document.createElement('span'); s.className = 'burst'; s.textContent = '✦';
    s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;font-size:${10 + Math.random() * 14}px;--dx:${(Math.random() - .5) * 300}px;--dy:${(Math.random() - .9) * 260}px`; document.body.append(s); setTimeout(() => s.remove(), 1400); } };
  const _cb = closeBook; closeBook = function () { _cb(); const em = $('.frame>em'); if (em) em.textContent = 'Fim · toque para abrir de novo'; };
  fb.onclick = () => { burst(fb); setTimeout(() => closeBook(), 900); };
  $('#reler').onclick = () => go(0);
})();

/* ---------- Teclado (PC): ← → viram a página ---------- */
addEventListener('keydown', e => { if ($('#book').hidden || e.target.isContentEditable || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });

/* ==========================================================
   NOVOS EFEITOS — objetos flutuantes, cubo 3D giratório, carrossel 3D,
   álbum de fotos animado com fade in/out e coração batendo
   ========================================================== */
(() => {
  const calm = () => document.body.classList.contains('calm'); let on = false;
  const cw = $('#cubewrap'), cube = $('#cube'); if (!cw) return;
  // Cubo 3D: gira sozinho e acompanha o dedo/mouse quando você arrasta
  let rx = -20, ry = 30, drag = false, lx = 0, ly = 0; const ap = () => cube.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; ap();
  cw.onpointerdown = e => { drag = true; lx = e.clientX; ly = e.clientY; cw.setPointerCapture(e.pointerId); };
  cw.onpointermove = e => { if (!drag) return; ry += (e.clientX - lx) * .6; rx = Math.max(-70, Math.min(70, rx - (e.clientY - ly) * .6)); lx = e.clientX; ly = e.clientY; ap(); };
  cw.onpointerup = cw.onpointercancel = () => drag = false;
  (function t() { if (on && !drag && !calm()) { ry += .2; ap(); } requestAnimationFrame(t); })();
  // Carrossel 3D: botões, deslize ou giro automático
  const ring = $('#ring'), n = $$('.ci', ring).length, car = $('#car'); let idx = 0, held = false, cx = null;
  const st = d => { idx += d; ring.style.transform = `rotateY(${-idx * 360 / n}deg)`; };
  $('#cprev').onclick = () => st(-1); $('#cnext').onclick = () => st(1);
  car.onpointerdown = e => { cx = e.clientX; held = true; };
  car.onpointerup = e => { if (cx !== null && Math.abs(e.clientX - cx) > 30) st(e.clientX < cx ? 1 : -1); cx = null; held = false; };
  car.onpointerleave = () => held = false;
  setInterval(() => { if (on && !held && !calm()) st(1); }, 5000);
  // Álbum animado: troca de foto com fade in/out e zoom suave
  const ph = $$('.ph'); let k = 0;
  setInterval(() => { if (!on || edit) return; ph[k].classList.remove('on'); k = (k + 1) % ph.length; ph[k].classList.add('on'); }, 5000);
  const _g = go; go = function (i) { _g(i); on = pages[cur].k === 'galeria'; };
})();

/* ---------- Efeitos completos x reduzidos (você escolhe; o aviso aparece se o aparelho pede menos movimento) ---------- */
(() => {
  const osCalm = matchMedia('(prefers-reduced-motion:reduce)').matches, pref = localStorage.getItem('album_fx');
  const set = calm => { document.body.classList.toggle('calm', calm); $('#fxb').textContent = calm ? '✨ Efeitos: reduzidos (tocar para ativar)' : '✨ Efeitos: completos (tocar para reduzir)'; try { localStorage.setItem('album_fx', calm ? 'calm' : 'full'); } catch (e) { } };
  set(pref ? pref === 'calm' : osCalm); if (!pref && !osCalm) try { localStorage.removeItem('album_fx'); } catch (e) { }
  $('#fxb').onclick = () => set(!document.body.classList.contains('calm'));
  if (osCalm && !pref) { const t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = 'Seu aparelho está com animações reduzidas, por isso alguns efeitos não aparecem.<br><button id="fxy">Ativar efeitos</button><button id="fxn">Manter reduzido</button>';
    document.body.append(t); $('#fxy').onclick = () => { set(false); t.remove(); }; $('#fxn').onclick = () => { set(true); t.remove(); }; }
})();

/* ==========================================================
   INTERATIVIDADE — o álbum reage aos seus movimentos
   (mouse, dedo, inclinação do celular e chacoalhada)
   ========================================================== */
const calmOn = () => document.body.classList.contains('calm');
const spark = (x, y, ch) => { if (calmOn()) return; const s = document.createElement('span'); s.className = 'spk'; s.textContent = ch;
  s.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.random() - .5) * 60}px;color:${Math.random() > .5 ? '#e8606f' : '#ffe9a6'}`; document.body.append(s); setTimeout(() => s.remove(), 1000); };
(() => {
  const root = document.documentElement; let lt = 0, lastShake = 0;
  const setM = (x, y) => { root.style.setProperty('--mx', x.toFixed(3)); root.style.setProperty('--my', y.toFixed(3)); };
  // 1) Parallax: cenários, capa e objetos flutuantes se mexem com o ponteiro ou com a inclinação do celular
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') setM(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
    const t = performance.now(); if (t - lt > 80 && !e.target.closest('input')) { lt = t; spark(e.clientX, e.clientY, ['✦', '♥', '·'][Math.floor(Math.random() * 3)]); }   // rastro de brilhos
  });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; setM(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30))); });
  // 2) Toque: corações saltam de onde você toca
  addEventListener('pointerdown', e => { if (e.target.closest('input')) return; for (let i = 0; i < 4; i++) setTimeout(() => spark(e.clientX + (Math.random() - .5) * 24, e.clientY, '♥'), i * 60); });
  // 3) Chacoalhar o celular faz chover corações (no iPhone pede permissão ao abrir a capa)
  addEventListener('devicemotion', e => { const a = e.accelerationIncludingGravity; if (!a) return; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (m > 28 && performance.now() - lastShake > 1500) { lastShake = performance.now(); for (let i = 0; i < 26; i++) setTimeout(() => spark(Math.random() * innerWidth, innerHeight * (.1 + Math.random() * .4), ['♥', '✦', '❤'][i % 3]), i * 50); } });
  $('#cover').addEventListener('click', () => { [window.DeviceOrientationEvent, window.DeviceMotionEvent].forEach(D => { if (D && typeof D.requestPermission === 'function') D.requestPermission().catch(() => { }); }); });
  // textos editados da capa
  $$('#cover [data-k]').forEach(el => { if (TX[el.dataset.k] != null) el.innerHTML = TX[el.dataset.k]; });
})();
// 4) Arrastar a página com o dedo/mouse: ela vira acompanhando o movimento e termina a virada ao soltar
(() => {
  const P = $('#pages'), NO = 'input,textarea,.lupa,.cubewrap,.car,.dogwrap,[contenteditable=true]'; let st = null, sup = false;
  P.addEventListener('pointerdown', e => { if (e.button > 0 || edit || e.target.closest(NO)) return; st = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, dx: 0, el: null }; });
  P.addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id) return; const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.on) { if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5) { st.on = true; try { P.setPointerCapture(e.pointerId); } catch (x) { } } else return; }
    st.dx = dx; const a = Math.min(1, Math.abs(dx) / P.offsetWidth) * 180, els = $$('.pg'); let el = null, ang = 0;
    if (dx < 0 && cur < pages.length - 1) { el = els[cur]; ang = -a; } else if (dx > 0 && cur > 0) { el = els[cur - 1]; ang = -180 + a; }
    st.el = el; if (el) { el.style.transition = 'none'; el.style.transform = `perspective(1600px) rotateY(${ang}deg)`; }
  });
  const end = e => { if (!st || e.pointerId !== st.id) return; const s = st; st = null; if (!s.on) return;
    if (s.el) { void s.el.offsetWidth; s.el.style.transition = ''; s.el.style.transform = ''; }
    sup = true; setTimeout(() => sup = false, 60); if (Math.abs(s.dx) > 70) go(cur + (s.dx < 0 ? 1 : -1)); };
  P.addEventListener('pointerup', end); P.addEventListener('pointercancel', end);
  P.addEventListener('click', e => { if (sup) { e.stopPropagation(); e.preventDefault(); } }, true);
})();
// 5) Pilar: os olhinhos seguem o seu dedo; carinho faz ela abanar o rabo e soltar corações
(() => {
  const dw = $('#dogwrap'); if (!dw) return; const svg = $('#dog'), pups = $$('.pup', svg), bub = $('#bubble'); let down = false, lx = 0, ly = 0, acc = 0, hap;
  addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .4), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200) * 3.2;
    pups.forEach(p => p.style.transform = `translate(${dx / d * k}px,${dy / d * k}px)`); });
  const happy = () => { dw.classList.add('happy'); bub.classList.add('on'); clearTimeout(hap); hap = setTimeout(() => { dw.classList.remove('happy'); bub.classList.remove('on'); }, 2600); };
  svg.addEventListener('pointerdown', e => { down = true; lx = e.clientX; ly = e.clientY; acc = 0; happy(); });
  addEventListener('pointerup', () => down = false);
  svg.addEventListener('pointermove', e => { if (!down) return; acc += Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; if (acc > 45) { acc = 0; spark(e.clientX, e.clientY, '❤'); happy(); } });
})();
