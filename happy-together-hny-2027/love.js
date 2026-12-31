// Page UI on top of the flower: counters, language search, letter, jokes, progress.
// Words live in letter.txt and jokes.txt. Music is song.mp3, if you add one. The flower exposes window.LOVE (see flower-src/src/App.jsx).
(() => {
  const TOGETHER_SINCE = '2023-08-03';   // e.g. '2025-03-14' shows a 'days together' counter

  const app = document.createElement('div');
  app.id = 'love';
  app.innerHTML = `
    <dl id="stats"></dl>
    <button id="findBtn" aria-expanded="false">🔍 Find a language</button>
    <section id="find" class="panel" hidden aria-label="Find a language">
      <input id="q" type="search" placeholder="Type a language… Telugu, French" aria-label="Search languages" autocomplete="off">
      <ul id="results"></ul>
      <p id="none" hidden>No language matches that. Try another spelling.</p>
    </section>
    <section id="card" class="panel" hidden aria-live="polite">
      <small id="cLang"></small><p id="cText" dir="auto"></p><small id="cCount"></small>
      <button id="cClear">✕ Clear</button>
    </section>
    <article id="letter" class="panel" hidden></article>
    <button id="joke" class="panel" hidden aria-live="polite"></button>
    <footer>
      <nav>
        <button id="skip">Skip ⏭</button><button id="replay">↺ Replay</button>
        <button id="music" aria-pressed="false" hidden>🎵 Music</button>
        <button id="note">💌 Letter</button><button id="annoy">🙃 Annoy me</button>
      </nav>
      <div id="bar"><i id="fill"></i></div>
      <div id="stages"><span data-at="0">bud</span><span data-at="5">stem</span><span data-at="10">bloom</span><span data-at="30">love</span><time id="clock">00:00</time></div>
    </footer>`;
  document.body.append(app);
  const $ = id => document.getElementById(id);
  const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  const fmt = n => n.toLocaleString('en-US');

  // one panel at a time
  let open = null, picked = null;
  const show = name => {
    open = name;
    for (const id of ['find', 'card', 'letter']) $(id).hidden = id !== name;
    $('findBtn').setAttribute('aria-expanded', name === 'find');
    $('joke').hidden = true;
  };

  // text files can't be read from a double-clicked page, only through a web server
  const read = file => fetch(file, { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject())
    .catch(() => '').then(t => t.replace(/\r/g, '').trim());
  const body = el('p', 'Loading…');
  $('letter').append(body, el('small', 'Made with ❤️ by your Baka'));
  read('letter.txt').then(t => { body.textContent = t || "Couldn't read letter.txt. Open this page through a local server."; });
  // a joke ends at a blank line or where the next number starts; the numbers aren't shown
  let jokeList = [];
  read('jokes.txt').then(t => {
    jokeList = t.split(/\n\s*\n|\n(?=\s*\d+[.)]\s)/).map(j => j.trim().replace(/^\d+[.)]\s*/, '')).filter(Boolean);
  });

  // soft music: browsers only allow sound after she taps or presses something
  const song = new Audio('song.mp3');
  song.loop = true;
  song.volume = 0.25;                              // iPhones ignore this and use the phone's volume
  let muted = false;
  const playing = on => { $('music').setAttribute('aria-pressed', on); $('music').textContent = on ? '🔊 Music' : '🎵 Music'; };
  const play = () => song.play().then(() => playing(true), () => {});
  song.oncanplay = () => { $('music').hidden = false; };
  $('music').onclick = () => {
    muted = !song.paused;
    if (muted) { song.pause(); playing(false); } else play();
  };
  const firstTouch = e => { if (!muted && song.paused && e.target !== $('music')) play(); };
  addEventListener('pointerup', firstTouch);
  addEventListener('keyup', firstTouch);

  // counters
  const stat = (label, big) => {
    const box = el('div', ''), value = el('dd', '0');
    if (big) box.className = 'big';
    box.append(el('dt', label), value);
    $('stats').append(box);
    return text => { if (value.textContent !== text) value.textContent = text; };
  };
  const sentences = stat('sentences', true), languages = stat('languages', true);
  const letters = stat('letters of love'), jokes = stat('bad jokes survived');
  if (TOGETHER_SINCE) stat('days together')(fmt(Math.floor((Date.now() - new Date(TOGETHER_SINCE)) / 864e5)));
  stat('chance I stop')('0%');
  let told = 0, bag = [];
  jokes('0');

  // search
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let rows = [];
  const pick = item => {
    picked = item;
    LOVE.pick(item.uv);
    $('cLang').textContent = item.lang;
    $('cText').textContent = item.text;
    $('cText').style.fontFamily = item.font;
    $('cCount').textContent = `appears ${fmt(item.count)} times on your rose`;
    show('card');
  };
  const clear = () => { picked = null; window.LOVE?.pick?.(null); show(null); };
  const filter = () => {
    const q = plain($('q').value.trim());
    let hits = 0;
    for (const r of rows) { r.li.hidden = !r.key.includes(q); hits += !r.li.hidden; }
    $('none').hidden = hits > 0;
  };
  const fill = () => {
    rows = [...LOVE.list].sort((a, b) => a.lang.localeCompare(b.lang)).map(item => {
      const li = el('li', ''), button = el('button', ''), phrase = el('bdi', item.text);
      phrase.style.fontFamily = item.font;
      button.append(el('span', item.lang), phrase);
      button.onclick = () => pick(item);
      li.append(button);
      $('results').append(li);
      return { li, item, key: plain(`${item.lang} ${item.text}`) };
    });
  };
  $('q').oninput = filter;
  $('q').onkeydown = e => {
    if (e.key === 'Enter') rows.find(r => !r.li.hidden)?.li.firstChild.click();
    if (e.key === 'Escape') show(null);
  };
  $('findBtn').onclick = () => {
    if (!rows.length) return;                    // flower still loading
    if (open === 'find') return show(null);
    show('find'); $('q').value = ''; filter();
    if (matchMedia('(pointer: fine)').matches) $('q').focus();
  };
  $('cClear').onclick = clear;

  $('note').onclick = () => show(open === 'letter' ? null : 'letter');
  $('annoy').onclick = () => {
    show(null);
    if (!bag.length) bag = [...jokeList];          // random, no repeats until all are told
    $('joke').textContent = bag.splice(Math.floor(Math.random() * bag.length), 1)[0] || 'Add jokes in jokes.txt 🙃';
    $('joke').hidden = false;
    jokes(String(++told));
    $('annoy').textContent = '🙃 Again';
  };
  $('joke').onclick = () => { $('joke').hidden = true; };

  let delivered = false;
  $('replay').onclick = () => {
    clear(); delivered = false;
    dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }));   // the flower replays on R
  };
  $('skip').onclick = () => window.LOVE?.tl?.seek(29.9);          // finishes by itself, handing over to drag

  const stages = [...document.querySelectorAll('#stages span')];
  const tick = () => {
    requestAnimationFrame(tick);
    const tl = window.LOVE?.tl;
    if (!tl) return;
    if (!rows.length) {
      fill();
      letters(fmt(LOVE.list.reduce((sum, l) => sum + [...l.text].length * l.count, 0)));
    }
    const t = tl.time(), end = tl.duration(), grown = Math.min(1, Math.max(0, (t - .4) / 22));
    sentences(fmt(Math.round(LOVE.total * grown)));
    languages(String(Math.round(LOVE.list.length * Math.min(1, t / 6))));
    $('fill').style.width = `${t / end * 100}%`;
    $('clock').textContent = `00:${String(Math.floor(t)).padStart(2, '0')}`;
    stages.forEach(s => s.classList.toggle('on', t >= +s.dataset.at - .1));
    $('skip').hidden = t >= end - .2;
    if (t >= end - .05 && !delivered) { delivered = true; if (!open) show('letter'); }
  };
  tick();
})();
