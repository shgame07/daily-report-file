const APP_FILE = 'looma-v1_50.html';

// アプリより先に実行: 保存先などをメモリ上の仮のものに差し替える
function demoShim() {
  const nf = () => { throw new DOMException('not found', 'NotFoundError'); };
  const file = name => {
    let data = new Blob([]);
    return { kind: 'file', name,
      getFile: async () => new File([data], name, { lastModified: Date.now() }),
      createWritable: async () => {
        const parts = [];
        return { write: async d => parts.push(d && d.type === 'write' ? d.data : d),
                 close: async () => { data = new Blob(parts); }, abort: async () => {} };
      } };
  };
  const dir = name => {
    const m = new Map();
    const get = (kind, make) => async (n, o) => {
      let h = m.get(n);
      if (!h && o && o.create) m.set(n, h = make(n));
      return h && h.kind === kind ? h : nf();
    };
    return { kind: 'directory', name,
      getFileHandle: get('file', file), getDirectoryHandle: get('directory', dir),
      removeEntry: async n => { m.delete(n) || nf(); },
      entries: async function* () { yield* m.entries(); },
      values: async function* () { yield* m.values(); },
      keys: async function* () { yield* m.keys(); },
      queryPermission: async () => 'granted', requestPermission: async () => 'granted' };
  };
  const root = dir('お試し用フォルダ');
  window.showDirectoryPicker = async () => root;
  // 同じサイトにある本物のデータ・設定には触れない
  IDBFactory.prototype.open = () => { throw new Error('demo'); };
  const s = new Map();
  Object.defineProperty(window, 'localStorage', { configurable: true, value: {
    getItem: k => s.has(k) ? s.get(k) : null, setItem: (k, v) => s.set(k, String(v)),
    removeItem: k => s.delete(k), clear: () => s.clear() } });
  window.BroadcastChannel = class { postMessage() {} close() {} };
  window.Notification = { permission: 'denied', requestPermission: async () => 'denied' };
}

// アプリの後に実行: 登録を済ませて見本データを入れる
function demoSeed() {
  setTimeout(async () => {
    try {
      R = await showDirectoryPicker();
      MK = await newMK();
      CF = { v: 2, k: { p: await wrapK('demo1234'), r: await wrapK('DEMO') }, pw: { e: 1 }, nt: false };
      await wcf();
      PH = R;
      await start();
      const day = n => { const d = new Date(); d.setDate(d.getDate() + n);
        return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
      const add = o => { const f = fyOf(TD()); mk(f); Y[f].todos.push(ct(o)); };
      add({ id: 'd1', ty: 'w', ti: '打ち合わせの資料を作る', d: day(0), sl: 0, tg: ['仕事'] });
      add({ id: 'd2', ty: 'w', ti: 'メールを返信する', d: day(0), sl: 1, tg: ['仕事'] });
      add({ id: 'd3', kd: 'e', ty: 'w', ti: '定例ミーティング', d: day(1), sl: 0, tm: '10:00' });
      add({ id: 'd4', ty: 'l', ti: '本を返す', du: day(5), tg: ['個人'] });
      const e = E(day(0));
      e.t = '打ち合わせの準備を進めた。';
      e.p = '資料の構成を決める';
      e.d = '構成を決めて、下書きを作った';
      e.c = '午前中は集中できた';
      e.a = '明日は最初に見直しをする';
      const f = fyOf(TD());
      Y[f].memos.push(cm({ id: 'm1', ti: '打ち合わせメモ', bd: '次回までに画面の案をまとめる', tg: ['仕事'] }));
      touch(f);
      render();
      parent.postMessage('demo-ready', '*');
    } catch (err) {
      console.error(err);
      parent.postMessage('demo-error', '*');
    }
  }, 100);
}

async function loadDemo() {
  const frame = document.getElementById('demo-frame');
  const status = document.getElementById('demo-status');
  status.textContent = '読み込んでいます…';
  try {
    const res = await fetch(APP_FILE);
    if (!res.ok) throw new Error(res.status);
    const html = await res.text();
    const tag = fn => '<script>(' + fn + ')()<\/script>';
    const out = html.replace('<head>', () => '<head>' + tag(demoShim));
    const i = out.lastIndexOf('</body>');
    frame.srcdoc = out.slice(0, i) + tag(demoSeed) + out.slice(i);
  } catch (e) {
    status.textContent = 'お試し画面を読み込めませんでした。';
  }
}
addEventListener('message', e => {
  if (e.source !== document.getElementById('demo-frame').contentWindow) return;
  const s = document.getElementById('demo-status');
  if (e.data === 'demo-ready') s.textContent = '';
  if (e.data === 'demo-error') s.textContent = 'お試し画面を準備できませんでした。';
});
document.getElementById('demo-reset').onclick = loadDemo;
const demoMedia = matchMedia('(min-width: 900px), (min-width: 600px) and (max-width: 899px) and (orientation: landscape)');
const syncDemo = () => {
  if (demoMedia.matches && !document.getElementById('demo-frame').srcdoc) loadDemo();
};
if (demoMedia.addEventListener) demoMedia.addEventListener('change', syncDemo);
else demoMedia.addListener(syncDemo);
syncDemo();
