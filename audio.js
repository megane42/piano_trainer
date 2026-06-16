// audio.js — Web Audio API でピアノっぽい音を合成
const Synth = (() => {
  let ctx = null;

  // ユーザー操作（スタートボタン）の中で呼ぶこと
  function ensure() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // 1音を ADSR エンベロープ付きで鳴らす
  function playNote(freq, start, dur, peak) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.value = freq;
    osc2.frequency.value = freq * 2; // 1オクターブ上の倍音を少し足す

    const g = ctx.createGain();
    const g2 = ctx.createGain();
    g2.gain.value = 0.3;
    osc1.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(ctx.destination);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peak, start + 0.02);
    g.gain.exponentialRampToValueAtTime(peak * 0.55, start + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0008, start + dur);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.05);
    osc2.stop(start + dur + 0.05);
  }

  // コードを同時に鳴らす
  function playChord(notes, dur = 1.8) {
    ensure();
    const t = ctx.currentTime + 0.05;
    const peak = (0.3 / Math.sqrt(notes.length));
    notes.forEach((m) => playNote(Music.midiToFreq(m), t, dur, peak));
  }

  // コード進行を順番に鳴らす。全体の所要秒数を返す
  function playProgression(chords, chordDur = 1.15) {
    ensure();
    let t = ctx.currentTime + 0.1;
    chords.forEach((ch) => {
      const peak = (0.3 / Math.sqrt(ch.notes.length));
      ch.notes.forEach((m) => playNote(Music.midiToFreq(m), t, chordDur * 0.95, peak));
      t += chordDur;
    });
    return t - ctx.currentTime;
  }

  return { ensure, playChord, playProgression };
})();
