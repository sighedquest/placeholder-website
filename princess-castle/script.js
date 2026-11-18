/* =====================================================================
   Princess Day — script.js

   What happens when she clicks / taps the gate:
     1. The gate doors swing open (with a little sparkle burst)
     2. The scroll appears and unrolls
     3. The love letter fades in, and a quiet "Replay" button appears

   Your letter text is NOT in this file — it lives in index.html, between
   the "EDIT FROM HERE" and "EDIT UP TO HERE" comments.
   ===================================================================== */
   (function () {
    'use strict';
  
    /* ---------------- TIMING (in milliseconds) — change speeds here ---------------- */
    const TIMING = {
      gateOpen:    1700,  // doors swing open
      gateClose:   1100,  // doors swing shut again on replay
      scrollDelay: 1250,  // wait after the click before the scroll appears (gate is nearly open)
      unrollDelay:  450,  // short pause between the scroll appearing and starting to unroll
      unroll:      2200,  // the scroll unrolls
      rollUp:       900,  // the scroll rolls back up on replay
      textFade:    1100   // each line of the letter fades in
    };
    /* -------------------------------------------------------------------------------- */
  
    const root     = document.documentElement;
    const stage    = document.getElementById('stage');
    const scene    = document.getElementById('scene');
    const gate     = document.getElementById('gate');
    const letter   = document.getElementById('letter');
    const paperBox = letter.querySelector('.paper-inner');
    const replay   = document.getElementById('replay');
    const motes    = document.getElementById('motes');
    const reduced  = window.matchMedia('(prefers-reduced-motion: reduce)');
  
    let state  = 'closed';   // 'closed' | 'opening' | 'open' | 'closing'
    let timers = [];
  
    /* Reduced motion = everything happens instantly. */
    const t = (ms) => (reduced.matches ? 0 : ms);
    const later = (fn, ms) => { timers.push(window.setTimeout(fn, ms)); };
    const clearTimers = () => { timers.forEach(window.clearTimeout); timers = []; };
  
    /* Hand the timings to the CSS as variables. */
    function applyTiming() {
      const set = (name, ms) => root.style.setProperty(name, t(ms) + 'ms');
      set('--gate-ms',       TIMING.gateOpen);
      set('--gate-close-ms', TIMING.gateClose);
      set('--unroll-ms',     TIMING.unroll);
      set('--unroll-delay',  TIMING.unrollDelay);
      set('--rollup-ms',     TIMING.rollUp);
      set('--text-ms',       TIMING.textFade);
    }
  
    /* ---------- Open: gate → scroll → letter ---------- */
    function openGate() {
      if (state !== 'closed') return;
      state = 'opening';
      applyTiming();
  
      gate.setAttribute('aria-expanded', 'true');
      gate.tabIndex = -1;                                  // the letter is now on top
      stage.classList.add('gate-open');                    // 1. doors swing open
      burst();
  
      later(function () {                                  // 2. scroll appears and unrolls
        stage.classList.add('scroll-up');
        window.requestAnimationFrame(function () {
          letter.focus({ preventScroll: true });           // keyboard + screen-reader users land on the letter
        });
      }, t(TIMING.scrollDelay));
  
      later(function () {                                  // 3. letter text fades in
        stage.classList.add('text-in');
      }, t(TIMING.scrollDelay + TIMING.unrollDelay + TIMING.unroll));
  
      later(function () {
        state = 'open';
      }, t(TIMING.scrollDelay + TIMING.unrollDelay + TIMING.unroll + TIMING.textFade));
    }
  
    /* ---------- Replay: letter → scroll → gate ---------- */
    function resetScene() {
      if (state !== 'open') return;
      state = 'closing';
      applyTiming();
  
      const hideText   = 400;
      const closeGate  = hideText + TIMING.rollUp + 300;
      const finishedAt = closeGate + TIMING.gateClose;
  
      stage.classList.remove('text-in');
      later(function () { stage.classList.remove('scroll-up'); }, t(hideText));
      later(function () {
        stage.classList.remove('gate-open');
        paperBox.scrollTop = 0;
      }, t(closeGate));
      later(function () {
        gate.tabIndex = 0;
        gate.setAttribute('aria-expanded', 'false');
        gate.focus({ preventScroll: true });
        state = 'closed';
      }, t(finishedAt));
    }
  
    /* ---------- Little sparkle burst from the gate ---------- */
    function burst() {
      if (reduced.matches) return;
      for (let i = 0; i < 8; i++) {
        const s = document.createElement('span');
        const angle = Math.random() * Math.PI * 2;
        const dist  = 32 + Math.random() * 58;
        s.className = 'burst';
        s.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
        s.style.setProperty('--dy', Math.sin(angle) * dist * 0.8 - 30 + 'px');
        s.style.setProperty('--s', 4 + Math.random() * 5 + 'px');
        s.style.animationDelay = Math.random() * 300 + 'ms';
        s.addEventListener('animationend', function () { s.remove(); });
        scene.appendChild(s);
      }
    }
  
    /* ---------- Slow-drifting sparkles in the night sky ---------- */
    function makeMotes() {
      for (let i = 0; i < 14; i++) {
        const m = document.createElement('span');
        m.className = 'mote';
        m.style.setProperty('--x', Math.random() * 100 + '%');
        m.style.setProperty('--s', 5 + Math.random() * 7 + 'px');
        m.style.setProperty('--t', 10 + Math.random() * 8 + 's');
        m.style.setProperty('--d', -Math.random() * 16 + 's');
        m.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
        motes.appendChild(m);
      }
    }
  
    /* ---------- Set up ---------- */
    // Every paragraph you put in the letter fades in one after another.
    document.querySelectorAll('#letter-body > *').forEach(function (el, i) {
      el.style.setProperty('--i', i + 2);
    });
  
    applyTiming();
    // Keep the page calm and still; the scene no longer uses drifting particles.
  
    gate.addEventListener('click', openGate);    // mouse, touch, Enter and Space all trigger "click" on a button
    replay.addEventListener('click', resetScene);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') resetScene();      // Esc also closes the letter
    });
  })();
  
