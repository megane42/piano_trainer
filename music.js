// music.js — 音楽理論まわり（音名・周波数・コード・進行）
const Music = (() => {
  const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const BLACK_PCS = [1, 3, 6, 8, 10]; // 黒鍵のピッチクラス
  const SCALE_MAJOR = [0, 2, 4, 5, 7, 9, 11]; // メジャースケールの半音数

  // コードの種類（ルートからの半音インターバル）
  const QUALITIES = {
    '':     { intervals: [0, 4, 7],     label: 'メジャー' },
    'm':    { intervals: [0, 3, 7],     label: 'マイナー' },
    '7':    { intervals: [0, 4, 7, 10], label: 'ドミナント7th' },
    'maj7': { intervals: [0, 4, 7, 11], label: 'メジャー7th' },
    'm7':   { intervals: [0, 3, 7, 10], label: 'マイナー7th' },
    'dim':  { intervals: [0, 3, 6],     label: 'ディミニッシュ' },
    'aug':  { intervals: [0, 4, 8],     label: 'オーギュメント' },
    'sus4': { intervals: [0, 5, 7],     label: 'サスフォー' },
  };

  // 和音練習の難易度ごとの出題プール
  const DIFFICULTIES = {
    easy:   ['', 'm'],                                  // メジャー/マイナートライアド
    normal: ['', 'm', 'maj7', 'm7'],                    // + メジャー/マイナーセブンス
    hard:   ['', 'm', '7', 'm7', 'maj7', 'dim', 'sus4'], // フルプール
  };

  // ディグリー（ローマ数字）→ スケール上の位置とコードの種類
  const DEGREES = {
    'I':    { idx: 0, quality: '' },
    'ii':   { idx: 1, quality: 'm' },
    'iii':  { idx: 2, quality: 'm' },
    'IV':   { idx: 3, quality: '' },
    'V':    { idx: 4, quality: '' },
    'vi':   { idx: 5, quality: 'm' },
    'vii°': { idx: 6, quality: 'dim' },
    // セブンスコード（むずかしい用）
    'IM7':  { idx: 0, quality: 'maj7' },
    'ii7':  { idx: 1, quality: 'm7' },
    'V7':   { idx: 4, quality: '7' },
  };

  // コード進行の難易度ごとの出題プール（メジャーキー）
  const PROGRESSION_DIFFICULTIES = {
    // やさしい：主要三和音 I/IV/V のみ・I で始まり調性が明確
    easy: [
      ['I', 'IV', 'V', 'I'],
      ['I', 'V', 'IV', 'I'],
      ['I', 'IV', 'I', 'V'],
      ['I', 'V', 'I'],
      ['I', 'IV', 'V'],
    ],
    // ふつう：ダイアトニック三和音すべて・王道ポップ進行
    normal: [
      ['I', 'IV', 'V', 'I'],
      ['I', 'V', 'vi', 'IV'],
      ['ii', 'V', 'I'],
      ['I', 'vi', 'IV', 'V'],
      ['vi', 'IV', 'I', 'V'],
      ['I', 'iii', 'IV', 'V'],
      ['I', 'V', 'IV', 'V'],
    ],
    // むずかしい：vii°・セブンス・トニックが曖昧な進行・長め
    hard: [
      ['ii7', 'V7', 'IM7'],
      ['IM7', 'vi', 'ii7', 'V7'],
      ['iii', 'vi', 'ii', 'V7', 'I'],
      ['I', 'vi', 'ii7', 'V7', 'I'],
      ['vi', 'ii', 'V7', 'IM7'],
      ['I', 'V7', 'vi', 'iii', 'IV', 'I', 'IV', 'V7'],
      ['I', 'IV', 'vii°', 'iii', 'vi', 'ii', 'V7', 'I'],
      ['IM7', 'iii', 'vi', 'ii7', 'V7', 'I'],
    ],
  };

  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const noteName = (m) => NOTE_NAMES[((m % 12) + 12) % 12];
  const isBlack = (m) => BLACK_PCS.includes(((m % 12) + 12) % 12);
  const randInt = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[randInt(arr.length)];

  // 和音練習：ランダムなコードを1つ生成（難易度で出題プールを切替）
  function randomChord(difficulty = 'hard') {
    const rootIdx = randInt(12);
    const quality = pick(DIFFICULTIES[difficulty] || DIFFICULTIES.hard);
    const rootMidi = 60 + rootIdx; // オクターブ4
    const notes = QUALITIES[quality].intervals.map((i) => rootMidi + i);
    return {
      name: NOTE_NAMES[rootIdx] + quality,
      rootName: NOTE_NAMES[rootIdx],
      label: QUALITIES[quality].label,
      notes,
    };
  }

  // コード進行：ランダムなキー × ランダムな進行を生成（難易度でプール切替）
  function randomProgression(difficulty = 'normal') {
    const keyIdx = randInt(12);
    const roman = pick(PROGRESSION_DIFFICULTIES[difficulty] || PROGRESSION_DIFFICULTIES.normal);
    const base = 48 + keyIdx; // オクターブ3
    const chords = roman.map((r) => {
      const d = DEGREES[r];
      const chordRoot = base + SCALE_MAJOR[d.idx];
      const notes = QUALITIES[d.quality].intervals.map((i) => chordRoot + i);
      return { roman: r, name: noteName(chordRoot) + d.quality, notes };
    });
    return { keyName: NOTE_NAMES[keyIdx], roman, chords };
  }

  return { NOTE_NAMES, midiToFreq, noteName, isBlack, randomChord, randomProgression };
})();
