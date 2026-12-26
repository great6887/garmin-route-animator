/* UI/UX enhance layer 2026-12-26 — sits on top of the compiled app bundle.
   1. Export progress overlay (mirrors the app's progressbar, always visible)
   2. zh/en language toggle (DOM text replacement, localStorage rv:lang)
   3. Settings collapsed by default on flyover/export, toggle to open
   4. Preview thumbnails on main option buttons (inline SVG, no assets)
   5. Sample route preloaded at idle + fetch cache, so the demo is instant
   6. 4-step bar (Home/Load/Preview/Export) replacing the app's 6 steps
   Loaded before the app module; must never break upload->flyover->export. */
(function () {
  'use strict';

  /* ---------- 5. Sample preload + fetch cache (register first) ---------- */
  var sampleCache = null; // Promise<string>
  var origFetch = window.fetch.bind(window);
  function isSampleUrl(u) { return typeof u === 'string' && u.indexOf('samples/reservoir-loop') !== -1; }
  function loadSampleText() {
    if (!sampleCache) {
      sampleCache = origFetch('./samples/reservoir-loop.tcx.xml')
        .then(function (r) { if (!r.ok) throw new Error('sample ' + r.status); return r.text(); })
        .catch(function (e) { sampleCache = null; throw e; });
    }
    return sampleCache;
  }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (isSampleUrl(url)) {
      return loadSampleText().then(function (text) {
        return new Response(text, { status: 200, headers: { 'Content-Type': 'application/xml' } });
      });
    }
    return origFetch(input, init);
  };
  function idle(fn) {
    if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 3000 });
    else setTimeout(fn, 1200);
  }
  idle(function () {
    loadSampleText().catch(function () {});
    // Warm the lazy chunks the demo needs so navigation does not wait on them.
    ['./assets/FlyoverPage-e1YJotdd.js', './assets/ExportPage-az_WP4Gi.js',
     './assets/style-BNK3eZSo.js', './assets/worker-DYODL1j0.js'].forEach(function (u) {
      origFetch(u).then(function (r) { return r.text(); }).catch(function () {});
    });
  });

  /* ---------- language state ---------- */
  var lang = 'zh';
  try { lang = localStorage.getItem('rv:lang') === 'en' ? 'en' : 'zh'; } catch (e) {}
  function t(zh, en) { return lang === 'zh' ? zh : en; }

  var DICT = {
    'Activity Visualizer': '路線動畫',
    'Upload': '載入', 'Check': '檢查', 'Overview': '總覽', 'Analysis': '分析',
    'Flyover': '預覽', 'Export': '匯出',
    'Your activity, from above.': '你的路線，從空中看。',
    'Upload a run, ride or hike from any tracker. Get a full analysis, a 3D flyover of your route, and a video to share.': '上傳跑步、騎行或健行紀錄，得到完整分析、3D 飛越與可分享的影片。',
    'Drop a FIT, TCX or GPX file': '放開 FIT、TCX 或 GPX 檔案',
    'Or a whole folder, to build a library.': '或整個資料夾，建立你的資料庫。',
    'Choose file': '選擇檔案',
    'or watch a sample flyover': '或看範例飛越',
    'Processed on your device and never uploaded.': '在你的裝置上處理，永不上傳。',
    'What you get': '你會得到什麼',
    'Check your data': '檢查資料', 'Analyze every stretch': '分析每一段',
    'Fly over in 3D': '3D 飛越', 'Export to share': '匯出分享',
    'Your route over real terrain. Stops are fast-forwarded; the clock in the overlay is your real time.': '你的路線在真實地形上飛行；停留會快轉，畫面時鐘是你的真實時間。',
    'Data checked': '資料已檢查', '· trim, privacy': '· 裁切、隱私',
    "The flyover couldn't load": '飛越載入失敗', 'Failed to fetch': '連線失敗',
    'Retry flyover': '重試', 'Play': '播放', 'Pause': '暫停',
    'View': '畫面', 'Frame': '比例',
    'Landscape': '橫式', 'Portrait 9:16': '直式 9:16', 'Feed 4:5': '貼文 4:5',
    'Square 1:1': '方形 1:1', 'Cinema 21:9': '電影 21:9',
    'Portrait': '直式', 'Feed': '貼文', 'Square': '方形', 'Cinema': '電影',
    'Reels, Stories': '限動、Reels', 'Instagram feed': 'IG 貼文',
    'Feed posts': '貼文', 'YouTube, desktop': 'YouTube、桌面', 'Widescreen': '寬螢幕',
    'Camera': '相機', 'Cinematic': '電影感', 'Chase': '跟隨', 'Drone': '空拍',
    'Low': '低空', 'Side-on': '側面', 'Orbit': '環繞', 'Overhead': '正上方',
    'Free orbit': '自由環繞', 'Camera distance': '相機距離',
    'Auto': '自動', 'Close': '近', 'Medium': '中', 'Far': '遠',
    'Close for this activity.': '依這次活動調整為近距離。',
    'Far for this activity.': '依這次活動調整為遠距離。',
    'Map detail': '地圖細節', 'Lite': '輕量', 'Standard': '標準', 'High': '高',
    'Standard on this device.': '這台裝置使用標準細節。',
    'Map style': '地圖風格', 'Night Run': '夜跑', 'Golden Hour': '黃金時刻',
    'Editorial': '編輯風', 'Satellite': '衛星', 'Noir': '黑白',
    'Blue Hour': '藍調時刻', 'Blueprint': '藍圖',
    'Route playback': '路線播放長度', 'Live stats': '即時數據',
    'Total time': '總時間', 'Moving time': '移動時間', 'Distance': '距離',
    'Pace': '配速', 'Grade-adjusted pace': '坡度調整配速',
    'Heart rate': '心率', 'Elevation': '海拔', 'Grade': '坡度',
    'Cadence': '步頻', 'Up to 6.': '最多 6 個。', 'Up to 8.': '最多 8 個。',
    'Opening': '開場', 'Over the route': '路線正上方', 'From the globe': '從地球',
    'Place names': '地名', 'Peaks & landmarks': '山峰與地標',
    'Route appearance': '路線外觀', 'Color route by': '路線依此上色',
    'Solid': '單色', 'HR zones': '心率區間', 'Progress': '進度',
    'Color': '顏色', 'Signature orange': '招牌橘', 'Blue': '藍', 'Lime': '萊姆綠',
    'Magenta': '洋紅', 'Yellow': '黃', 'White': '白', 'Red': '紅',
    'Violet': '紫', 'Cyan': '青', 'Mint': '薄荷綠',
    'Export video or poster': '匯出影片或海報',
    'Render a video or a poster in your browser, frame by frame. Nothing is uploaded.': '在瀏覽器逐幀渲染影片或海報，不上傳任何檔案。',
    'Options': '設定', 'Output': '輸出', 'Video': '影片', 'Poster (PNG)': '海報 (PNG)',
    'Format': '格式', 'Quality': '畫質', 'Look': '外觀', 'Stats': '數據',
    'During the video': '影片中', 'On the end card': '結尾卡',
    'Stopped time': '停留時間', 'Avg pace': '平均配速',
    'Avg grade-adjusted pace': '平均坡度調整配速', 'Best pace': '最佳配速',
    'Elevation gain': '總爬升', 'Elevation loss': '總下降', 'High point': '最高點',
    'Avg heart rate': '平均心率', 'Max heart rate': '最高心率',
    'HR recovery': '心率恢復', 'Avg cadence': '平均步頻', 'Calories': '卡路里',
    'Frame rate': '幀率', 'Render video': '渲染影片', 'Render poster': '渲染海報',
    'Render video again': '重新渲染影片', 'Render poster again': '重新渲染海報',
    'Cancel rendering': '取消渲染',
    'Preview': '預覽',
    'A still of your options; rendering adds the 3D map': '目前設定的靜態預覽；渲染時會加上 3D 地圖',
    'Rendering your video': '正在渲染影片', 'Rendering your poster': '正在渲染海報',
    'Loading map tiles': '載入地圖圖磚', 'Drawing poster': '繪製海報',
    'Rendering frames': '渲染幀',
    'Visualize another activity': '再做一個活動',
    'Library': '資料庫', 'Add files': '加入檔案', 'Add a folder': '加入資料夾',
    'Back up': '備份', 'Clear': '清除', 'All time': '全部時間',
    'Last 12 months': '最近 12 個月', 'This year': '今年',
    'Loading…': '載入中…', 'Loading': '載入中',
    'Show all steps': '顯示全部步驟',
    "The video didn't finish": '影片未完成', 'Retry video': '重試影片',
    "The poster didn't finish": '海報未完成', 'Retry poster': '重試海報'
  };
  var EN_DICT = {
    '路線，變成影片。': 'Your route, as a video.',
    '路線動畫': 'ROUTE ANIMATOR',
    '上傳 .fit / .gpx，自動產生 3D 飛越影片。檔案只在你的手機處理，不上傳。': 'Upload a .fit / .gpx and get a 3D flyover video automatically. Files stay on your phone.',
    '範例效果': 'Sample', '點此看範例飛越': 'Tap to watch the sample',
    '選擇檔案': 'Choose file', '先看範例路線': 'Watch the sample route'
  };
  // Reverse map for zh-authored landing strings when switching to English is
  // handled by DICT entries above whose keys are the Chinese text.
  var originals = new WeakMap();
  function translateNode(node) {
    var orig = originals.get(node);
    if (orig === undefined) { orig = node.nodeValue; originals.set(node, orig); }
    var key = orig.trim();
    if (!key) return;
    var out = orig;
    if (lang === 'zh') {
      if (DICT[key]) out = orig.replace(key, DICT[key]);
      else out = patternZh(orig);
    } else if (EN_DICT[key]) {
      out = orig.replace(key, EN_DICT[key]);
    }
    if (node.nodeValue !== out) node.nodeValue = out;
  }
  function patternZh(s) {
    return s
      .replace(/Step (\d) of 6/g, '第 $1 步，共 6 步')
      .replace(/Frame (\d+) of (\d+)/g, '第 $1 / $2 幀')
      .replace(/about (.+) left/g, '約剩 $1')
      .replace(/Preloading tile (\d+) of (\d+).*/g, '預載圖磚 $1 / $2')
      .replace(/Loading the map…/g, '載入地圖中…')
      .replace(/Keep this tab open\..*/g, '請保持畫面開啟，不要切換 App。')
      .replace(/(\d+)× real time/g, '$1 倍速')
      .replace(/Fun comparison · /g, '趣味對照 · ')
      .replace(/Credit · /g, '署名 · ')
      .replace(/, about /g, '，約 ')
      .replace(/Privacy zone off: your start and finish are visible\. Turn it on in Check\./g, '隱私區未開啟：起訖點可見，可在「檢查」開啟。')
      .replace(/Your files are processed in your browser and never uploaded\./g, '檔案在你的瀏覽器處理，永不上傳。');
  }
  function translateTree(root) {
    if (!root || root.nodeType !== 1) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || p.closest('[data-ux]') || p.closest('script,style')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(translateNode);
  }

  /* ---------- styles ---------- */
  var css = [
    '[data-ux]{font-family:-apple-system,system-ui,"PingFang TC","Microsoft JhengHei",sans-serif}',
    '#ux-lang{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:10002;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border:1px solid rgba(43,43,40,.14);color:#2b2b28;border-radius:999px;padding:8px 14px;font-size:12px;font-weight:500;box-shadow:0 6px 20px rgba(60,80,65,.16);cursor:pointer}',
    '#ux-steps{position:sticky;top:0;z-index:29;background:rgba(253,253,252,.94);backdrop-filter:blur(10px);border-bottom:1px solid rgba(43,43,40,.08)}',
    '#ux-steps .in{max-width:430px;margin:0 auto;padding:10px 28px;display:flex;align-items:center;gap:6px}',
    '#ux-steps .st{display:flex;align-items:center;gap:6px;font-size:11px;color:#2b2b28;opacity:.42;white-space:nowrap}',
    '#ux-steps .st .n{width:18px;height:18px;border-radius:50%;border:1px solid rgba(43,43,40,.35);display:flex;align-items:center;justify-content:center;font-size:10px}',
    '#ux-steps .st.on{opacity:1;font-weight:500}',
    '#ux-steps .st.on .n{background:#2b2b28;color:#fff;border-color:#2b2b28}',
    '#ux-steps .st.done{opacity:.75}',
    '#ux-steps .bar{flex:1;height:1px;background:rgba(43,43,40,.16);min-width:8px}',
    '.ux-toggle{display:flex;width:100%;align-items:center;justify-content:space-between;background:#fff;border:1px solid rgba(43,43,40,.12);border-radius:16px;padding:14px 16px;font-size:13px;font-weight:400;color:#2b2b28;cursor:pointer;margin:18px 0 4px}',
    '.ux-toggle .chev{opacity:.5;font-size:12px}',
    '.ux-thumb{display:block;width:52px;height:34px;border-radius:8px;overflow:hidden;margin:0 auto 5px;box-shadow:inset 0 0 0 1px rgba(43,43,40,.10)}',
    '.ux-thumb svg{display:block;width:100%;height:100%}',
    'button.ux-has-thumb{flex-direction:column!important;align-items:center!important;text-align:center!important;gap:2px}',
    '#ux-progress{position:fixed;left:14px;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:10001;background:rgba(255,255,255,.95);backdrop-filter:blur(12px);border:1px solid rgba(43,43,40,.12);border-radius:18px;padding:14px 16px;box-shadow:0 12px 32px rgba(60,80,65,.22);display:none;pointer-events:none;color:#2b2b28}',
    '#ux-progress.show{display:block}',
    '#ux-progress .row{display:flex;justify-content:space-between;align-items:baseline;font-size:12px;margin-bottom:9px}',
    '#ux-progress .pct{font-size:15px;font-weight:500;font-variant-numeric:tabular-nums}',
    '#ux-progress .track{height:6px;border-radius:3px;background:rgba(43,43,40,.12);overflow:hidden}',
    '#ux-progress .fill{height:100%;width:0%;background:#2b2b28;border-radius:3px;transition:width .3s ease}',
    '#ux-progress .sub{font-size:11px;opacity:.62;margin-top:8px;font-variant-numeric:tabular-nums}'
  ].join('\n');

  /* ---------- preview thumbnails ---------- */
  var LOOKS = {
    'Night Run': ['#0b1020', '#1a2340', '#38e1c6'], '夜跑': ['#0b1020', '#1a2340', '#38e1c6'],
    'Golden Hour': ['#f7c873', '#e8845a', '#fff3d6'], '黃金時刻': ['#f7c873', '#e8845a', '#fff3d6'],
    'Editorial': ['#f4f1ea', '#ddd5c4', '#b06a35'], '編輯風': ['#f4f1ea', '#ddd5c4', '#b06a35'],
    'Satellite': ['#a9c0a4', '#52705e', '#ffffff'], '衛星': ['#a9c0a4', '#52705e', '#ffffff'],
    'Noir': ['#2a2a2a', '#0d0d0d', '#ffffff'], '黑白': ['#2a2a2a', '#0d0d0d', '#ffffff'],
    'Blue Hour': ['#7d9cc4', '#2e4a73', '#ffd9a0'], '藍調時刻': ['#7d9cc4', '#2e4a73', '#ffd9a0'],
    'Blueprint': ['#1d4e89', '#123a68', '#bcd8f5'], '藍圖': ['#1d4e89', '#123a68', '#bcd8f5']
  };
  var CAMERAS = {
    'Cinematic': 'M4 26 C16 20 22 12 34 10 S46 5 50 3', '電影感': 'M4 26 C16 20 22 12 34 10 S46 5 50 3',
    'Chase': 'M6 30 C20 24 30 18 46 6', '跟隨': 'M6 30 C20 24 30 18 46 6',
    'Drone': 'M4 18 C16 8 36 26 50 12', '空拍': 'M4 18 C16 8 36 26 50 12',
    'Low': 'M4 29 C18 27 34 25 50 22', '低空': 'M4 29 C18 27 34 25 50 22',
    'Side-on': 'M4 20 L50 20', '側面': 'M4 20 L50 20',
    'Orbit': 'M14 26 a13 9 0 1 1 26 0 a13 9 0 1 1 -26 0', '環繞': 'M14 26 a13 9 0 1 1 26 0 a13 9 0 1 1 -26 0',
    'Overhead': 'M10 28 C20 10 34 30 44 8', '正上方': 'M10 28 C20 10 34 30 44 8'
  };
  var FORMATS = {
    'Portrait': [16, 28], '直式': [16, 28], 'Feed': [22, 27], '貼文': [22, 27],
    'Square': [26, 26], '方形': [26, 26], 'Landscape': [40, 23], '橫式': [40, 23],
    'Cinema': [44, 19], '電影': [44, 19],
    'Portrait 9:16': [16, 28], '直式 9:16': [16, 28], 'Feed 4:5': [22, 27], '貼文 4:5': [22, 27],
    'Square 1:1': [26, 26], '方形 1:1': [26, 26], 'Landscape 16:9': [40, 23], '橫式 16:9': [40, 23],
    'Cinema 21:9': [44, 19], '電影 21:9': [44, 19]
  };
  var SWATCH = {
    'Signature orange': '#f97316', '招牌橘': '#f97316', 'Blue': '#3b82f6', '藍': '#3b82f6',
    'Lime': '#84cc16', '萊姆綠': '#84cc16', 'Magenta': '#d946ef', '洋紅': '#d946ef',
    'Yellow': '#eab308', '黃': '#eab308', 'White': '#e5e5e0', '白': '#e5e5e0',
    'Red': '#ef4444', '紅': '#ef4444', 'Violet': '#8b5cf6', '紫': '#8b5cf6',
    'Cyan': '#06b6d4', '青': '#06b6d4', 'Mint': '#34d399', '薄荷綠': '#34d399'
  };
  var uid = 0;
  function thumbSvg(label) {
    uid++;
    var g = 'uxg' + uid;
    if (LOOKS[label]) {
      var c = LOOKS[label];
      return '<svg viewBox="0 0 52 34"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
        '<rect width="52" height="34" fill="url(#' + g + ')"/>' +
        '<path d="M5 28 C16 20 20 14 32 11 S45 6 48 4" fill="none" stroke="' + c[2] + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="32" cy="11" r="2.4" fill="' + c[2] + '"/></svg>';
    }
    if (CAMERAS[label]) {
      return '<svg viewBox="0 0 52 34"><rect width="52" height="34" fill="#eef2e9"/>' +
        '<path d="M0 30 L14 16 L26 24 L38 12 L52 22 L52 34 L0 34 Z" fill="#c9d8c2"/>' +
        '<path d="' + CAMERAS[label] + '" fill="none" stroke="#2f5d3a" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    if (FORMATS[label]) {
      var w = FORMATS[label][0], h = FORMATS[label][1], x = (52 - w) / 2, y = (34 - h) / 2;
      return '<svg viewBox="0 0 52 34"><rect width="52" height="34" fill="#f0f0ed"/>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="#a9c0a4"/>' +
        '<path d="M' + (x + 3) + ' ' + (y + h - 4) + ' C ' + (x + w * 0.4) + ' ' + (y + h * 0.6) + ', ' +
        (x + w * 0.6) + ' ' + (y + h * 0.4) + ', ' + (x + w - 3) + ' ' + (y + 4) +
        '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    if (SWATCH[label]) {
      return '<svg viewBox="0 0 52 34"><rect width="52" height="34" fill="#f4f4f2"/>' +
        '<path d="M6 26 C18 14 34 22 46 8" fill="none" stroke="' + SWATCH[label] + '" stroke-width="4" stroke-linecap="round"/></svg>';
    }
    if (label === 'Video' || label === '影片') {
      return '<svg viewBox="0 0 52 34"><rect width="52" height="34" fill="#52705e"/>' +
        '<path d="M6 27 C18 18 30 14 46 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="26" cy="17" r="8" fill="rgba(255,255,255,.94)"/><path d="M23.5 13.5 L30 17 L23.5 20.5 Z" fill="#2b2b28"/></svg>';
    }
    if (label === 'Poster (PNG)' || label === '海報 (PNG)') {
      return '<svg viewBox="0 0 52 34"><rect width="52" height="34" fill="#f4f1ea"/>' +
        '<rect x="15" y="4" width="22" height="26" rx="2" fill="#a9c0a4"/>' +
        '<path d="M18 26 C24 18 28 14 34 8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    if (label === 'Over the route' || label === '路線正上方') {
      return '<svg viewBox="0 0 52 34"><rect width="52" height="34" fill="#d7e4d2"/>' +
        '<path d="M8 28 C20 12 32 24 44 8" fill="none" stroke="#2f5d3a" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="8" cy="28" r="3" fill="#2f5d3a"/></svg>';
    }
    if (label === 'From the globe' || label === '從地球') {
      return '<svg viewBox="0 0 52 34"><rect width="52" height="34" fill="#16204a"/>' +
        '<circle cx="26" cy="19" r="12" fill="#3b82c4"/>' +
        '<path d="M17 14 C22 10 30 12 35 16 C30 20 22 20 17 14Z" fill="#7db98a"/></svg>';
    }
    return null;
  }
  function addThumbs(root) {
    root.querySelectorAll('button:not([data-ux-thumb])').forEach(function (b) {
      if (b.closest('[data-ux]') || b.closest('header')) return;
      var label = (b.innerText || '').trim().split('\n')[0].trim();
      var svg = thumbSvg(label);
      if (!svg) return;
      b.setAttribute('data-ux-thumb', '1');
      b.classList.add('ux-has-thumb');
      var span = document.createElement('span');
      span.className = 'ux-thumb';
      span.setAttribute('data-ux', 'thumb');
      span.innerHTML = svg;
      b.insertBefore(span, b.firstChild);
    });
  }

  /* ---------- 6. 4-step bar ---------- */
  function currentStep() {
    var p = location.pathname.replace(/\/garmin-route-animator/, '') || '/';
    if (p === '/' || p === '') return 1;
    if (/^\/(check|overview|analysis|library)/.test(p)) return 2;
    if (/^\/flyover/.test(p)) return 3;
    if (/^\/export/.test(p)) return 4;
    return 1;
  }
  var stepsEl = null;
  function renderSteps() {
    var header = document.querySelector('header');
    if (!header) return;
    // Hide the app's own 6-step nav (desktop list + mobile bar).
    var nav = header.querySelector('nav[aria-label="Steps"]');
    if (nav) nav.style.display = 'none';
    header.querySelectorAll(':scope > div').forEach(function (d, i) {
      if (i > 0) d.style.display = 'none';
    });
    if (!stepsEl) {
      stepsEl = document.createElement('div');
      stepsEl.id = 'ux-steps';
      stepsEl.setAttribute('data-ux', 'steps');
      header.after(stepsEl);
    }
    var labels = lang === 'zh' ? ['首頁', '載入', '預覽', '匯出'] : ['Home', 'Load', 'Preview', 'Export'];
    var cur = currentStep();
    var html = '<div class="in">';
    labels.forEach(function (lb, i) {
      var n = i + 1;
      html += '<span class="st' + (n === cur ? ' on' : n < cur ? ' done' : '') + '">' +
        '<span class="n">' + (n < cur ? '✓' : n) + '</span>' + lb + '</span>';
      if (n < 4) html += '<span class="bar"></span>';
    });
    stepsEl.innerHTML = html + '</div>';
  }

  /* ---------- 3. Collapse settings ---------- */
  var openState = {};
  try { openState = JSON.parse(sessionStorage.getItem('ux:open') || '{}'); } catch (e) {}
  function setOpen(key, v) {
    openState[key] = v;
    try { sessionStorage.setItem('ux:open', JSON.stringify(openState)); } catch (e) {}
  }
  function collapseBlock(key, target) {
    if (!target || target.dataset.uxCollapse === key) return;
    target.dataset.uxCollapse = key;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ux-toggle';
    btn.setAttribute('data-ux', 'toggle-' + key);
    target.before(btn);
    function paint() {
      var open = !!openState[key];
      target.style.display = open ? '' : 'none';
      btn.innerHTML = '<span>' + (key === 'export' ? t('選項', 'Options') : t('設定', 'Settings')) + '</span><span class="chev">' +
        (open ? t('收起 ▴', 'Hide ▴') : t('展開 ▾', 'Show ▾')) + '</span>';
    }
    btn.addEventListener('click', function () { setOpen(key, !openState[key]); paint(); });
    btn._uxPaint = paint;
    paint();
  }
  function applyCollapse() {
    var p = location.pathname;
    if (/\/flyover/.test(p)) {
      // The settings grid holds the View / Route appearance sections.
      document.querySelectorAll('main section').forEach(function (s) {
        var grid = s.parentElement;
        if (grid && /grid/.test(grid.className) && grid.querySelectorAll(':scope > section').length >= 2) {
          collapseBlock('flyover', grid);
        }
      });
    }
    if (/\/export/.test(p)) {
      var fs = document.querySelector('main fieldset');
      if (fs) collapseBlock('export', fs);
    }
  }

  /* ---------- 1. Export progress overlay ---------- */
  var progEl = null;
  function renderProgress() {
    if (!progEl) {
      progEl = document.createElement('div');
      progEl.id = 'ux-progress';
      progEl.setAttribute('data-ux', 'progress');
      progEl.innerHTML = '<div class="row"><span class="lbl"></span><span class="pct"></span></div>' +
        '<div class="track"><div class="fill"></div></div><div class="sub"></div>';
      document.body.appendChild(progEl);
    }
    var bar = document.querySelector('[role="progressbar"][aria-label="Render progress"]');
    var cancel = [].slice.call(document.querySelectorAll('button')).some(function (b) {
      return /Cancel rendering|取消渲染/.test(b.textContent || '');
    });
    if (!bar && !cancel) { progEl.classList.remove('show'); return; }
    var pct = bar ? Number(bar.getAttribute('aria-valuenow') || 0) : 0;
    var frameText = '';
    if (bar) {
      var host = bar.parentElement;
      var m = host && (host.innerText || '').match(/(Frame \d+ of \d+|第 \d+ \/ \d+ 幀)[^\n]*/);
      if (m) frameText = m[0];
      var stage = host && (host.innerText || '').match(/(Loading map tiles|Rendering frames|Drawing poster|載入地圖圖磚|渲染幀|繪製海報)/);
      progEl.querySelector('.lbl').textContent = stage ? stage[0] : t('渲染中', 'Rendering');
    } else {
      progEl.querySelector('.lbl').textContent = t('準備渲染…', 'Preparing…');
    }
    progEl.querySelector('.pct').textContent = pct + '%';
    progEl.querySelector('.fill').style.width = pct + '%';
    progEl.querySelector('.sub').textContent =
      (frameText ? frameText + ' · ' : '') + t('請保持畫面開啟，不要切換 App', 'Keep this tab open');
    progEl.classList.add('show');
  }

  /* ---------- language toggle button ---------- */
  var langBtn = null;
  function renderLangBtn() {
    if (!langBtn) {
      langBtn = document.createElement('button');
      langBtn.id = 'ux-lang';
      langBtn.type = 'button';
      langBtn.setAttribute('data-ux', 'lang');
      langBtn.addEventListener('click', function () {
        lang = lang === 'zh' ? 'en' : 'zh';
        try { localStorage.setItem('rv:lang', lang); } catch (e) {}
        document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
        refreshAll();
      });
      document.body.appendChild(langBtn);
    }
    langBtn.textContent = lang === 'zh' ? 'EN' : '中文';
    langBtn.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切換中文');
  }

  /* ---------- main refresh loop ---------- */
  var scheduled = false;
  function refreshAll() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      observer.disconnect();
      try {
        renderLangBtn();
        renderSteps();
        applyCollapse();
        document.querySelectorAll('.ux-toggle').forEach(function (b) { if (b._uxPaint) b._uxPaint(); });
        addThumbs(document);
        translateTree(document.body);
        renderProgress();
      } catch (e) { /* enhance layer must never break the app */ }
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }
  var observer = new MutationObserver(function () { refreshAll(); });

  function init() {
    var style = document.createElement('style');
    style.setAttribute('data-ux', 'style');
    style.textContent = css;
    document.head.appendChild(style);
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
    refreshAll();
    setInterval(function () { renderSteps(); renderProgress(); }, 700);
    window.addEventListener('popstate', refreshAll);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
