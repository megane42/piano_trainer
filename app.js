// app.js — モード管理とゲーム進行
const App = (() => {
  const TOTAL = 10;
  let mode = 'chord';
  let difficulty = 'normal';
  let delayMs = 3000; // 答えが出るまでの待ち時間
  let running = false;
  let round = 0;
  let current = null;
  let timers = [];

  const el = (id) => document.getElementById(id);
  const after = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  // 練習中はモード変更ボタンを無効化
  function setTabsDisabled(disabled) {
    el('tab-chord').disabled = disabled;
    el('tab-prog').disabled = disabled;
  }

  function setMode(m) {
    if (running) return; // 練習中は切り替えない
    mode = m;
    el('tab-chord').classList.toggle('active', m === 'chord');
    el('tab-prog').classList.toggle('active', m === 'prog');
    reset();
  }

  function reset() {
    clearTimers();
    running = false;
    round = 0;
    current = null;
    setTabsDisabled(false);
    Piano.clear();
    el('chord-name').textContent = '';
    el('detail').textContent = '';
    el('progress').textContent = '';
    el('replay').style.display = 'none';
    el('next').style.display = 'none';
    el('start').textContent = 'スタート';
    el('status').textContent = mode === 'chord'
      ? 'スタートを押すと、コード名が表示されます。数秒後に音と鍵盤の位置が出ます。'
      : 'スタートを押すと、コード進行が再生されます。数秒後にディグリーネームが出ます。';
  }

  function start() {
    Synth.ensure(); // ユーザー操作内で AudioContext を起こす
    if (running) { reset(); return; } // 「ストップ」として機能
    running = true;
    round = 0;
    setTabsDisabled(true);
    el('start').textContent = 'ストップ';
    nextRound();
  }

  function nextRound() {
    clearTimers();
    Piano.clear();
    el('replay').style.display = 'none';
    el('next').style.display = 'none';
    round++;
    if (round > TOTAL) { finish(); return; }
    el('progress').textContent = `${round} / ${TOTAL}`;
    if (mode === 'chord') chordRound(); else progRound();
  }

  // ── 和音練習 ──
  function chordRound() {
    current = Music.randomChord(difficulty);
    el('chord-name').textContent = current.name;
    el('detail').textContent = '';
    el('status').textContent = '🤔 鳴る前に、このコードの音と鍵盤を思い浮かべてみましょう…';

    after(delayMs, () => {
      Synth.playChord(current.notes);
      Piano.highlight(current.notes);
      el('detail').textContent =
        current.label + ' — ' + current.notes.map(Music.noteName).join(' · ');
      el('status').textContent = '✅ 答え合わせ！「次へ」で進みます。';
      el('replay').style.display = 'inline-block';
      el('next').style.display = 'inline-block';
    });
  }

  // ── コード進行 聞き取り ──
  function progRound() {
    current = Music.randomProgression(difficulty);
    el('chord-name').textContent = current.roman.map(() => '?').join('  →  ');
    el('detail').textContent = '';
    el('status').textContent = '🤔 進行を聞いて、ディグリーを当ててみましょう…';

    const total = Synth.playProgression(current.chords);
    el('replay').style.display = 'inline-block';

    after(total * 1000 + delayMs, () => {
      el('chord-name').textContent = current.roman.join('  →  ');
      el('detail').textContent =
        `Key: ${current.keyName}   |   ` + current.chords.map((c) => c.name).join('  →  ');
      el('status').textContent = '✅ 答え合わせ！「次へ」で進みます。';
      Synth.playProgression(current.chords);
      highlightSequence(current.chords);
      el('next').style.display = 'inline-block';
    });
  }

  function highlightSequence(chords, dur = 1.15) {
    chords.forEach((c, i) => after(i * dur * 1000 + 100, () => Piano.highlight(c.notes)));
  }

  function replay() {
    if (!current) return;
    if (mode === 'chord') {
      Synth.playChord(current.notes);
      Piano.highlight(current.notes);
    } else {
      Synth.playProgression(current.chords);
      highlightSequence(current.chords);
    }
  }

  function finish() {
    running = false;
    setTabsDisabled(false);
    el('chord-name').textContent = 'お疲れさまでした！';
    el('detail').textContent = `${TOTAL}問完了 🎉`;
    el('status').textContent = 'もう一度挑戦するにはスタートを押してください。';
    el('progress').textContent = `${TOTAL} / ${TOTAL}`;
    el('start').textContent = 'スタート';
    el('replay').style.display = 'none';
    el('next').style.display = 'none';
    Piano.clear();
  }

  function init() {
    Piano.build('piano');
    el('start').addEventListener('click', start);
    el('replay').addEventListener('click', replay);
    el('next').addEventListener('click', nextRound);
    // 右矢印キーでも次へ（「次へ」ボタン表示中のみ）
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && el('next').style.display !== 'none') {
        e.preventDefault();
        nextRound();
      }
    });
    el('tab-chord').addEventListener('click', () => setMode('chord'));
    el('tab-prog').addEventListener('click', () => setMode('prog'));
    el('delay').addEventListener('input', (e) => {
      delayMs = Number(e.target.value) * 1000;
      el('delay-value').textContent = e.target.value + ' 秒';
    });
    document.querySelectorAll('.diff-btn').forEach((b) => {
      b.addEventListener('click', () => {
        difficulty = b.dataset.diff;
        document.querySelectorAll('.diff-btn').forEach((x) =>
          x.classList.toggle('active', x === b));
      });
    });
    reset();
  }

  return { init };
})();

window.addEventListener('DOMContentLoaded', App.init);
