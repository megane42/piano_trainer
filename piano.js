// piano.js — 鍵盤の描画とハイライト
const Piano = (() => {
  const LOW = 48;  // C3
  const HIGH = 84; // C6
  let keyEls = {};

  function build(containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    keyEls = {};

    // 白鍵の総数を数えて幅を決める
    let whiteTotal = 0;
    for (let m = LOW; m <= HIGH; m++) if (!Music.isBlack(m)) whiteTotal++;
    const ww = 100 / whiteTotal; // 白鍵1つの幅（%）
    const bw = ww * 0.62;        // 黒鍵の幅（%）

    let whiteCount = 0;
    for (let m = LOW; m <= HIGH; m++) {
      const black = Music.isBlack(m);
      const el = document.createElement('div');
      el.className = 'key ' + (black ? 'black' : 'white');

      if (black) {
        el.style.left = `calc(${whiteCount * ww}% - ${bw / 2}%)`;
        el.style.width = bw + '%';
      } else {
        el.style.left = whiteCount * ww + '%';
        el.style.width = ww + '%';
        const lbl = document.createElement('span');
        lbl.className = 'key-label';
        lbl.textContent = Music.noteName(m);
        el.appendChild(lbl);
        whiteCount++;
      }

      container.appendChild(el);
      keyEls[m] = el;
    }
  }

  function clear() {
    Object.values(keyEls).forEach((e) => e.classList.remove('active'));
  }

  function highlight(notes) {
    clear();
    notes.forEach((m) => { if (keyEls[m]) keyEls[m].classList.add('active'); });
  }

  return { build, clear, highlight };
})();
