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


  /* ---------- clean URL + silent update check ----------
     Public URL carries no version parameter. Asset URLs use an opaque
     content hash (set in index.html); if a fresh index.html points at a
     different hash than the one running, offer a one-tap reload so nobody
     stays on a stale cached build. */
  try {
    var __u = new URL(location.href);
    if (__u.searchParams.has('v')) {
      __u.searchParams.delete('v');
      history.replaceState(history.state, '', __u.pathname + __u.search + __u.hash);
    }
  } catch (e) {}
  var __build = '';
  try {
    var __cs = document.currentScript;
    if (__cs && __cs.src) __build = new URL(__cs.src).searchParams.get('h') || '';
  } catch (e) {}
  var __updateShown = false;
  function __checkUpdate() {
    if (!__build || __updateShown) return;
    origFetch(new URL('index.html', document.baseURI).href, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (html) {
        var m = html.match(/ui-enhance\.js\?h=([a-z0-9]+)/);
        if (!m || m[1] === __build || __updateShown) return;
        __updateShown = true;
        var en = false;
        try { en = localStorage.getItem('rv:lang') === 'en'; } catch (e) {}
        var bar = document.createElement('div');
        bar.id = 'ux-update-bar';
        bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom));z-index:100000;background:#2b2b28;color:#fdfdfc;border-radius:999px;padding:9px 10px 9px 18px;display:flex;align-items:center;gap:12px;font-size:13px;font-weight:300;box-shadow:0 8px 28px rgba(0,0,0,.22);max-width:calc(100vw - 32px)';
        var txt = document.createElement('span');
        txt.textContent = en ? 'A new version is available' : '有新版本可用';
        var btn = document.createElement('button');
        btn.textContent = en ? 'Update' : '更新';
        btn.style.cssText = 'background:#fdfdfc;color:#2b2b28;border:0;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:500;cursor:pointer';
        btn.onclick = function () { location.reload(); };
        var x = document.createElement('button');
        x.textContent = '\u00d7'; x.setAttribute('aria-label', en ? 'Dismiss' : '關閉');
        x.style.cssText = 'background:none;border:0;color:#fdfdfc;font-size:16px;cursor:pointer;padding:2px 6px';
        x.onclick = function () { bar.remove(); };
        bar.appendChild(txt); bar.appendChild(btn); bar.appendChild(x);
        document.body.appendChild(bar);
      }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(__checkUpdate, 4000); });
  else setTimeout(__checkUpdate, 4000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) __checkUpdate(); });

  /* ---------- 5. Sample preload + fetch cache (register first) ---------- */
  var sampleCache = null; // Promise<string>
  var origFetch = window.fetch.bind(window);
  function isSampleUrl(u) { return typeof u === 'string' && u.indexOf('samples/reservoir-loop') !== -1; }
  function loadSampleText() {
    if (!sampleCache) {
      sampleCache = origFetch('./samples/taipei-run.tcx.xml')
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
  /* Segment pause : seconds held at each segment boundary.
     Read by the patched timeline builder in lengths-*.js via
     window.__uxSegPause / __uxSegBounds (distance fractions), so
     preview and export share the same pause. */
  var SEG_PAUSE_OPTIONS = [0, 1, 1.5, 2, 3];
  var segPause = 1.5;
  try {
    var sp = parseFloat(localStorage.getItem('ux:segPause'));
    if (SEG_PAUSE_OPTIONS.indexOf(sp) !== -1) segPause = sp;
  } catch (e) {}
  window.__uxSegPause = segPause;
  /* Total time cap : user sets a TOTAL video length limit
     (opening + route + photo cards + pauses + ending), not the route
     playback time. The patched timeline builder in lengths-*.js reads
     window.__uxTotalCap (seconds, 0 = unlimited) and allocates:
     fixed segments first, photo-card time per placed photo, the rest
     to route speed. Extreme cases (many photos, tiny cap) compress
     card dwell via a final uniform warp so the cap always holds. */
  var totalCap = 0;
  try {
    var tc = parseFloat(localStorage.getItem('ux:totalCap'));
    if (tc >= 15 && tc <= 3600) totalCap = tc;
  } catch (e) {}
  window.__uxTotalCap = totalCap;
  window.__uxPhotoCount = window.__uxPhotoCount || 0;
  function setTotalCap(v) {
    totalCap = v;
    window.__uxTotalCap = v;
    try { localStorage.setItem('ux:totalCap', String(v)); } catch (e) {}
  }
  function fmtMS(sec) {
    sec = Math.max(0, Math.round(sec));
    return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
  }
  function parseMS(str) {
    var m = /^\s*(?:(\d+)\s*[:：]\s*)?(\d{1,2})\s*$/.exec(String(str || ''));
    if (!m) return null;
    var v = (m[1] ? parseInt(m[1], 10) * 60 : 0) + parseInt(m[2], 10);
    return v >= 15 && v <= 3600 ? v : null;
  }
  window.__uxSegBounds = [];
  function setSegPause(v) {
    segPause = v;
    window.__uxSegPause = v;
    try { localStorage.setItem('ux:segPause', String(v)); } catch (e) {}
  }
  window.__uxRebuildTimeline = function () {
    if (appPath() === '/flyover') rebuildTimeline();
  };
  function rebuildTimeline() {
    // The app rebuilds its timeline on container resize; nudge the
    // frame width by 1px and back so a pause change takes effect
    // without re-feeding the merged file.
    var frame = document.querySelector('[data-map] > div');
    if (!frame) return;
    frame.classList.add('ux-rebuild');
    setTimeout(function () { frame.classList.remove('ux-rebuild'); }, 350);
  }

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
    'Loading terrain and imagery…': '載入地形與影像中…',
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
    "The poster didn't finish": '海報未完成', 'Retry poster': '重試海報',

    /* --- 2026-12-26 全面測試修復: 殘留翻譯 --- */
    'Your activity,': '你的路線，', 'from above.': '從空中看。',
    'RESERVOIR LOOP': '台北淡水河畔跑步', 'SAMPLE': '範例', 'FLYOVER': '飛越', 'SAMPLE RUN · 3D FLYOVER': '範例跑步 · 3D 飛越',
    'TIME ×60': '時間 ×60', 'Reservoir Loop': '台北淡水河畔跑步', 'Reservoir Loop (sample)': '台北淡水河畔跑步（範例）',
    'Gaps, GPS jumps and broken altitude found and fixed before any charts.': '圖表之前，先找出並修正訊號缺口、GPS 跳點與損壞的海拔。',
    'Splits, pace and GAP, heart-rate and power zones, best efforts and every climb, linked to the map.': '分段、配速與坡度調整配速、心率與功率區間、最佳表現與每段爬坡，都連到地圖。',
    'Your route over high-resolution terrain, lit by the real sun, with your photos along the way.': '你的路線在高解析地形上飛行，依真實太陽光影，沿途放上你的照片。',
    'A video up to 4K or a poster, made on your device and sent straight to your apps.': '最高 4K 影片或海報，在你的裝置上完成，直接分享到你的 App。',
    'Read your training': '看懂你的訓練',
    'Past pace and heart rate: how fit and how fresh you are, what the hills were worth, and what you could race.': '從過去的配速與心率，看體能與疲勞、爬坡的價值，以及你能跑出的成績。',
    '12 weeks ago': '12 週前', 'race day': '比賽日',
    'Fitness, fatigue and form': '體能、疲勞與狀態',
    'Every activity in your library feeds a 42-day fitness curve and a 7-day fatigue curve. Form is the gap between them: when to push, and when you\'re fresh enough to race.': '資料庫裡每次活動都會餵進 42 天體能曲線與 7 天疲勞曲線，兩者的差距就是狀態：何時該衝、何時夠新鮮可以比賽。',
    'Fitness': '體能', 'Fatigue': '疲勞', 'Form on race day': '比賽日狀態', 'fresh': '新鮮',
    'Hills, measured': '爬坡，量化',
    'Grade-adjusted pace, VAM on every climb, and the steepest 100 m and kilometer.': '坡度調整配速、每段爬坡的爬升速率，以及最陡的 100 公尺與 1 公里。',
    'Drift and recovery': '心率漂移與恢復',
    'How far you go per heartbeat as the run wears on, and how fast your heart settles once you stop.': '跑到後段每跳心臟能跑多遠，以及停下來後心率降得多快。',
    'Power per kilo': '每公斤功率',
    'W′ balance shows how close you came to cracking. Add your weight for watts per kilo.': 'W′ 平衡顯示你離爆掉多近；填入體重可看每公斤瓦數。',
    'Half': '半馬', 'Marathon': '全馬', 'Races and streaks': '比賽與連續紀錄',
    '5K to marathon predicted from your best efforts, plus your longest streak and Eddington number.': '用最佳表現預測 5K 到全馬成績，加上最長連續紀錄與 Eddington 數。',
    'Everything in it': '全部功能',
    'Free, open source, and all of it runs in your browser.': '免費、開源，全部在你的瀏覽器執行。',
    'A map worth watching': '值得看的地圖',
    'High-resolution 3D terrain, down to 1 m where open lidar exists': '高解析 3D 地形，有開放光達處精細到 1 公尺',
    'Sky, light and haze from the real sun at your time of day': '依你活動時間的真實太陽，呈現天空、光影與霧氣',
    'Peaks with their heights, landmarks and 3D city buildings': '山峰高度、地標與 3D 城市建築',
    'Open from the globe and dive down to your start': '從地球開場，俯衝到你的起點',
    'Seven looks, from satellite to blueprint': '七種外觀，從衛星到藍圖',
    'Your story along the route': '路線上的你的故事',
    'Your photos pause the flyover where you took them: full screen, as a collage or a slideshow': '照片在拍攝地點讓飛越暫停：全屏、拼貼或幻燈片',
    'Race your best and last attempt as ghosts in 3D': '在 3D 裡跟自己的最佳與上次成績競速',
    'Fastest mile, biggest climb and other highlights on the map': '最快一英里、最大爬坡等亮點標在地圖上',
    'The weather that day, if you want it': '那天的天氣，想要就有',
    'Analysis that goes deep': '深入的分析',
    'Cycling power: training stress, zones, power curve, W′ balance and watts per kilo': '騎行功率：訓練壓力、區間、功率曲線、W′ 平衡與每公斤瓦數',
    'Heart-rate zones, cardiac drift, efficiency and recovery after you stop': '心率區間、心率漂移、效率與停下後的恢復',
    'Reps and recoveries detected in interval sessions': '偵測間歇訓練的組數與恢復',
    'Headwind and tailwind along the route': '沿途的逆風與順風',
    'Grade-adjusted pace, VAM on every climb and the steepest stretches': '坡度調整配速、每段爬坡爬升速率與最陡路段',
    'Videos made to share': '為分享而做的影片',
    '720p, 1080p or 4K; story, feed, square, landscape or cinema': '720p、1080p 或 4K；限動、貼文、方形、橫式或電影比例',
    'From 15 seconds to 5 minutes, with the stats you choose, grade-adjusted pace and climbing VAM included': '15 秒到 5 分鐘，數據自己選，含坡度調整配速與爬升速率',
    'Chase, drone, orbit and more camera moves': '跟隨、空拍、環繞等相機運動',
    'Share to your apps in one tap, or save a poster': '一鍵分享到你的 App，或存成海報',
    'A library of everything': '全部活動的資料庫',
    'Drop a whole Strava export: hundreds of files at once': '丟入整個 Strava 匯出檔：一次幾百個檔案',
    'Fly a whole day as one video, or any activities you pick, each with its own title card': '把一整天飛成一支影片，或任選活動，各自有標題卡',
    'A heatmap of everywhere you\'ve been': '你去過所有地方的熱力圖',
    'Fitness, fatigue and form, and weekly time in each heart-rate zone': '體能、疲勞、狀態，以及每週各心率區間時間',
    'Race predictions, streaks, your Eddington number, records and a yearly recap': '比賽預測、連續紀錄、Eddington 數、紀錄與年度回顧',
    'Kept in this browser for your next visit': '存在這個瀏覽器，下次來還在',
    'An app, if you like': '也可以當 App',
    'Install it to your home screen or desktop': '安裝到主畫面或桌面',
    'Opens offline once installed (maps still need a connection)': '安裝後可離線開啟（地圖仍需連線）',
    'Open or share GPX, TCX and FIT files straight into it': '直接開啟或分享 GPX、TCX、FIT 檔案進來',
    'Your files are never uploaded': '你的檔案永不上傳',
    'Where do I get a FIT, TCX or GPX file?': 'FIT、TCX 或 GPX 檔案去哪拿？',
    'Choose another file': '選擇其他檔案',
    /* flyover/export 設定 */
    'Off': '關', 'On': '開', 'Show': '顯示', 'Hide': '隱藏',
    'Sun lighting': '太陽光影', 'Real sun': '真實太陽', "Look's own": '外觀自帶',
    'Weather': '天氣', 'Haze': '霧氣', 'Light': '輕', 'Heavy': '重',
    'Photos': '照片', 'Add photos': '加入照片',
    'The flyover pauses where you took each photo and lets it fill the screen; photos taken together become a collage. Placed by location or time, and kept on this device.': '飛越會在每張照片的拍攝地點暫停並全屏顯示；同時拍的照片會拼貼。依位置或時間放置，只存在這台裝置。',
    '3D buildings': '3D 建築', 'Highlights': '亮點', 'On the map': '在地圖上',
    'Speed': '速度', 'Privacy': '隱私', 'Hide start and finish': '隱藏起訖點',
    'Space': '空白鍵', 'plays and pauses ·': '播放/暫停 ·', 'seek 5 s ·': '快轉 5 秒 ·',
    'switch route color. Terrain ×': '切換路線顏色。地形 ×',
    "Camera clearance uses the route's own elevation until terrain data loads.": '地形資料載入前，相機高度依路線本身海拔。',
    'Fun comparison': '趣味對照', 'Credit': '署名',
    '· “Made with Activity Visualizer” and its link': '·「Made with Activity Visualizer」與連結',
    'Overlays': '疊加資訊', 'End card with totals': '結尾總計卡',
    'Highlights on the map (fastest mile, climbs…)': '地圖亮點（最快一英里、爬坡…）',
    'Peak and landmark names': '山峰與地標名稱',
    '3D buildings in cities': '城市 3D 建築',
    'Weather (temperature live, conditions at the end)': '天氣（即時溫度、結尾天況）',
    'Light the map from the real sun (date and time of the activity; on Satellite, the sky too)': '依真實太陽照亮地圖（活動日期時間；衛星外觀含天空）',
    "The look's own, or from the weather when it's on.": '外觀自帶，或天氣開啟時依天氣。',
    /* library */
    'Your library': '你的資料庫', 'LIBRARY': '資料庫',
    'kept in this browser for your next visit': '存在這個瀏覽器，下次來還在',
    "This browser hasn't promised to keep it, and may clear it if space runs low or you stay away for a few weeks. Back it up": '瀏覽器不保證保留，空間不足或久未使用可能清除。請備份',
    'Period': '期間', 'Recap': '回顧', 'Heatmap': '熱力圖',
    'Race yourself': '跟自己競速', 'Activities': '活動',
    'One run. It counts.': '一次跑步，也算數。', 'Runs': '跑步次數',
    'Time moving': '移動時間', 'Longest run': '最長跑步',
    'Fastest 5K': '最快 5K', 'Longest streak': '最長連續',
    'Eddington number': 'Eddington 數', 'New ground': '新路線',
    'Race predictions': '比賽預測', 'your best': '你的最佳', 'Half marathon': '半馬',
    'When you head out': '你出門的時間', 'Personal records': '個人紀錄',
    '1 mile': '1 英里',
    /* check/overview/analysis */
    'Ready to analyze': '可以開始分析', 'Sport': '運動類型', 'Running': '跑步',
    'Started': '開始時間', 'Device': '裝置', 'Sample data': '範例資料',
    'Recorded': '紀錄時間', 'Laps': '圈數', 'Data audit': '資料檢查',
    'Select an item for details': '點項目看細節', 'Note': '注意',
    'GPS cleaned': 'GPS 已清理', 'Cadence doubled to steps/min': '步頻已換算為每分鐘步數',
    'Using file altitude (not verified)': '使用檔案海拔（未驗證）',
    'Settings': '設定', 'These change the analysis on every step.': '這些設定影響每一步的分析。',
    'Activity details': '活動詳情', 'Activity name': '活動名稱', 'Units': '單位',
    'Kilometers': '公里', 'Miles': '英里', 'Estimated': '估計', 'Max': '最高',
    'Resting': '靜息', 'Zones based on': '區間依據', '% of max': '最高心率 %',
    'HR reserve': '心率儲備', 'How zones are set': '區間如何設定',
    'Trim': '裁切', 'Cut time before you started or after you forgot to stop the watch.': '剪掉開始前或忘記停錶後的時間。',
    'Trim start': '裁切開頭', 'Trim end': '裁切結尾',
    'Hides the route near your start and finish on every map, the flyover and exports. Stats still use the whole activity.': '在所有地圖、飛越與匯出中隱藏起訖點附近路線；統計仍用完整活動。',
    'Different file': '換一個檔案', 'See overview': '看總覽',
    'elapsed': '總時間', 'stopped': '停留', 'from your device': '來自你的裝置',
    'Covered': '涵蓋', 'laps of a running track': '圈操場跑道',
    'Hide comparisons': '隱藏對照', 'Show comparisons': '顯示對照',
    "The map didn't load": '地圖載入失敗',
    "Map tiles couldn't be fetched. Check your connection; everything else still works.": '地圖圖磚抓不到，請檢查連線；其他功能仍可使用。',
    'Retry map': '重試地圖', 'Hard effort': '高強度',
    'of the time in zones 4–5, threshold and above.': '的時間在 4–5 區（閾值以上）。',
    'Run/walk rhythm': '跑走節奏', 'Second-half slowdown': '後半段變慢',
    'Also noted': '其他觀察', 'Weather': '天氣', 'Show weather': '顯示天氣',
    'Dig into the analysis': '深入分析',
    'Hover any chart, split or the map: everything moves together. Click a split, climb, rep or best effort to watch it in 3D.': '滑過圖表、分段或地圖，全部同步；點分段、爬坡、組數或最佳表現可在 3D 觀看。',
    'Charts': '圖表', 'Intervals': '間歇', 'Splits': '分段', 'Wind': '風',
    'Best efforts': '最佳表現', 'Efficiency': '效率', 'Plot over': '橫軸',
    'Time': '時間', 'Hover or tap to read': '滑過或點按讀取',
    'How this is calculated': '計算方式', 'Color by': '依此上色',
    'Zones estimated': '區間為估計',
    'Your session broken into reps and recoveries.': '把這次訓練拆成組數與恢復。',
    'detected from pace changes': '依配速變化偵測',
    'Consistency': '穩定度', 'Typical rep': '典型一組',
    'rep': '組', 'recovery': '恢復', 'Fastest': '最快', 'Last rep': '最後一組',
    'How reps are measured': '組數如何量測',
    'Hover a split to find it on the map and charts; click it to watch it in 3D.': '滑過分段在地圖與圖表定位；點按在 3D 觀看。',
    'per mi, moving time': '每英里，移動時間', 'Mile': '英里',
    'Compared with average': '與平均比較', 'slower': '較慢', 'faster': '較快',
    'Heart-rate zones': '心率區間', 'Time in zones': '各區間時間',
    'Maximum': '最大', 'Threshold': '閾值', 'Tempo': '節奏',
    'Endurance': '耐力', 'Recovery': '恢復',
    'Show weather and wind': '顯示天氣與風',
    'Map data ©': '地圖資料 ©', 'contributors · Tiles by': '貢獻者 · 圖磚',
    '· Terrain from': '· 地形來自', 'and': '與', '· Rendered with': '· 使用',
    'Made by': '作者', 'MIT License': 'MIT 授權', 'Source on GitHub': 'GitHub 原始碼',
  };
  var EN_DICT = {
    '路線，變成影片。': 'Your route, as a video.',
    '路線動畫': 'ROUTE ANIMATOR',
    '上傳 .fit / .gpx（可多選，合併多段路線），自動產生 3D 飛越影片。檔案只在你的手機處理，不上傳。': 'Upload .fit / .gpx files (pick several to merge routes) and get a 3D flyover video. Files stay on your phone.',
    '範例效果': 'Sample', '點此看範例飛越': 'Tap to watch the sample',
    '選擇檔案': 'Choose file', '先看範例路線': 'Watch the sample route',
    '範例影片': 'Sample video',
    '台北淡水河畔跑步': 'Taipei Riverside Run', '← Analysis': '← Load',
    '9.01 km · 1:18:00 · 平均心率 158': '9.01 km · 1:18:00 · Avg HR 158'
  };
  // Reverse map for zh-authored landing strings when switching to English is
  // handled by DICT entries above whose keys are the Chinese text.
  var originals = new WeakMap();
  function translateNode(node) {
    // React reuses text nodes for live values (playback clock, frame counts).
    // If the current value is not what we last wrote, the app updated it:
    // treat the new value as the original instead of writing the stale
    // cached text back (that froze the preview clock at 0:01).
    var rec = originals.get(node);
    if (!rec || (node.nodeValue !== rec.out && node.nodeValue !== rec.orig)) {
      rec = { orig: node.nodeValue, out: node.nodeValue };
      originals.set(node, rec);
    }
    var orig = rec.orig;
    var key = orig.trim();
    if (!key) return;
    var out = orig;
    if (lang === 'zh') {
      if (DICT[key]) out = orig.replace(key, DICT[key]);
      else out = patternZh(orig);
    } else if (EN_DICT[key]) {
      out = orig.replace(key, EN_DICT[key]);
    }
    rec.out = out;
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
      .replace(/Your files are processed in your browser and never uploaded\./g, '檔案在你的瀏覽器處理，永不上傳。')

      .replace(/This browser hasn.t promised to keep it, and may clear it if space runs low or you stay away for a few weeks\. Back it up/g, '瀏覽器不保證保留，空間不足或久未使用可能清除。請備份')
      .replace(/ to keep it safe/g, '')
      .replace(/← Analysis/g, '← 載入')
      .replace(/SAMPLE/g, '範例')
      .replace(/FLYOVER/g, '飛越')
      .replace(/^(\d+) min$/, '$1 分鐘')
      .replace(/Sun (\d+)° up, from the east\./g, '太陽在東方 $1° 高。')
      .replace(/Fetched from Open-Meteo for the area \(location rounded to ~10 km\) and the date\./g, '依地區（位置約略到 10 公里）與日期向 Open-Meteo 取得。')
      .replace(/The look's own; follows the weather when weather is on\./g, '外觀自帶；天氣開啟時依天氣。')
      .replace(/Time spent following you along the route \((\d+) 倍速\); the opening and ending add ~10 s\./g, '沿路線跟隨的時間（$1 倍速）；開場與結尾另加約 10 秒。')
      .replace(/Covered ≈ ([\d.]+) laps of a running track/g, '涵蓋 ≈ $1 圈操場跑道')
      .replace(/This doesn't look like a FIT file \(no \.FIT header\)\./g, '這看起來不像 FIT 檔案（沒有 .FIT 標頭）。')
      .replace(/Unsupported file[^.]*\./g, '不支援的檔案格式。請選擇 FIT、TCX、GPX 或 zip。')
      .replace(/checking elevation against terrain/g, '以地形核對海拔')
      .replace(/(\d+) notes · (\d+) passed/g, '$1 項注意 · $2 項通過')
      .replace(/(\d+) checks passed/g, '$1 項檢查通過')
      .replace(/What's in (.+), what was fixed, and how far to trust it\./g, '$1 的內容、修正了什麼、以及可信程度。')
      .replace(/Distance ([\d.]+) mi \(device\) vs ([\d.]+) mi \(GPS, ([−-][\d.]+%)\)/g, '距離 $1 mi（裝置）vs $2 mi（GPS，$3）')
      .replace(/Highest in this file: (\d+) bpm/g, '此檔案最高：$1 bpm')
      .replace(/Elevation: device altitude, smoothed over 40 m, 2\.5 m threshold, range ([^.]+)\./g, '海拔：裝置海拔，40 公尺平滑、2.5 公尺門檻，範圍 $1。')
      .replace(/About (\d+) s each, every ([\d:]+) \(≈([\d.]+) mi\)\. Heart rate dropped about (\d+) bpm in each\./g, '每次約 $1 秒，每 $2（≈$3 mi），心率每次降約 $4 bpm。')
      .replace(/(\d+)walk breaks/g, '$1 次走路休息')
      .replace(/You slowed in the second half compared with the first\./g, '後半段比前半段慢。')
      .replace(/Fastest 1 mile\. ([\d:]+) \/mi, anywhere in the activity\./g, '最快 1 英里 $1 /mi。')
      .replace(/Average steps per minute, stride about ([\d.]+) m\./g, '平均每分鐘步數，步幅約 $1 公尺。')
      .replace(/One stop\. 1 stop in total; they're fast-forwarded in the flyover\./g, '停留 1 次；飛越時會快轉。')
      .replace(/Mostly flat\. of climbing\./g, '大致平坦。')
      .replace(/See the temperature, wind and rain during this activity, and add them to your video\. This asks Open-Meteo \(free, no account\) for the weather near your route: only the date and a location rounded to about 10 km leave your device\./g, '看這次活動的溫度、風與雨，並加進影片。會向 Open-Meteo（免費、免帳號）查詢路線附近天氣：只有日期與約略到 10 公里的位置離開你的裝置。')
      .replace(/Intervals · (\d+) reps/g, '間歇 · $1 組')
      .replace(/([\d.]+)% consistent/g, '穩定度 $1%')
      .replace(/Rep (\d+) of (\d+)/g, '第 $1 / $2 組')
      .replace(/([+−-])?(\d+) s vs avg/g, '與平均差 $1$2 秒')
      .replace(/Then ([\d:]+) walk · HR (\d+) → (\d+) in (\d+) s \(([−-]\d+)\)/g, '接著走 $1 · 心率 $2 → $3（$4 秒，$5）')
      .replace(/Bars compare each split with your average of ([\d:]+) \/mi\. First half ([\d:]+) \/mi, second half ([\d:]+) \/mi\. GAP is the split's pace adjusted for hills\./g, '長條與平均 $1 /mi 比較；前半 $2 /mi、後半 $3 /mi。GAP 為坡度調整配速。')
      .replace(/max HR (\d+) · % of max/g, '最高心率 $1 · 最高 %')
      .replace(/See where the wind was against you and where it helped, worked out from the hour's wind and your direction at every point\. It uses the weather, which asks Open-Meteo \(free, no account\) for the date and a location rounded to about 10 km\./g, '看哪裡逆風、哪裡順風，依該小時風向與你每點的方向計算。會向 Open-Meteo（免費、免帳號）查詢日期與約略到 10 公里的位置。')
      .replace(/(\d+) active day/g, '$1 個活動日')
      .replace(/(\d+) h (\d+) min/g, '$1 小時 $2 分')
      .replace(/([\d:]+) per run on average/g, '平均每次 $1')
      .replace(/From your device's altitude in 1 of 1, not terrain-corrected\./g, '來自裝置海拔，未做地形校正。')
      .replace(/(\d+) day\b/g, '$1 天')
      .replace(/week\b/g, '週')
      .replace(/in a row at best/g, '最佳連續')
      .replace(/(\d+) days of 1\+ mi\. (\d+) more day of 2\+ for 2\./g, '$1 天超過 1 mi；再 $2 天超過 2 mi 達 2。')
      .replace(/% of the way was somewhere you hadn't been before/g, '% 的路程是沒去過的地方')
      .replace(/· most new:/g, '· 最新：')
      .replace(/from your ([\d.]+) km/g, '依你的 $1 km')
      .replace(/Riegel's formula on your fastest run efforts of 3 km or more/g, '以 3 km 以上最快表現套 Riegel 公式')
      .replace(/\(time × \(distance ratio\)\^1\.06\)\. It assumes you've trained for the distance, so longer races read optimistic if you haven't\./g, '（時間 × 距離比^1.06）。假設你有為該距離訓練，否則長距離預測偏樂觀。')
      .replace(/Most often around (\d+) (AM|PM)\./g, '最常在 $2 $1 點左右。')
      .replace(/Local time where each activity was recorded\./g, '各活動紀錄地的當地時間。')
      .replace(/Fastest stretch of each distance inside any/g, '任一活動中各距離的最快路段')
      .replace(/, from your files only\./g, '，只依你的檔案。')
      .replace(/run\b/g, '跑步')
;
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
    '#ux-steps{position:relative;z-index:1;background:rgba(253,253,252,.94);backdrop-filter:blur(10px);border-bottom:1px solid rgba(43,43,40,.08)}',
    '#ux-steps .in{max-width:430px;margin:0 auto;padding:10px 28px;display:flex;align-items:center;gap:6px}',
    '#ux-steps .st{display:flex;align-items:center;gap:6px;font-size:11px;color:#2b2b28;opacity:.42;white-space:nowrap}',
    '#ux-steps .st .n{width:18px;height:18px;border-radius:50%;border:1px solid rgba(43,43,40,.35);display:flex;align-items:center;justify-content:center;font-size:10px}',
    '#ux-steps .st.on{opacity:1;font-weight:500}',
    '#ux-steps .st.on .n{background:#2b2b28;color:#fff;border-color:#2b2b28}',
    '#ux-steps .st.done{opacity:.75}',
    '#ux-steps .st.clickable{cursor:pointer}',
    '#ux-steps .bar{flex:1;height:1px;background:rgba(43,43,40,.16);min-width:8px}',
    '.ux-toggle{display:flex;width:100%;align-items:center;justify-content:space-between;background:#fff;border:1px solid rgba(43,43,40,.12);border-radius:16px;padding:14px 16px;font-size:13px;font-weight:400;color:#2b2b28;cursor:pointer;margin:18px 0 4px}',
    '.ux-toggle .chev{opacity:.5;font-size:12px}',
    '.ux-thumb{display:block;width:56px;height:36px;border-radius:8px;overflow:hidden;margin:0 auto 5px;box-shadow:inset 0 0 0 1px rgba(43,43,40,.10);flex:none}',
    '.ux-thumb svg{display:block;width:100%;height:100%}',
    'button.ux-has-thumb{flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;text-align:center!important;gap:2px;border-radius:14px!important;padding:8px 6px 7px!important;width:78px;min-height:66px;font-size:11.5px!important;line-height:1.3!important;white-space:normal!important}',
    'main div:has(>button.ux-has-thumb){display:flex!important;flex-wrap:wrap;gap:8px;align-items:stretch}',
    'main section{margin-bottom:14px}',
    '#ux-step2 .name-row{display:flex;align-items:center;gap:8px;margin-top:12px}',
    '#ux-step2 .name-input{flex:1;min-width:0;font-size:18px;font-weight:400;line-height:1.35;color:#2b2b28;background:transparent;border:0;border-bottom:1px dashed rgba(43,43,40,.35);padding:2px 0 5px;outline:none;font-family:inherit}',
    '#ux-step2 .name-input:focus{border-bottom:1px solid #2b2b28}',
    '#ux-step2 .name-edit{font-size:11px;opacity:.55;white-space:nowrap}',
    '#ux-progress{position:fixed;left:14px;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:10001;background:rgba(255,255,255,.95);backdrop-filter:blur(12px);border:1px solid rgba(43,43,40,.12);border-radius:18px;padding:14px 16px;box-shadow:0 12px 32px rgba(60,80,65,.22);display:none;pointer-events:none;color:#2b2b28}',
    '#ux-progress.show{display:block}',
    '#ux-progress .row{display:flex;justify-content:space-between;align-items:baseline;font-size:12px;margin-bottom:9px}',
    '#ux-progress .pct{font-size:15px;font-weight:500;font-variant-numeric:tabular-nums}',
    '#ux-progress .track{height:6px;border-radius:3px;background:rgba(43,43,40,.12);overflow:hidden}',
    '#ux-progress .fill{height:100%;width:0%;background:#2b2b28;border-radius:3px;transition:width .08s linear}',
    '#ux-progress .sub{font-size:11px;opacity:.62;margin-top:8px;font-variant-numeric:tabular-nums}',
    '#ux-tileprog{position:fixed;left:14px;right:14px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:10001;background:rgba(255,255,255,.95);backdrop-filter:blur(12px);border:1px solid rgba(43,43,40,.12);border-radius:18px;padding:14px 16px;box-shadow:0 12px 32px rgba(60,80,65,.22);display:none;pointer-events:none;color:#2b2b28;font-weight:300}',
    '#ux-tileprog.show{display:block}',
    '#ux-tileprog.err{pointer-events:auto}',
    '#ux-tileprog .row{display:flex;justify-content:space-between;align-items:baseline;font-size:12px;margin-bottom:9px}',
    '#ux-tileprog .pct{font-size:15px;font-weight:500;font-variant-numeric:tabular-nums}',
    '#ux-tileprog .track{height:6px;border-radius:3px;background:rgba(43,43,40,.12);overflow:hidden}',
    '#ux-tileprog .fill{height:100%;width:0%;background:#2b2b28;border-radius:3px;transition:width .3s ease}',
    '#ux-tileprog .sub{font-size:11px;opacity:.62;margin-top:8px;font-variant-numeric:tabular-nums;line-height:1.6}',
    '#ux-tileprog .retry{display:none;margin-top:12px;width:100%;background:#2b2b28;color:#fff;text-align:center;padding:12px;border-radius:999px;font-size:13px;font-weight:500;border:0;cursor:pointer}',
    '#ux-tileprog.err .retry{display:block}',

    '#ux-toast{position:fixed;left:14px;right:14px;top:calc(14px + env(safe-area-inset-top));z-index:10003;background:rgba(255,255,255,.97);border:1px solid rgba(43,43,40,.14);border-radius:16px;padding:13px 15px;box-shadow:0 12px 32px rgba(60,80,65,.22);display:none;color:#2b2b28;font-size:12.5px;line-height:1.6}',
    '#ux-toast.show{display:flex;gap:10px;align-items:flex-start}',
    '#ux-toast .msg{flex:1}',
    '#ux-toast button{background:none;border:0;font-size:14px;opacity:.55;cursor:pointer;padding:0}',
    '#ux-toast .spin{width:14px;height:14px;border-radius:50%;border:2px solid rgba(43,43,40,.2);border-top-color:#2b2b28;animation:uxspin .8s linear infinite;flex:none;margin-top:2px}',
    '@keyframes uxspin{to{transform:rotate(360deg)}}',
    'h1{font-size:18px!important;font-weight:400!important}',
    'main .text-4xl{font-size:18px!important;font-weight:400!important}',
    'main .text-3xl{font-size:20px!important;font-weight:400!important}',
    'main .text-2xl{font-size:18px!important;font-weight:400!important}',
    /* Step 2 stop page (2026-12-26: load stops here, not auto-preview) */
    '#ux-step2{position:fixed;inset:0;z-index:10000;background:#fdfdfc;color:#2b2b28;overflow-y:auto;display:none;font-weight:300}',
    '#ux-step2.show{display:block}',
    '#ux-step2 .wrap{max-width:430px;margin:0 auto;padding:26px 28px 36px;display:flex;flex-direction:column;min-height:100%;box-sizing:border-box}',
    '#ux-step2 .steps{display:flex;align-items:center;gap:6px;margin-bottom:30px}',
    '#ux-step2 .steps .st{display:flex;align-items:center;gap:6px;font-size:11px;opacity:.42;white-space:nowrap}',
    '#ux-step2 .steps .st .n{width:18px;height:18px;border-radius:50%;border:1px solid rgba(43,43,40,.35);display:flex;align-items:center;justify-content:center;font-size:10px}',
    '#ux-step2 .steps .st.on{opacity:1;font-weight:500}',
    '#ux-step2 .steps .st.on .n{background:#2b2b28;color:#fff;border-color:#2b2b28}',
    '#ux-step2 .steps .st.done{opacity:.75}',
    '#ux-step2 .steps .bar{flex:1;height:1px;background:rgba(43,43,40,.16);min-width:8px}',
    '#ux-step2 .kicker{font-size:9px;letter-spacing:.24em;opacity:.5;font-weight:500}',
    '#ux-step2 h1{margin:12px 0 6px;font-size:18px;font-weight:400;line-height:1.35;word-break:break-word}',
    '#ux-step2 .date{font-size:11.5px;line-height:1.75;opacity:.65}',
    '#ux-step2 .map{height:215px;border-radius:22px;position:relative;overflow:hidden;margin-top:24px;box-shadow:0 14px 32px rgba(60,80,65,.20);background:radial-gradient(130% 95% at 25% 0%,#d7e4d2,#a9c0a4 40%,#74917c 75%,#52705e 100%)}',
    '#ux-step2 .map svg{position:absolute;inset:0;width:100%;height:100%}',
    '#ux-step2 .hud{position:absolute;left:14px;right:14px;bottom:12px;color:#fff;font-size:10px;display:flex;justify-content:space-between;text-shadow:0 1px 6px rgba(0,0,0,.45)}',
    '#ux-step2 .stats{display:flex;flex-wrap:wrap;padding:20px 0 0;font-variant-numeric:tabular-nums}',
    '#ux-step2 .stats .s{text-align:left;width:33.33%;padding:0 6px 16px 0;box-sizing:border-box}',
    '#ux-step2 .stats .v{font-size:15px;font-weight:400;white-space:nowrap}',
    '#ux-step2 .stats .l{font-size:10px;opacity:.55;margin-top:3px;letter-spacing:.06em}',
    '#ux-step2 .stats .sub2{font-size:10px;opacity:.5;margin-top:2px;line-height:1.5;word-break:break-word}',
    '#ux-step2 .spacer{flex:1;min-height:44px}',
    '#ux-step2 .cta{background:#2b2b28;color:#fff;text-align:center;padding:14px;border-radius:999px;font-size:13px;font-weight:500;border:0;width:100%;cursor:pointer}',
    '#ux-step2 .secondary{background:#fff;color:#2b2b28;text-align:center;padding:13px;border-radius:999px;font-size:13px;font-weight:400;border:1px solid rgba(43,43,40,.16);width:100%;cursor:pointer;margin-bottom:12px}',
    '#ux-step2 .ghost{text-align:center;padding:12px;font-size:11.5px;opacity:.6;background:none;border:0;width:100%;cursor:pointer;color:#2b2b28}',
    /* Settings confirm bar (2026-12-26: changes stage until confirmed) */
    '#ux-confirm{position:fixed;left:14px;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:10002;background:rgba(255,255,255,.97);backdrop-filter:blur(12px);border:1px solid rgba(43,43,40,.14);border-radius:18px;padding:14px 16px;box-shadow:0 12px 32px rgba(60,80,65,.25);display:none;color:#2b2b28;font-weight:300}',
    '#ux-confirm.show{display:block}',
    '#ux-confirm .msg{font-size:12.5px;line-height:1.6;margin-bottom:12px}',
    '#ux-confirm .btns{display:flex;gap:10px}',
    '#ux-confirm .cancel{flex:1;background:#fff;color:#2b2b28;border:1px solid rgba(43,43,40,.18);padding:12px;border-radius:999px;font-size:13px;cursor:pointer}',
    '#ux-confirm .apply{flex:2;background:#2b2b28;color:#fff;border:0;padding:12px;border-radius:999px;font-size:13px;font-weight:500;cursor:pointer}',
    /* Staged setting : paint the new choice as selected right
       away and the old one as unselected -- no pending dot. The preview
       still waits for confirm. */
    'html body button.ux-has-thumb.ux-staged-sel{background:#f0f0ed!important;border:2px solid #2b2b28!important;padding:7px 5px 6px!important;font-weight:500!important}',
    'html body button.ux-has-thumb.ux-staged-off{background:#fdfdfc!important;border:1px solid rgba(43,43,40,.12)!important;padding:8px 6px 7px!important;font-weight:400!important}',
    'html body [data-ux-collapse] [role="group"]>button:not(.ux-has-thumb).ux-staged-sel,html body main fieldset [role="group"]>button:not(.ux-has-thumb).ux-staged-sel,.ux-pause-group button.ux-staged-sel{background:#2b2b28!important;color:#fff!important;font-weight:500!important}',
    'html body [data-ux-collapse] [role="group"]>button:not(.ux-has-thumb).ux-staged-off,html body main fieldset [role="group"]>button:not(.ux-has-thumb).ux-staged-off,.ux-pause-group button.ux-staged-off{background:#f4f4f2!important;color:rgba(43,43,40,.72)!important;font-weight:400!important}',
    'label.ux-staged-sel{background:#f0f0ed!important;border-radius:10px}',
    'label.ux-staged-off{opacity:.55}',
    'input.ux-staged-sel{outline:2px solid #2b2b28;outline-offset:2px}',
    'input[aria-label="Playback position"]{touch-action:none}',
    '.ux-simple-hide{display:none!important}',
    '.ux-collapse-hidden{opacity:0!important;pointer-events:none!important;position:relative;z-index:-1}',
    '.ux-simple-panel{background:#fff;border:1px solid rgba(43,43,40,.09);border-radius:20px;padding:16px;margin:8px 0;box-shadow:0 8px 24px rgba(60,80,65,.07)}',
    '.ux-simple-panel .lbl{font-size:11px;font-weight:500;letter-spacing:.10em;color:rgba(43,43,40,.55);margin:14px 0 6px}',
    '.ux-simple-panel .lbl:first-child{margin-top:0}',
    '.ux-simple-panel .opts{display:flex;flex-direction:column;gap:2px;background:#fdfdfc;border:1px solid rgba(43,43,40,.09);border-radius:16px;padding:6px}',
    /* alignment: fixed columns, all left-aligned. The thumb
       must reset the old centred-thumbnail margin (0 auto 5px) or
       the three columns spread across the row. */
    '.ux-simple-panel .opts>button{display:flex!important;align-items:center;justify-content:flex-start!important;gap:10px;width:100%;height:46px;min-height:46px;box-sizing:border-box;padding:8px 10px;border:0;border-radius:10px;background:transparent;color:#2b2b28;font-size:12.5px;text-align:left;cursor:pointer;font-family:inherit}',
    '.ux-simple-panel .opts>button.on{background:#f0f0ed;font-weight:500}',
    '.ux-simple-panel .ux-check{width:20px;height:20px;flex:none;border:1.5px solid rgba(43,43,40,.35);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:13px;color:transparent;margin:0}',
    '.ux-simple-panel button.on .ux-check{background:#2b2b28;border-color:#2b2b28;color:#fff}',
    '.ux-simple-panel .ux-thumb{width:46px;height:30px;flex:none;border-radius:6px;overflow:hidden;margin:0!important}',
    '.ux-simple-panel .ux-name{flex:none;text-align:left;margin:0}',
    '.ux-simple-panel .ux-pause-group{margin-top:0}',
    '.ux-simple-panel .ux-pause-group .lbl{margin:14px 0 6px}',
    '.ux-simple-panel .ux-thumb svg{width:100%;height:100%;display:block}',
    '.ux-simple-panel .ux-spacer{width:46px;height:30px;flex:none;margin:0!important}',
    '.ux-cap-row{display:flex;align-items:center;gap:10px;padding:8px 10px}',
    '.ux-cap-row input[type=range]{flex:1;accent-color:#2b2b28;min-width:0}',
    '.ux-cap-row input[type=text]{width:58px;flex:none;padding:7px 4px;border:1px solid rgba(43,43,40,.20);border-radius:9px;font-size:13px;text-align:center;font-family:inherit;font-variant-numeric:tabular-nums;background:#fff;color:#2b2b28}',
    '.ux-cap-est{font-size:11.5px;color:rgba(43,43,40,.62);padding:2px 10px 8px;font-variant-numeric:tabular-nums}',
    '.ux-cap-off{opacity:.55}',
    '.ux-simple-panel .photos-btn{width:100%;padding:13px;border-radius:999px;border:1px solid rgba(43,43,40,.16);background:#fff;color:#2b2b28;font-size:13px;cursor:pointer;font-family:inherit}',
    /* Multi-route merge  */
    '#ux-step2 .seg-list{display:flex;flex-direction:column;gap:12px;margin-top:22px}',
    '#ux-step2 .seg{display:flex;gap:12px;background:#fff;border:1px solid rgba(43,43,40,.10);border-radius:18px;padding:12px}',
    '#ux-step2 .seg-thumb{width:72px;height:48px;border-radius:10px;overflow:hidden;flex:none;box-shadow:inset 0 0 0 1px rgba(43,43,40,.08)}',
    '#ux-step2 .seg-thumb svg{display:block;width:100%;height:100%}',
    '#ux-step2 .seg-main{flex:1;min-width:0}',
    '#ux-step2 .seg-top{display:flex;align-items:center;gap:8px}',
    '#ux-step2 .seg-idx{width:20px;height:20px;border-radius:50%;color:#fff;font-size:11px;font-weight:500;display:flex;align-items:center;justify-content:center;flex:none}',
    '#ux-step2 .seg-label{flex:1;min-width:0;font-size:13.5px;font-weight:400;color:#2b2b28;background:transparent;border:0;border-bottom:1px dashed rgba(43,43,40,.30);padding:2px 0 4px;outline:none;font-family:inherit}',
    '#ux-step2 .seg-label:focus{border-bottom:1px solid #2b2b28}',
    '#ux-step2 .seg-meta{font-size:11px;opacity:.62;margin-top:6px;font-variant-numeric:tabular-nums;line-height:1.6}',
    '#ux-step2 .seg-actions{display:flex;align-items:center;gap:8px;margin-top:10px}',
    '#ux-step2 .seg-actions button{background:#fff;border:1px solid rgba(43,43,40,.16);color:#2b2b28;border-radius:999px;min-width:38px;height:34px;padding:0 12px;font-size:12.5px;cursor:pointer;font-family:inherit}',
    '#ux-step2 .seg-actions button:disabled{opacity:.32;cursor:default}',
    '#ux-step2 .seg-color{display:flex;align-items:center;gap:7px;font-size:12px;cursor:pointer;margin-right:auto}',
    '#ux-step2 .seg-color input[type=color]{width:34px;height:34px;border:1px solid rgba(43,43,40,.16);border-radius:50%;padding:0;background:#fff;cursor:pointer;-webkit-appearance:none;appearance:none}',
    '#ux-step2 .seg-color input[type=color]::-webkit-color-swatch-wrapper{padding:2px}',
    '#ux-step2 .seg-color input[type=color]::-webkit-color-swatch{border:0;border-radius:50%}',
    '#ux-step2 .m-note{font-size:11px;line-height:1.7;opacity:.58;margin-top:18px}',
    '#ux-seg-card{position:fixed;left:50%;top:calc(152px + env(safe-area-inset-top));transform:translateX(-50%) translateY(-6px);z-index:10001;width:min(330px,calc(100vw - 44px));background:rgba(16,20,26,.94);color:#fff;border-radius:18px;padding:16px 20px 15px;text-align:center;box-shadow:0 16px 40px rgba(0,0,0,.35);pointer-events:none;opacity:0;transition:opacity .35s ease,transform .35s ease;font-weight:300}',
    '#ux-seg-card.show{opacity:1;transform:translateX(-50%) translateY(0)}',
    '#ux-seg-card .bar{height:4px;border-radius:2px;margin:0 auto 12px;width:56px}',
    '#ux-seg-card .eyebrow{font-size:10px;letter-spacing:.18em;opacity:.72;font-weight:500}',
    '#ux-seg-card .title{font-size:17px;font-weight:500;line-height:1.35;margin-top:6px;word-break:break-word}',
    '#ux-seg-card .sub{font-size:11.5px;opacity:.75;margin-top:6px;font-variant-numeric:tabular-nums}',
    /* Settings menu redesign : light, fine type, even grid */
    '[data-ux-collapse] section,main fieldset{background:#fff!important;border:1px solid rgba(43,43,40,.09)!important;border-radius:20px!important;padding:20px!important;box-shadow:0 8px 24px rgba(60,80,65,.07)}',
    '[data-ux-collapse] section h2,main fieldset legend{font-size:13px!important;font-weight:500!important;letter-spacing:.08em;color:#2b2b28;margin:0 0 4px}',
    '[data-ux-collapse] .text-label{font-size:11px!important;font-weight:500!important;letter-spacing:.10em;color:rgba(43,43,40,.55)!important;margin-top:14px}',
    '[data-ux-collapse] section>div,main fieldset>div{row-gap:6px!important}',
    /* thumbnail option groups: even 3-column grid */
    '[data-ux-collapse] [role="group"]:has(>button.ux-has-thumb),main fieldset [role="group"]:has(>button.ux-has-thumb){display:grid!important;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}',
    'button.ux-has-thumb{width:auto!important;min-height:0!important;padding:8px 6px 7px!important;border-radius:14px!important;background:#fdfdfc!important;border:1px solid rgba(43,43,40,.12)!important;color:#2b2b28!important;font-weight:400!important}',
    'button.ux-has-thumb .ux-thumb{width:100%!important;height:42px!important;border-radius:9px;margin:0 0 6px!important}',
    'button.ux-has-thumb[aria-pressed="true"]{background:#f0f0ed!important;border:2px solid #2b2b28!important;padding:7px 5px 6px!important;font-weight:500!important}',
    /* pill option groups: segmented, even */
    '[data-ux-collapse] [role="group"]:not(:has(>button.ux-has-thumb)),main fieldset [role="group"]:not(:has(>button.ux-has-thumb)){display:flex!important;flex-wrap:wrap;gap:6px;width:100%}',
    '[data-ux-collapse] [role="group"]>button:not(.ux-has-thumb),main fieldset [role="group"]>button:not(.ux-has-thumb){flex:1 1 auto;min-height:36px!important;padding:8px 10px!important;border-radius:999px!important;background:#f4f4f2!important;border:1px solid transparent!important;color:rgba(43,43,40,.72)!important;font-size:12px!important;font-weight:400!important;white-space:nowrap}',
    '[data-ux-collapse] [role="group"]>button:not(.ux-has-thumb)[aria-pressed="true"],main fieldset [role="group"]>button:not(.ux-has-thumb)[aria-pressed="true"]{background:#2b2b28!important;color:#fff!important;font-weight:500!important}',
    '[data-ux-collapse] [role="group"]>button:disabled,main fieldset [role="group"]>button:disabled{opacity:.35!important}',
    /* colour swatches stay circles, even row */
    '[data-ux-collapse] button[aria-label][style*="background"]{flex:none!important}',
    '[data-ux-collapse] input[type="range"],main fieldset input[type="range"]{width:100%;accent-color:#2b2b28}',
    '[data-ux-collapse] p,main fieldset p{font-size:11px!important;line-height:1.65!important;color:rgba(43,43,40,.58)!important}',
    '[data-ux-collapse] [role="group"],main fieldset [role="group"]{background:transparent!important;border:0!important;padding:0!important;border-radius:0!important}',
    '[data-ux-collapse] [role="group"]>button:not(.ux-has-thumb),main fieldset [role="group"]>button:not(.ux-has-thumb){flex:1 1 21%}',
    /* Preview frame alignment + scroll stability : the app sizes
       the portrait frame from dvh, so on iOS the frame was narrower
       than its card (black side bars, title card misaligned with the
       map) and every Safari toolbar show/hide resized it, rebuilding
       the timeline and making the preview jump while scrolling.
       Pin the frame to the card width; aspect-ratio still applies. */
    'html{overflow-anchor:none}',
    '[data-map]>div{width:100%!important;max-width:100%!important;margin-left:auto;margin-right:auto}',
    '[data-map]>div.ux-rebuild{width:calc(100% - 1px)!important}',
    /* Segment pause option  */
    '.ux-pause-group{margin-top:14px}',
    '.ux-pause-group .lbl{font-size:11px;font-weight:500;letter-spacing:.10em;color:rgba(43,43,40,.55);margin-bottom:8px}',
    '.ux-pause-group .opts{display:flex;gap:6px}',
    '.ux-pause-group button{flex:1;min-height:36px;padding:8px 4px;border-radius:999px;background:#f4f4f2;border:1px solid transparent;color:rgba(43,43,40,.72);font-size:12px;font-weight:400;cursor:pointer;font-family:inherit}',
    '.ux-pause-group button[aria-pressed="true"]{background:#2b2b28;color:#fff;font-weight:500}',
    '.ux-pause-group .opts>button .ux-name{flex:none;text-align:left;margin:0}',
    '.ux-pause-group .opts>button .ux-check{margin:0}',
    /* spacer keeps the pause name in the same third column as the
       map-style / route-color names */
    '.ux-pause-group .opts>button .ux-spacer{width:46px;height:30px;flex:none;margin:0!important}',
    '#ux-step2 .ux-pause-group{margin-top:22px}',
    /* Checklist settings : every
       option group is a one-per-row checklist -- checkbox left, small
       thumbnail when the group has one, then the name. Single-select
       groups keep exactly one tick (ticking a new row unticks the old
       one immediately); multi-select groups tick per row. The tick
       moves instantly; the preview still waits for confirm. */
    'html body [data-ux-collapse] [role="group"],html body main fieldset [role="group"],html body .ux-pause-group .opts,html body .ux-check-list{display:flex!important;flex-direction:column!important;gap:2px!important;width:100%;background:#fdfdfc;border:1px solid rgba(43,43,40,.09);border-radius:16px;padding:6px!important;box-sizing:border-box}',
    'html body [data-ux-collapse] [role="group"]>button.ux-check-row,html body main fieldset [role="group"]>button.ux-check-row,html body .ux-pause-group .opts>button.ux-check-row,html body button.ux-check-row{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;text-align:left!important;gap:10px;width:100%!important;min-height:44px;padding:8px 10px!important;border:0!important;border-radius:10px!important;background:transparent!important;color:#2b2b28!important;font-size:12.5px!important;font-weight:400!important;line-height:1.35!important;white-space:normal!important;box-shadow:none!important;cursor:pointer;font-family:inherit}',
    'html body [data-ux-collapse] [role="group"]>button.ux-check-row.ux-check-on,html body main fieldset [role="group"]>button.ux-check-row.ux-check-on,html body .ux-pause-group .opts>button.ux-check-row.ux-check-on,html body button.ux-check-row.ux-check-on{background:#f0f0ed!important;font-weight:500!important}',
    'html body button.ux-check-row.ux-staged-sel{background:#f0f0ed!important;color:#2b2b28!important;border:0!important;padding:8px 10px!important;font-weight:500!important}',
    'html body button.ux-check-row.ux-staged-off{background:transparent!important;color:#2b2b28!important;border:0!important;padding:8px 10px!important;font-weight:400!important;opacity:1!important}',
    'html body button.ux-check-row:disabled{opacity:.38!important;cursor:default}',
    '.ux-check{width:20px;height:20px;border-radius:6px;border:1.5px solid rgba(43,43,40,.38);display:inline-flex;align-items:center;justify-content:center;flex:none;font-size:13px;line-height:1;color:transparent;background:#fff;box-sizing:border-box}',
    'button.ux-check-on .ux-check{background:#2b2b28;border-color:#2b2b28;color:#fff}',
    'button.ux-check-row .ux-thumb{width:46px!important;height:30px!important;margin:0!important;border-radius:7px!important;flex:none}',
    'button.ux-check-row>svg{width:28px;height:24px;flex:none}',
    'button.ux-check-row>span[style*="background"]{width:22px!important;height:22px!important;flex:none;transform:none!important;box-shadow:inset 0 0 0 1px rgba(43,43,40,.18)!important}',
    'button.ux-check-row>span[style*="background"] svg{display:none}',
    '.ux-check-name{flex:1;min-width:0}',
    /* native checkbox rows match the checklist rows */
    '[data-ux-collapse] label:has(>input[type="checkbox"]),main fieldset label:has(>input[type="checkbox"]){display:flex!important;align-items:center;gap:10px;min-height:44px;padding:8px 10px;border-radius:10px;font-size:12.5px!important;color:#2b2b28;cursor:pointer;box-sizing:border-box}',
    '[data-ux-collapse] label:has(>input[type="checkbox"]:checked),main fieldset label:has(>input[type="checkbox"]:checked){background:#f0f0ed;font-weight:500}',
    '[data-ux-collapse] input[type="checkbox"],main fieldset input[type="checkbox"]{width:20px;height:20px;flex:none;accent-color:#2b2b28;margin:0}',
    'label.ux-staged-off{opacity:1!important;background:transparent!important;font-weight:400!important}',
    /* beat the older grid/pill rules on specificity */
    'html body [data-ux-collapse] [role="group"]:has(>button.ux-has-thumb),html body main fieldset [role="group"]:has(>button.ux-has-thumb){display:flex!important;flex-direction:column!important}',
    'html body [data-ux-collapse] [role="group"]>button.ux-check-row[aria-pressed],html body main fieldset [role="group"]>button.ux-check-row[aria-pressed],html body [data-ux-collapse] button.ux-check-row[aria-checked],html body main fieldset button.ux-check-row[aria-checked]{background:transparent!important;color:#2b2b28!important;border:0!important;border-radius:10px!important;padding:8px 10px!important}',
    'html body [data-ux-collapse] [role="group"]>button.ux-check-row.ux-check-on[aria-pressed],html body main fieldset [role="group"]>button.ux-check-row.ux-check-on[aria-pressed],html body [data-ux-collapse] button.ux-check-row.ux-check-on[aria-checked],html body main fieldset button.ux-check-row.ux-check-on[aria-checked]{background:#f0f0ed!important;color:#2b2b28!important;font-weight:500!important}'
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
    'Overhead': 'M10 28 C20 10 34 30 44 8', '正上方': 'M10 28 C20 10 34 30 44 8',
    'Free orbit': 'M12 24 a14 10 0 1 1 28 0 a14 10 0 1 1 -28 0', '自由環繞': 'M12 24 a14 10 0 1 1 28 0 a14 10 0 1 1 -28 0'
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
      if (b.querySelector('svg,img')) return; // app already drew an icon (export format cards)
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

  /* ---------- checklist rows  ----------
     Every setting option becomes a checklist row: checkbox on the
     left, small thumbnail when present, then the name. The tick shows
     the effective selection -- staged choice first (instant switch,
     old row unticks), otherwise the app's aria-pressed/aria-checked. */
  var SWATCH_ZH = {
    'Signature orange': '招牌橘', 'Blue': '藍', 'Lime': '萊姆綠',
    'Magenta': '洋紅', 'Yellow': '黃', 'White': '白', 'Red': '紅',
    'Violet': '紫', 'Cyan': '青', 'Mint': '薄荷綠'
  };
  var CHECK_ROW_SEL =
    '[data-ux-collapse] [role="group"] > button,' +
    'main fieldset [role="group"] > button,' +
    '.ux-pause-group .opts > button,' +
    '[data-ux-collapse] button[role="radio"],' +
    'main fieldset button[role="radio"]';
  function addChecks() {
    document.querySelectorAll(CHECK_ROW_SEL).forEach(function (b) {
      b.classList.add('ux-check-row');
      if (b.getAttribute('role') === 'radio' && b.parentElement &&
          b.parentElement.getAttribute('role') !== 'group') {
        b.parentElement.classList.add('ux-check-list');
      }
      if (!b.querySelector(':scope > .ux-check')) {
        var box = document.createElement('span');
        box.className = 'ux-check';
        box.setAttribute('data-ux', 'check');
        box.setAttribute('aria-hidden', 'true');
        box.textContent = '✓';
        b.insertBefore(box, b.firstChild);
      }
      // Colour swatches carry only an aria-label; give the row a name.
      var aria = b.getAttribute('aria-label');
      if (aria && SWATCH_ZH[aria] && !b.querySelector('.ux-check-name')) {
        var nm = document.createElement('span');
        nm.className = 'ux-check-name';
        nm.setAttribute('data-ux-swatch', aria);
        b.appendChild(nm);
      }
    });
  }
  var paintingPending = false;
  function syncChecks() {
    // React re-renders wipe staged classes and reset controlled
    // checkboxes; re-apply the staged marks on every refresh.
    if (!paintingPending && typeof pendingSettings !== 'undefined' &&
        pendingSettings.length) {
      paintPending();
      return;
    }
    addChecks();
    document.querySelectorAll('button.ux-check-row').forEach(function (b) {
      var on;
      if (b.classList.contains('ux-staged-sel')) on = true;
      else if (b.classList.contains('ux-staged-off')) on = false;
      else on = b.getAttribute('aria-pressed') === 'true' ||
        b.getAttribute('aria-checked') === 'true';
      b.classList.toggle('ux-check-on', on);
      var nm = b.querySelector('.ux-check-name[data-ux-swatch]');
      if (nm) {
        var en = nm.getAttribute('data-ux-swatch');
        var want = lang === 'zh' ? (SWATCH_ZH[en] || en) : en;
        if (nm.textContent !== want) nm.textContent = want;
      }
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
      var clickable = n < cur && (n !== 2 || step2.active);
      html += '<span class="st' + (n === cur ? ' on' : n < cur ? ' done' : '') +
        (clickable ? ' clickable' : '') + '" data-step="' + n + '">' +
        '<span class="n">' + (n < cur ? '✓' : n) + '</span>' + lb + '</span>';
      if (n < 4) html += '<span class="bar"></span>';
    });
    stepsEl.innerHTML = html + '</div>';
    if (!stepsEl._uxClick) {
      stepsEl._uxClick = true;
      stepsEl.addEventListener('click', function (e) {
        var st = e.target.closest && e.target.closest('.st.clickable');
        if (!st) return;
        var n = Number(st.getAttribute('data-step'));
        if (n === 1) { resetStep2(); navigateApp('/'); }
        else if (n === 2 && step2.active) navigateApp('/overview');
        else if (n === 3) navigateApp('/flyover');
      });
    }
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
    // Simple release : the app's full settings stay hidden;
    // the toggle opens our panel with only the released options.
    var panel = document.createElement('div');
    panel.className = 'ux-simple-panel';
    panel.setAttribute('data-ux', 'simple-' + key);
    btn.after(panel);
    panel.addEventListener('click', function (e) { simplePanelClick(key, e); });
    panel.addEventListener('input', function (e) {
      var r = e.target.closest && e.target.closest('input[data-ux-cap-range]');
      if (!r) return;
      var v = Number(r.value);
      if (v >= Number(r.max) - 5) r.max = Number(r.max) + 300;
      var txt = panel.querySelector('input[data-ux-cap-text]');
      if (txt) txt.value = fmtMS(v);
      var none = panel.querySelector('button[data-ux-cap-none]');
      if (none) none.classList.remove('on');
      var row = panel.querySelector('.ux-cap-row');
      if (row) row.classList.remove('ux-cap-off');
      stageCap(key, v);
      var est = panel.querySelector('[data-ux-cap-est]');
      if (est) est.textContent = capEstimateText(key);
    });
    panel.addEventListener('change', function (e) {
      var txt = e.target.closest && e.target.closest('input[data-ux-cap-text]');
      if (!txt) return;
      var v = parseMS(txt.value);
      if (v === null) {
        txt.value = fmtMS(effCap(key) || 60);
        showToast(t('請輸入 0:15 到 60:00 之間的分:秒',
          'Enter m:ss between 0:15 and 60:00'), true);
        return;
      }
      txt.value = fmtMS(v);
      var r = panel.querySelector('input[data-ux-cap-range]');
      if (r) { r.max = Math.max(Number(r.max) || 600, Math.ceil(v / 30) * 30); r.value = v; }
      var none = panel.querySelector('button[data-ux-cap-none]');
      if (none) none.classList.remove('on');
      var row = panel.querySelector('.ux-cap-row');
      if (row) row.classList.remove('ux-cap-off');
      stageCap(key, v);
      var est = panel.querySelector('[data-ux-cap-est]');
      if (est) est.textContent = capEstimateText(key);
    });
    function paint() {
      var open = !!openState[key];
      target.style.display = '';
      target.classList.add('ux-collapse-hidden');
      panel.style.display = open ? '' : 'none';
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

  /* ---------- Segment pause option  ---------- */
  function pauseGroupHtml() {
    var staged = (typeof pendingSettings !== 'undefined')
      ? pendingSettings.filter(function (p) { return p.kind === 'pause'; })[0]
      : null;
    var eff = staged ? staged.value : segPause;
    return '<div class="lbl">' + t('段間停頓', 'Pause between parts') + '</div>' +
      '<div class="opts" role="group" aria-label="' +
      t('段間停頓', 'Pause between parts') + '">' +
      SEG_PAUSE_OPTIONS.map(function (v) {
        return '<button type="button" data-ux-pause="' + v + '" aria-pressed="' +
          (v === eff) + '"' + (v === eff ? ' class="on ux-check-on"' : '') + '>' +
          '<span class="ux-check" data-ux="check" aria-hidden="true">✓</span>' +
          '<span class="ux-spacer" aria-hidden="true"></span>' +
          '<span class="ux-name">' +
          (v === 0 ? t('不停頓', 'None') : v + t(' 秒', ' s')) +
          '</span></button>';
      }).join('') + '</div>';
  }
  function paintPauseGroups() {
    document.querySelectorAll('.ux-pause-group').forEach(function (g) {
      g.innerHTML = pauseGroupHtml();
    });
    // Re-mark a staged pause change after repaint (language toggle).
    pendingSettings.forEach(function (p) {
      if (p.kind !== 'pause') return;
      document.querySelectorAll(
        '.ux-pause-group button[data-ux-pause="' + p.value + '"]'
      ).forEach(function (b) { p.el = b; });
    });
    paintPending();
  }
  function syncPauseLang() {
    var g = document.querySelector('.ux-pause-group .lbl');
    if (!g) return;
    var want = t('段間停頓', 'Pause between parts');
    if (g.textContent !== want) paintPauseGroups();
  }
  function ensureFlyoverPause() {
    var grid = settingsGrid();
    if (!grid || appPath() !== '/flyover') return;
    if (!multi.active || multi.segments.length < 2) return;
    if (grid.querySelector('.ux-pause-group')) return;
    var host = document.createElement('div');
    host.className = 'ux-pause-group';
    host.setAttribute('data-ux', 'seg-pause');
    host.innerHTML = pauseGroupHtml();
    var section = grid.querySelector('section');
    if (section) section.appendChild(host); else grid.appendChild(host);
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button[data-ux-pause]');
    if (!btn) return;
    var v = parseFloat(btn.getAttribute('data-ux-pause'));
    if (btn.closest('#ux-step2')) {
      setSegPause(v);
      paintPauseGroups();
      return;
    }
    if (appPath() !== '/flyover') return;
    e.preventDefault(); e.stopPropagation();
    if (v === segPause) {
      pendingSettings = pendingSettings.filter(function (p) { return p.kind !== 'pause'; });
      paintPending();
      renderConfirmBar();
      return;
    }
    pendingSettings = pendingSettings.filter(function (p) { return p.kind !== 'pause'; });
    pendingSettings.push({ kind: 'pause', el: btn, value: v });
    paintPending();
    renderConfirmBar();
  }, true);

  /* ---------- Simple release  ----------
     Only four options are released: map style, route color, photos,
     and the pause between parts. The app's full settings grid/fieldset stays
     collapsed and hidden; the toggle opens this panel instead, and
     taps are forwarded to the app's own buttons (flyover taps still
     stage until confirmed). Complex options keep app defaults
     (9:16, default playback length, …) for a later release. */
  var MAP_STYLES = [
    ['Night Run', '夜跑'], ['Golden Hour', '黃金時刻'],
    ['Editorial', '編輯風'], ['Satellite', '衛星'], ['Noir', '黑白'],
    ['Blue Hour', '藍調時刻'], ['Blueprint', '藍圖']
  ];
  function appMapButtons(key) {
    var root = key === 'export'
      ? document.querySelector('main fieldset')
      : settingsGrid();
    if (!root) return [];
    var g = root.querySelector('[role="group"][aria-label="Map style"]');
    return g ? [].slice.call(g.querySelectorAll(':scope > button')) : [];
  }
  function stagedMapIndex() {
    for (var i = 0; i < pendingSettings.length; i++) {
      var p = pendingSettings[i];
      if (p.kind !== 'button') continue;
      var g = p.el.closest && p.el.closest('[role="group"]');
      if (g && g.getAttribute('aria-label') === 'Map style') {
        return [].slice.call(g.querySelectorAll(':scope > button')).indexOf(p.el);
      }
    }
    return -1;
  }
  /* Route color : the app's own swatch radios (parent
     aria-label "Route color") exist on both flyover and export, so
     panel taps forward to them -- flyover staging/confirm applies,
     export applies directly, and preview/export share the colour.
     This is the global route-line colour: multi-part per-segment
     colours (Step 2) remain list/transition-card accents only. */
  var ROUTE_COLORS = [
    ['Signature orange', '招牌橘'], ['Blue', '藍'], ['Lime', '萊姆綠'],
    ['Magenta', '洋紅'], ['Yellow', '黃'], ['White', '白'], ['Red', '紅'],
    ['Violet', '紫'], ['Cyan', '青'], ['Mint', '薄荷綠']
  ];
  function appColorButtons(key) {
    var root = key === 'export'
      ? document.querySelector('main fieldset')
      : settingsGrid();
    if (!root) return [];
    return [].slice.call(root.querySelectorAll('button[role="radio"]')).filter(
      function (x) {
        return x.parentElement &&
          x.parentElement.getAttribute('aria-label') === 'Route color';
      });
  }
  function stagedColorIndex() {
    var btns = appColorButtons('flyover');
    for (var i = 0; i < pendingSettings.length; i++) {
      var p = pendingSettings[i];
      if (p.kind === 'button' && btns.indexOf(p.el) >= 0) {
        return btns.indexOf(p.el);
      }
    }
    return -1;
  }
  function stagedCap() {
    var p = pendingSettings.filter(function (x) { return x.kind === 'cap'; })[0];
    return p ? p.value : null;
  }
  function effCap(key) {
    if (key === 'flyover') {
      var sc = stagedCap();
      if (sc !== null) return sc;
    }
    return totalCap;
  }
  function capNatural() {
    var nat = Number(window.__uxNaturalDuration) || 0;
    var cur = Number(window.__uxTotalDuration) || 0;
    var range = document.querySelector(
      'input[type="range"][aria-label="Playback position"]');
    if (range && Number(range.max) > cur) cur = Number(range.max);
    return Math.max(nat, cur);
  }
  function capSliderMax(key) {
    var base = Math.max(capNatural(), effCap(key) || 0, 60);
    return Math.ceil(Math.max(600, base * 1.5) / 30) * 30;
  }
  function capEstimateText(key) {
    var cap = effCap(key);
    var natural = capNatural();
    var photos = Number(window.__uxPhotoCount) || step2.photos.length;
    if (!cap) {
      return t('預估總時間：約 ' + (natural ? fmtMS(natural) : '—') +
        '（不限；拉動拉霸即可設定上限，含開場、照片、結尾；已選 ' + photos + ' 張照片）',
        'Estimated total: ~' + (natural ? fmtMS(natural) : '—') +
        ' (no limit; drag the slider to set one, incl. opening, photos, ending; ' + photos + ' photo(s))');
    }
    if (natural && cap >= natural) {
      return t('上限 ' + fmtMS(cap) + ' · 預估總時間：約 ' + fmtMS(natural) +
        '，已低於上限，不壓縮（上限只縮短、不拉長；已選 ' + photos + ' 張照片）',
        'Limit ' + fmtMS(cap) + ' · Estimated total: ~' + fmtMS(natural) +
        ', already under the limit, no compression (limit only shortens; ' + photos + ' photo(s))');
    }
    return t('上限 ' + fmtMS(cap) + ' · 預估總時間：約 ' + fmtMS(cap) +
      '，將壓縮到上限內（含開場、照片、結尾；已選 ' + photos + ' 張照片）',
      'Limit ' + fmtMS(cap) + ' · Estimated total: ~' + fmtMS(cap) +
      ', will compress to fit (incl. opening, photos, ending; ' + photos + ' photo(s))');
  }
  function capGroupHtml(key) {
    var cap = effCap(key);
    var sliderVal = cap || Math.max(15, Math.round((capNatural() || 60) / 5) * 5);
    return '<div class="lbl">' + t('總時間上限', 'Total time limit') +
      '</div><div class="opts"><button type="button" data-ux-cap-none="1"' +
      (!cap ? ' class="on"' : '') + '><span class="ux-check">✓</span>' +
      '<span class="ux-spacer" aria-hidden="true"></span>' +
      '<span class="ux-name">' + t('不限', 'No limit') + '</span></button>' +
      '<div class="ux-cap-row">' +
      '<input type="range" data-ux-cap-range="1" min="15" max="' + capSliderMax(key) +
      '" step="5" value="' + sliderVal + '" aria-label="' +
      t('總時間上限', 'Total time limit') + '">' +
      '<input type="text" data-ux-cap-text="1" value="' + fmtMS(sliderVal) +
      '" inputmode="numeric" aria-label="' +
      t('總時間上限（分:秒）', 'Total time limit (m:ss)') + '"></div>' +
      '<div class="ux-cap-est" data-ux-cap-est="1">' +
      capEstimateText(key) + '</div></div>';
  }
  function stageCap(key, v) {
    if (key === 'export') {
      setTotalCap(v);
      setTimeout(paintSimplePanels, 60);
      return;
    }
    pendingSettings = pendingSettings.filter(function (p) {
      return p.kind !== 'cap';
    });
    if (v !== totalCap) {
      pendingSettings.push({ kind: 'cap', el: null, value: v });
    }
    renderConfirmBar();
  }
  function simplePanelHtml(key) {
    var btns = appMapButtons(key);
    var pressed = btns.findIndex(function (x) {
      return x.getAttribute('aria-pressed') === 'true';
    });
    var staged = key === 'flyover' ? stagedMapIndex() : -1;
    var on = staged >= 0 ? staged : pressed;
    var html = '<div class="lbl">' + t('地圖風格', 'Map style') + '</div><div class="opts">';
    MAP_STYLES.forEach(function (m, i) {
      var label = lang === 'zh' ? m[1] : m[0];
      html += '<button type="button" data-ux-map="' + i + '"' +
        (i === on ? ' class="on"' : '') + '><span class="ux-check">✓</span>' +
        '<span class="ux-thumb">' + (thumbSvg(label) || '') + '</span>' +
        '<span class="ux-name">' + label + '</span></button>';
    });
    html += '</div>';
    var cbtns = appColorButtons(key);
    if (cbtns.length) {
      var cPressed = cbtns.findIndex(function (x) {
        return x.getAttribute('aria-checked') === 'true';
      });
      var cStaged = key === 'flyover' ? stagedColorIndex() : -1;
      var cOn = cStaged >= 0 ? cStaged : cPressed;
      html += '<div class="lbl">' + t('路線顏色', 'Route color') +
        '</div><div class="opts">';
      ROUTE_COLORS.forEach(function (c, i) {
        if (i >= cbtns.length) return;
        var label = lang === 'zh' ? c[1] : c[0];
        html += '<button type="button" data-ux-color="' + i + '"' +
          (i === cOn ? ' class="on"' : '') + '><span class="ux-check">✓</span>' +
          '<span class="ux-thumb">' + (thumbSvg(c[0]) || '') + '</span>' +
          '<span class="ux-name">' + label + '</span></button>';
      });
      html += '</div>';
    }
    html += capGroupHtml(key);
    if (key === 'flyover' && multi.active && multi.segments.length >= 2) {
      html += '<div class="ux-pause-group" data-ux="seg-pause">' +
        pauseGroupHtml() + '</div>';
    }
    html += '<div class="lbl">' + t('照片', 'Photos') + '</div>' +
      '<button type="button" class="photos-btn" data-ux-photos="1">' +
      (step2.photos.length
        ? t('加入照片（已選 ' + step2.photos.length + ' 張）',
            'Add photos (' + step2.photos.length + ' selected)')
        : t('加入照片', 'Add photos')) + '</button>';
    return html;
  }
  function paintSimplePanels() {
    // The app's settings must stay laid out at full height or the
    // multi-route export page never mounts (verified); keep
    // them transparent and pull following content up over them.
    document.querySelectorAll('[data-ux-collapse]').forEach(function (el) {
      var h = el.offsetHeight;
      if (h && Math.abs((parseFloat(el.style.marginBottom) || 0) + h) > 2) {
        el.style.marginBottom = (-h) + 'px';
      }
    });
    document.querySelectorAll('.ux-simple-panel').forEach(function (panel) {
      var key = panel.getAttribute('data-ux') === 'simple-export'
        ? 'export' : 'flyover';
      if (panel.style.display === 'none') return;
      var sig = [key, lang, segPause, totalCap,
        Math.round(Number(window.__uxTotalDuration) || 0),
        Number(window.__uxPhotoCount) || 0, step2.photos.length,
        multi.active && multi.segments.length,
        appMapButtons(key).map(function (x) {
          return x.getAttribute('aria-pressed') === 'true' ? '1' : '0';
        }).join(''),
        appColorButtons(key).map(function (x) {
          return x.getAttribute('aria-checked') === 'true' ? '1' : '0';
        }).join(''),
        key === 'flyover' ? stagedMapIndex() : -1,
        key === 'flyover' ? stagedColorIndex() : -1,
        pendingSettings.some(function (p) { return p.kind === 'pause'; })
          ? pendingSettings.filter(function (p) { return p.kind === 'pause'; })[0].value
          : ''].join('|');
      if (panel._uxSig === sig) return;
      panel._uxSig = sig;
      panel.innerHTML = simplePanelHtml(key);
      // Rebind staged pause element after rebuild.
      pendingSettings.forEach(function (p) {
        if (p.kind !== 'pause') return;
        var nb = panel.querySelector(
          'button[data-ux-pause="' + p.value + '"]');
        if (nb) p.el = nb;
      });
      paintPending();
    });
  }
  function simplePanelClick(key, e) {
    var capNone = e.target.closest && e.target.closest('button[data-ux-cap-none]');
    if (capNone) {
      stageCap(key, 0);
      setTimeout(paintSimplePanels, 60);
      return;
    }
    var mapBtn = e.target.closest && e.target.closest('button[data-ux-map]');
    if (mapBtn) {
      var appBtn = appMapButtons(key)[Number(mapBtn.getAttribute('data-ux-map'))];
      if (appBtn) appBtn.click(); // flyover: staging intercept catches it
      setTimeout(paintSimplePanels, 60);
      return;
    }
    var colorBtn = e.target.closest && e.target.closest('button[data-ux-color]');
    if (colorBtn) {
      var appColor = appColorButtons(key)[
        Number(colorBtn.getAttribute('data-ux-color'))];
      if (appColor) appColor.click(); // flyover: staging intercept catches it
      setTimeout(paintSimplePanels, 60);
      return;
    }
    var photosBtn = e.target.closest && e.target.closest('button[data-ux-photos]');
    if (!photosBtn) return;
    if (key === 'export') {
      var fs = document.querySelector('main fieldset');
      var add = fs && [].slice.call(fs.querySelectorAll('button')).filter(
        function (x) { return /加入照片|Add photos/.test(x.innerText || ''); })[0];
      if (add) add.click();
      return;
    }
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*,.heic,.heif';
    inp.multiple = true;
    inp.addEventListener('change', function () {
      if (inp.files && inp.files.length) {
        step2.photos = step2.photos.concat([].slice.call(inp.files));
        injectStep2Photos();
        showToast(t('已加入 ' + inp.files.length + ' 張照片',
          'Added ' + inp.files.length + ' photo(s)'), false);
        paintSimplePanels();
      }
    });
    inp.click();
  }

  /* ---------- Settings confirm (2026-12-26) ----------
     Step 3 setting changes stage instead of applying immediately, so the
     preview does not reload on every tap. Confirm replays the staged
     interactions; cancel discards them. */
  var pendingSettings = []; // {kind:'button'|'check'|'value', el, value}
  var MULTI_GROUPS = { 'Live stats': true }; // legitimately multi-select
  var applyingSettings = false;
  var confirmEl = null;
  function settingsGrid() {
    return document.querySelector('[data-ux-collapse="flyover"]');
  }
  function renderConfirmBar() {
    if (!confirmEl) {
      confirmEl = document.createElement('div');
      confirmEl.id = 'ux-confirm';
      confirmEl.setAttribute('data-ux', 'confirm');
      confirmEl.innerHTML = '<div class="msg"></div><div class="btns">' +
        '<button type="button" class="cancel"></button>' +
        '<button type="button" class="apply"></button></div>';
      confirmEl.querySelector('.cancel').addEventListener('click', cancelSettings);
      confirmEl.querySelector('.apply').addEventListener('click', applySettings);
      document.body.appendChild(confirmEl);
    }
    var n = pendingSettings.length;
    if (!n || appPath() !== '/flyover') { confirmEl.classList.remove('show'); return; }
    confirmEl.querySelector('.msg').textContent = t(
      '已變更 ' + n + ' 項設定，確認後才會套用到預覽。',
      n + ' setting change(s) staged. Confirm to apply to the preview.');
    confirmEl.querySelector('.cancel').textContent = t('取消', 'Cancel');
    confirmEl.querySelector('.apply').textContent = t('確認套用', 'Apply');
    confirmEl.classList.add('show');
  }
  function clearPendingMarks() {
    document.querySelectorAll('.ux-pending,.ux-staged-sel,.ux-staged-off').forEach(function (el) {
      el.classList.remove('ux-pending', 'ux-staged-sel', 'ux-staged-off');
    });
    syncChecks();
  }
  function paintPending() {
    paintingPending = true;
    clearPendingMarks();
    pendingSettings.forEach(function (p) {
      if (p.kind === 'cap' || !p.el) return;
      if (p.kind === 'check') {
        var lab = p.el.closest('label') || p.el;
        lab.classList.add('ux-pending', p.value ? 'ux-staged-sel' : 'ux-staged-off');
        p.el.checked = p.value; // tick moves now; apply replays the click
        return;
      }
      if (p.kind === 'value') { p.el.classList.add('ux-pending', 'ux-staged-sel'); return; }
      // button / pause: new row ticks now, old row unticks (checklist)
      var grp = p.el.closest && p.el.closest('[role="group"]');
      var isMulti = grp && MULTI_GROUPS[grp.getAttribute('aria-label')];
      var wasPressed = p.el.getAttribute('aria-pressed') === 'true' ||
        p.el.getAttribute('aria-checked') === 'true';
      p.el.classList.add('ux-pending',
        (isMulti && wasPressed) ? 'ux-staged-off' : 'ux-staged-sel');
      if (!isMulti) {
        var host = grp || p.el.parentElement;
        if (host) host.querySelectorAll(
          'button[aria-pressed="true"],button[aria-checked="true"]'
        ).forEach(function (b) {
          if (b !== p.el) b.classList.add('ux-staged-off');
        });
      }
    });
    syncChecks();
    paintingPending = false;
  }
  function cancelSettings() {
    pendingSettings.forEach(function (p) {
      if (p.kind === 'check') p.el.checked = !p.value; // untick back
    });
    pendingSettings = [];
    clearPendingMarks();
    renderConfirmBar();
    document.querySelectorAll('.ux-simple-panel').forEach(function (pn) {
      pn._uxSig = null;
    });
    paintSimplePanels();
    showToast(t('已取消設定變更', 'Setting changes discarded'), false);
  }
  function setNativeValue(el, value) {
    var proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    var setter = Object.getOwnPropertyDescriptor(proto, 'value');
    if (setter && setter.set) setter.set.call(el, value); else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function applySettings() {
    var items = pendingSettings.slice();
    pendingSettings = [];
    clearPendingMarks();
    renderConfirmBar();
    applyingSettings = true;
    var i = 0;
    (function next() {
      if (i >= items.length) {
        applyingSettings = false;
        showToast(t('設定已套用到預覽', 'Settings applied to preview'), false);
        return;
      }
      var it = items[i++];
      try {
        if (it.kind === 'pause') { setSegPause(it.value); paintPauseGroups(); rebuildTimeline(); }
        else if (it.kind === 'cap') { setTotalCap(it.value); rebuildTimeline(); setTimeout(paintSimplePanels, 700); }
        else if (it.kind === 'button') it.el.click();
        else if (it.kind === 'check') it.el.click(); // DOM tick was pre-moved
        else if (it.kind === 'value') setNativeValue(it.el, it.value);
      } catch (e) {}
      setTimeout(next, 180);
    })();
  }
  var looseGroupSeq = 0;
  function groupKeyOf(el) {
    var g = el.closest && el.closest('[role="group"]');
    if (g) return g.getAttribute('aria-label') || null;
    // Loose radio rows (colour swatches, export frame): siblings under
    // one parent form a single-select group.
    if (el.getAttribute && el.getAttribute('role') === 'radio' && el.parentElement) {
      if (!el.parentElement.dataset.uxGroup) {
        el.parentElement.dataset.uxGroup = 'loose-' + (++looseGroupSeq);
      }
      return el.parentElement.dataset.uxGroup;
    }
    return null;
  }
  function stageSetting(kind, el, value) {
    // Single-select per option group: staging a button replaces any other
    // staged button in the same group (last tap wins for the whole group),
    // so the user cannot mark several options in one group. Tapping the
    // currently-applied option clears the group's staged change.
    if (kind === 'check') {
      // Label activation can forward a second click to the input; that
      // duplicate must not read as a re-tap.
      var now = Date.now();
      if (stageSetting._lastCheckEl === el && now - stageSetting._lastCheckAt < 80) return;
      stageSetting._lastCheckEl = el;
      stageSetting._lastCheckAt = now;
      // Re-tapping a staged checkbox unticks back to the applied state.
      var had = pendingSettings.some(function (p) { return p.el === el; });
      pendingSettings = pendingSettings.filter(function (p) { return p.el !== el; });
      if (had) {
        el.checked = value; // value (from pre-moved tick) is the applied state
        paintPending();
        renderConfirmBar();
        return;
      }
    }
    var key = kind === 'button' ? groupKeyOf(el) : null;
    if (key && !MULTI_GROUPS[key]) {
      pendingSettings = pendingSettings.filter(function (p) {
        return !(p.kind === 'button' && groupKeyOf(p.el) === key);
      });
      if (el.getAttribute('aria-pressed') === 'true' ||
          el.getAttribute('aria-checked') === 'true') {
        paintPending();
        renderConfirmBar();
        return;
      }
    } else {
      // Multi-select: re-tapping a staged row unticks it again.
      var hadMulti = kind === 'button' && key && MULTI_GROUPS[key] &&
        pendingSettings.some(function (p) { return p.el === el; });
      pendingSettings = pendingSettings.filter(function (p) { return p.el !== el; });
      if (hadMulti) {
        paintPending();
        renderConfirmBar();
        return;
      }
    }
    pendingSettings.push({ kind: kind, el: el, value: value });
    paintPending();
    renderConfirmBar();
  }
  document.addEventListener('click', function (e) {
    if (applyingSettings) return;
    var grid = settingsGrid();
    if (!grid || appPath() !== '/flyover') return;
    var el = e.target.closest && e.target.closest('button, input, select, label');
    if (!el || !grid.contains(el) || el.closest('[data-ux]')) return;
    var input = el.tagName === 'INPUT' ? el :
      (el.tagName === 'LABEL' ? el.querySelector('input') : null);
    if (input && (input.type === 'checkbox' || input.type === 'radio')) {
      e.preventDefault(); e.stopPropagation();
      stageSetting('check', input, !input.checked);
      return;
    }
    if (el.tagName === 'BUTTON') {
      e.preventDefault(); e.stopPropagation();
      stageSetting('button', el, null);
    }
  }, true);
  // Range/select: remember the value before interaction, revert on change
  // and stage the new value until confirmed.
  var preEditValues = new WeakMap();
  ['pointerdown', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var el = e.target;
      if (el && (el.tagName === 'SELECT' ||
          (el.tagName === 'INPUT' && (el.type === 'range' || el.type === 'number' || el.type === 'text')))) {
        if (!preEditValues.has(el)) preEditValues.set(el, el.value);
      }
    }, true);
  });
  document.addEventListener('change', function (e) {
    if (applyingSettings) return;
    var grid = settingsGrid();
    var el = e.target;
    if (!grid || !el || !grid.contains(el)) return;
    if (el.tagName === 'SELECT' ||
        (el.tagName === 'INPUT' && (el.type === 'range' || el.type === 'number' || el.type === 'text'))) {
      var newValue = el.value;
      var oldValue = preEditValues.get(el);
      if (oldValue === undefined || oldValue === newValue) return;
      e.stopPropagation();
      setNativeValue(el, oldValue);
      preEditValues.set(el, oldValue);
      stageSetting('value', el, newValue);
    }
  }, true);

  /* ---------- Smooth scrubbing (2026-12-26) ----------
     Raw range input fires far faster than the camera/tile pipeline can
     settle, so seeks queue up and land out of order -> visible jitter.
     Coalesce scrub input through rAF and dispatch the exact finger
     position (v17: easing made the preview keep running after the
     finger stopped); final change snaps to the exact value. */
  var scrub = { el: null, target: null, current: null, raf: 0, lastTs: 0, dispatching: false };
  function scrubDispatch(el, value) {
    scrub.dispatching = true;
    try {
      var setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (setter && setter.set) setter.set.call(el, String(value)); else el.value = String(value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (e) {}
    scrub.dispatching = false;
  }
  function scrubTick(ts) {
    scrub.raf = 0;
    if (!scrub.el || scrub.target === null) return;
    var dt = scrub.lastTs ? Math.min(50, ts - scrub.lastTs) : 16;
    scrub.lastTs = ts;
    var diff = scrub.target - scrub.current;
    if (Math.abs(diff) < 0.02) {
      scrub.current = scrub.target;
      scrubDispatch(scrub.el, scrub.current);
      scrub.target = null;
      return;
    }
    // Direct positioning (v17): no easing chase -- the preview must sit
    // exactly at the finger position, not keep running toward it.
    scrub.current = scrub.target;
    scrubDispatch(scrub.el, scrub.current);
    scrub.raf = requestAnimationFrame(scrubTick);
  }
  document.addEventListener('pointerdown', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'INPUT' || el.getAttribute('aria-label') !== 'Playback position') return;
    scrub.el = el;
    scrub.current = Number(el.value);
    scrub.target = null;
  }, true);
  document.addEventListener('input', function (e) {
    if (scrub.dispatching) return;
    var el = e.target;
    if (!el || el.tagName !== 'INPUT' || el.getAttribute('aria-label') !== 'Playback position') return;
    e.stopPropagation();
    var v = Number(el.value);
    if (scrub.el !== el || scrub.current === null) {
      scrub.el = el;
      scrub.current = v;
    }
    scrub.target = v;
    // keep thumb/app on the smoothed position, not the raw finger value,
    // otherwise the value oscillates between finger and dispatched seek
    var setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (setter && setter.set) setter.set.call(el, String(v));
    if (!scrub.raf) { scrub.lastTs = 0; scrub.raf = requestAnimationFrame(scrubTick); }
  }, true);
  document.addEventListener('change', function (e) {
    if (scrub.dispatching || scrub.settling) return;
    var el = e.target;
    if (!el || el.tagName !== 'INPUT' || el.getAttribute('aria-label') !== 'Playback position') return;
    // finger lifted: settle exactly on the target, no lingering easing
    if (scrub.raf) cancelAnimationFrame(scrub.raf);
    scrub.raf = 0;
    scrub.el = el;
    scrub.current = scrub.target !== null ? scrub.target : Number(el.value);
    scrub.target = null;
    scrubDispatch(el, scrub.current);
    scrub.settling = true;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    scrub.settling = false;
    e.stopPropagation();
  }, true);

  /* ---------- Step 3 tile-loading progress (2026-12-26) ----------
     Tile loads surface in Performance resource entries even from MapLibre
     workers, so count them; the app's own "Loading terrain and imagery…"
     label is the completion signal. Total tile count is unknown up front,
     so the bar is a soft estimate and the label shows the real count. */
  var TILE_RE = /tiles\.openfreemap\.org|tiles\.mapterhorn\.com|arcgisonline\.com|elevation-tiles-prod/;
  var tileEl = null;
  var tileState = { phase: 'idle', since: 0, baseline: 0, doneAt: 0, goneSince: 0, onFlyover: false };
  function tileCount() {
    try {
      return performance.getEntriesByType('resource').filter(function (e) {
        return TILE_RE.test(e.name) && e.startTime >= tileState.baseline;
      }).length;
    } catch (e) { return 0; }
  }
  function startTileProg() {
    tileState = { phase: 'loading', since: Date.now(), baseline: performance.now() - 3000,
      doneAt: 0, goneSince: 0, onFlyover: true, sawNoError: false,
      lastCount: 0, lastCountAt: Date.now() };
  }
  function renderTileProgress() {
    var onFly = appPath() === '/flyover';
    if (!onFly) {
      tileState.onFlyover = false;
      if (tileState.phase !== 'idle') tileState.phase = 'idle';
      if (tileEl) tileEl.classList.remove('show', 'err');
      return;
    }
    if (!tileEl) {
      tileEl = document.createElement('div');
      tileEl.id = 'ux-tileprog';
      tileEl.setAttribute('data-ux', 'tileprog');
      tileEl.setAttribute('role', 'status');
      tileEl.innerHTML = '<div class="row"><span class="lbl"></span><span class="pct"></span></div>' +
        '<div class="track"><div class="fill"></div></div><div class="sub"></div>' +
        '<button type="button" class="retry"></button>';
      tileEl.querySelector('.retry').addEventListener('click', function () {
        var btn = [].slice.call(document.querySelectorAll('button')).filter(function (b) {
          return /Retry flyover|重試/.test(b.textContent || '') && !b.closest('[data-ux]');
        })[0];
        startTileProg();
        if (btn) btn.click(); else location.reload();
      });
      document.body.appendChild(tileEl);
    }
    var txt = document.body.innerText || '';
    var loading = /Loading terrain and imagery|載入地形與影像/.test(txt);
    var appError = /flyover couldn't load|飛越載入失敗/.test(txt);
    var canvas = !!document.querySelector('canvas.maplibregl-canvas, main canvas');
    var now = Date.now();
    if (!tileState.onFlyover) { tileState.onFlyover = true; if (tileState.phase === 'idle') startTileProg(); }
    if (tileState.phase === 'idle' && loading) startTileProg();
    if (tileState.phase === 'done') {
      if (loading && now - tileState.doneAt > 2000) startTileProg(); // theme change reloads tiles
      else { tileEl.classList.remove('show', 'err'); return; }
    }
    if (tileState.phase === 'loading') {
      // After a retry the app's error label may linger in the DOM while tiles
      // reload; only fail if the label newly appears, or tiles stop arriving.
      if (!appError) tileState.sawNoError = true;
      var c0 = tileCount();
      if (c0 > tileState.lastCount) { tileState.lastCount = c0; tileState.lastCountAt = now; }
      if ((appError && tileState.sawNoError) ||
          (now - tileState.lastCountAt > 60000 && now - tileState.since > 60000)) {
        tileState.phase = 'error';
      }
    }
    if (tileState.phase === 'error') {
      tileEl.querySelector('.lbl').textContent = t('地圖載入失敗', 'Map failed to load');
      tileEl.querySelector('.pct').textContent = '';
      tileEl.querySelector('.fill').style.width = '0%';
      tileEl.querySelector('.sub').textContent =
        t('地圖圖磚抓不到，請檢查連線後重試。', 'Map tiles could not be fetched. Check your connection and retry.');
      tileEl.querySelector('.retry').textContent = t('重試', 'Retry');
      tileEl.classList.add('show', 'err');
      return;
    }
    if (tileState.phase !== 'loading') { tileEl.classList.remove('show', 'err'); return; }
    var count = tileCount();
    if (!loading && canvas && now - tileState.since > 800) {
      if (!tileState.goneSince) tileState.goneSince = now;
      if (now - tileState.goneSince > 700 && (count > 0 || now - tileState.since > 4000)) {
        tileState.phase = 'done'; tileState.doneAt = now;
        tileEl.querySelector('.lbl').textContent = t('地圖載入完成', 'Map loaded');
        tileEl.querySelector('.pct').textContent = '100%';
        tileEl.querySelector('.fill').style.width = '100%';
        tileEl.querySelector('.sub').textContent =
          t('已載入 ' + count + ' 個圖磚', count + ' tiles loaded');
        tileEl.classList.add('show'); tileEl.classList.remove('err');
        setTimeout(function () {
          if (tileState.phase === 'done') tileEl.classList.remove('show');
        }, 600);
        return;
      }
    } else {
      tileState.goneSince = 0;
    }
    var pct = count > 0
      ? Math.min(95, Math.round(100 * (1 - Math.exp(-count / 22))))
      : Math.min(15, Math.round((now - tileState.since) / 200));
    tileEl.querySelector('.lbl').textContent = t('載入地圖中…', 'Loading map…');
    tileEl.querySelector('.pct').textContent = pct + '%';
    tileEl.querySelector('.fill').style.width = pct + '%';
    tileEl.querySelector('.sub').textContent = count > 0
      ? t('已載入 ' + count + ' 個圖磚', count + ' tiles loaded')
      : t('連線地圖服務中…', 'Connecting to map service…');
    tileEl.classList.add('show'); tileEl.classList.remove('err');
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
    if (!bar && !cancel) {
      if (exportState && exportState.phase === 'preparing') {
        var failed = /影片未完成|海報未完成|didn't finish/.test(document.body.innerText || '');
        if (failed && Date.now() - exportState.since > 800) {
          exportState = { phase: 'failed', since: Date.now() };
        } else if (Date.now() - exportState.since > 120000) {
          exportState = null; progEl.classList.remove('show'); return;
        } else {
          progEl.querySelector('.lbl').textContent = t('準備渲染…', 'Preparing…');
          progEl.querySelector('.pct').textContent = '';
          progEl.querySelector('.fill').style.width = '8%';
          progEl.querySelector('.sub').textContent =
            t('載入地圖與地形中，請保持畫面開啟', 'Loading map and terrain, keep this tab open');
          progEl.classList.add('show');
          return;
        }
      }
      if (exportState && exportState.phase === 'failed') {
        if (Date.now() - exportState.since > 9000) {
          exportState = null; progEl.classList.remove('show'); return;
        }
        progEl.querySelector('.lbl').textContent = t('匯出未完成', 'Export did not finish');
        progEl.querySelector('.pct').textContent = '';
        progEl.querySelector('.fill').style.width = '0%';
        progEl.querySelector('.sub').textContent =
          t('連線或地圖載入失敗，請檢查網路後點「重試影片」', 'Connection or map loading failed. Check your network and tap Retry.');
        progEl.classList.add('show');
        return;
      }
      progEl.classList.remove('show'); return;
    }
    if (exportState && exportState.phase === 'preparing') exportState = { phase: 'rendering', since: Date.now() };
    var pct = bar ? Number(bar.getAttribute('aria-valuenow') || 0) : 0;
    var frameText = '';
    if (bar) {
      var host = bar.parentElement;
      var m = host && (host.innerText || '').match(/(Frame (\d+) of (\d+)|第 (\d+) \/ (\d+) 幀)[^\n]*/);
      if (m) {
        frameText = m[0];
        // Derive pct from the frame counter so it tracks rendering exactly,
        // instead of the app's rounded aria-valuenow.
        var cur = Number(m[2] || m[4]), tot = Number(m[3] || m[5]);
        if (tot > 0) pct = Math.min(100, Math.round(cur / tot * 1000) / 10);
      }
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


  /* ---------- toast / loading feedback (2026-12-26 test fix) ---------- */
  var toastEl = null, toastTimer = null;
  function showToast(msg, spinning, sticky) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'ux-toast';
      toastEl.setAttribute('data-ux', 'toast');
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = (spinning ? '<span class="spin"></span>' : '') +
      '<span class="msg"></span><button type="button" aria-label="close">✕</button>';
    toastEl.querySelector('.msg').textContent = msg;
    toastEl.querySelector('button').addEventListener('click', hideToast);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    if (!sticky) toastTimer = setTimeout(hideToast, spinning ? 30000 : 6000);
  }
  function hideToast() { if (toastEl) toastEl.classList.remove('show'); clearTimeout(toastTimer); }
  var lastPath = location.pathname;
  var pendingLoad = 0;
  document.addEventListener('change', function (e) {
    var inp = e.target;
    if (!inp || inp.type !== 'file' || !inp.files || !inp.files.length) return;
    if (multi.feeding) { multi.feeding = false; return; } // our synthetic feed
    if (inp.closest && inp.closest('[data-ux]')) return; // our own inputs
    if (/image|heic|heif/.test(inp.accept || '')) {
      var n = inp.files.length;
      showToast(t('照片加入中…', 'Adding photos…'), true);
      setTimeout(function () {
        showToast(t('已加入 ' + n + ' 張照片', 'Added ' + n + ' photo(s)'), false);
      }, 1800);
    } else if (inp.hasAttribute('webkitdirectory') || appPath() === '/library') {
      // Folder / library import stays the app's own flow.
      resetStep2();
      pendingLoad = Date.now();
      step2Pending = Date.now();
      captureRouteFromFile(inp.files[0]);
      showToast(t('解析檔案中…', 'Parsing file…'), true, true);
    } else {
      // Route files: parse in the enhance layer first so multi-segment
      // picks can stop in Step 2; single routes are fed back to the app
      // unchanged (see handlePickedFiles).
      e.stopPropagation();
      e.preventDefault();
      handlePickedFiles([].slice.call(inp.files));
      try { inp.value = ''; } catch (err) {}
    }
  }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b) return;
    if (b.id === 'landing-sample' || b.id === 'landing-sample2') {
      resetStep2();
      pendingLoad = Date.now();
      step2Pending = Date.now();
      loadSampleText().then(function (text) {
        var pts = parseXmlRoute(text);
        if (pts.length > 1) { step2.route = downsample(pts, 700); step2.sig = ''; }
        var segs = parseTcxSegments(text, 'Taipei Riverside Run.tcx');
        if (segs.length) {
          segs[0].name = t('台北淡水河畔跑步', 'Taipei Riverside Run');
          assignColors(segs);
          multi.segments = segs;
          refreshMultiMeta();
          step2.sig = '';
        }
      }).catch(function () {});
      showToast(t('載入範例中…', 'Loading sample…'), true, true);
    }
    if (/Render video|Render poster|渲染影片|渲染海報|Retry video|Retry poster|重試影片|重試海報/.test(b.textContent || '')) {
      exportState = { phase: 'preparing', since: Date.now() };
      renderProgress();
    }
  }, true);
  var ERR_RE = /(Unsupported|doesn't look like|Choose another file|不支援|不像 FIT|選擇其他檔案)/;
  function watchLoadState() {
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      if (pendingLoad) { pendingLoad = 0; hideToast(); }
    }
    if (pendingLoad && Date.now() - pendingLoad > 45000) { pendingLoad = 0; hideToast(); }
    // Surface app errors that the landing overlay would otherwise hide.
    var landing = document.getElementById('landing');
    var landingShown = landing && getComputedStyle(landing).display !== 'none';
    if (landingShown) {
      var txt = (document.querySelector('main') || document.body).innerText || '';
      var m = txt.match(/[^\n]*(Unsupported[^\n]*|This doesn't look like[^\n]*|不支援[^\n]*|這看起來不像[^\n]*)/);
      if (m) {
        pendingLoad = 0;
        step2Pending = 0;
        var msg = lang === 'zh' ? patternZh(m[0].trim()) : m[0].trim();
        if (!toastEl || !toastEl.classList.contains('show') ||
            toastEl.querySelector('.msg').textContent !== msg) {
          showToast(msg, false, true);
        }
      }
    }
  }

  /* ---------- Step 2 stop page (load stops here; user taps Next) ---------- */
  var applyingName = false;
  var step2 = { active: false, data: null, photos: [], injected: 0, zipClickAt: 0, sig: '', route: null, customName: '' };
  var step2Pending = 0; // separate from pendingLoad (toast logic clears that on nav)
  var step2El = null;
  function appPath() {
    return location.pathname.replace(/^\/garmin-route-animator/, '') || '/';
  }
  function navigateApp(path, replace) {
    var base = /^\/garmin-route-animator/.test(location.pathname) ? '/garmin-route-animator' : '';
    if (replace) history.replaceState({}, '', base + path);
    else history.pushState({}, '', base + path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  // Landing (index.html) resets prior activity before choose/sample so
  // picking your own file after the sample does not merge with it.
  window.__uxResetStep2 = function () { resetStep2(); };
  function resetStep2() {
    step2 = { active: false, data: null, photos: [], injected: 0, zipClickAt: 0, sig: '', route: null, customName: '' };
    if (step2El) step2El.classList.remove('show');
    resetMulti();
  }

  /* ---------- real route shape for Step 2 (parse the picked file) ---------- */
  function downsample(pts, max) {
    if (pts.length <= max) return pts;
    var out = [], step = pts.length / max;
    for (var i = 0; i < max; i++) out.push(pts[Math.floor(i * step)]);
    out.push(pts[pts.length - 1]);
    return out;
  }
  function parseXmlRoute(text) {
    var pts = [], m;
    var re = /<trkpt[^>]*lat="([\d.eE+-]+)"[^>]*lon="([\d.eE+-]+)"/g;
    while ((m = re.exec(text))) pts.push([parseFloat(m[1]), parseFloat(m[2])]);
    if (!pts.length) {
      var re2 = /<LatitudeDegrees>([\d.eE+-]+)<\/LatitudeDegrees>\s*<LongitudeDegrees>([\d.eE+-]+)<\/LongitudeDegrees>/g;
      while ((m = re2.exec(text))) pts.push([parseFloat(m[1]), parseFloat(m[2])]);
    }
    return pts.filter(function (q) { return isFinite(q[0]) && isFinite(q[1]) && (q[0] || q[1]); });
  }
  function parseFitRoute(buf) {
    var v = new DataView(buf), pts = [];
    if (buf.byteLength < 14) return pts;
    var headerSize = v.getUint8(0);
    var dataSize = v.getUint32(4, true);
    var end = Math.min(buf.byteLength, headerSize + dataSize);
    var defs = {}, off = headerSize;
    var baseSize = {0:1,1:1,2:1,3:2,4:2,5:4,6:4,7:1,8:4,9:8,10:1,11:2,12:4,13:1,14:8,15:8,16:8};
    while (off < end) {
      var hdr = v.getUint8(off++);
      if (hdr & 0x80) { // compressed timestamp data message
        var lt = (hdr >> 5) & 3, d0 = defs[lt];
        if (!d0) break;
        off += d0.total;
        continue;
      }
      var local = hdr & 0x0f;
      if (hdr & 0x40) { // definition
        off++; // reserved
        var arch = v.getUint8(off++);
        var le = arch === 0;
        var global = v.getUint16(off, le); off += 2;
        var n = v.getUint8(off++);
        var fields = [], total = 0;
        for (var i = 0; i < n; i++) {
          var num = v.getUint8(off), size = v.getUint8(off + 1), base = v.getUint8(off + 2);
          off += 3;
          fields.push({ num: num, size: size, base: base & 0x1f, at: total });
          total += size;
        }
        if (hdr & 0x20) { // developer fields
          var nd = v.getUint8(off++);
          for (var j = 0; j < nd; j++) { total += v.getUint8(off + 1); off += 3; }
        }
        defs[local] = { global: global, fields: fields, total: total, le: le };
      } else {
        var d = defs[local];
        if (!d) break;
        if (d.global === 20) { // record
          var lat = null, lon = null;
          d.fields.forEach(function (f) {
            if (f.size === 4 && (f.num === 0 || f.num === 1)) {
              var raw = v.getInt32(off + f.at, d.le);
              if (raw !== 0x7fffffff) {
                if (f.num === 0) lat = raw * 180 / 2147483648;
                else lon = raw * 180 / 2147483648;
              }
            }
          });
          if (lat !== null && lon !== null) pts.push([lat, lon]);
        }
        off += d.total;
      }
    }
    return pts;
  }
  function parseZipRoute(buf) {
    var v = new DataView(buf);
    var eocd = -1;
    for (var i = buf.byteLength - 22; i >= 0 && i > buf.byteLength - 66000; i--) {
      if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return Promise.resolve([]);
    var count = v.getUint16(eocd + 10, true);
    var cdOff = v.getUint32(eocd + 16, true);
    var dec = new TextDecoder();
    var entries = [];
    for (var k = 0; k < count; k++) {
      if (v.getUint32(cdOff, true) !== 0x02014b50) break;
      var method = v.getUint16(cdOff + 10, true);
      var compSize = v.getUint32(cdOff + 20, true);
      var nameLen = v.getUint16(cdOff + 28, true);
      var extraLen = v.getUint16(cdOff + 30, true);
      var commentLen = v.getUint16(cdOff + 32, true);
      var localOff = v.getUint32(cdOff + 42, true);
      var name = dec.decode(new Uint8Array(buf, cdOff + 46, nameLen));
      entries.push({ name: name, method: method, compSize: compSize, localOff: localOff });
      cdOff += 46 + nameLen + extraLen + commentLen;
    }
    var entry = entries.filter(function (e) { return /\.(fit|gpx|tcx)$/i.test(e.name); })[0];
    if (!entry) return Promise.resolve([]);
    var lo = entry.localOff;
    var dataOff = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
    var comp = new Uint8Array(buf, dataOff, entry.compSize);
    var rawP = entry.method === 0
      ? Promise.resolve(comp.buffer.slice(comp.byteOffset, comp.byteOffset + comp.byteLength))
      : new Response(new Blob([comp]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
    return rawP.then(function (raw) {
      return /\.fit$/i.test(entry.name) ? parseFitRoute(raw) : parseXmlRoute(dec.decode(raw));
    }).catch(function () { return []; });
  }
  function captureRouteFromFile(file) {
    if (!file) return;
    file.arrayBuffer().then(function (buf) {
      var name = (file.name || '').toLowerCase();
      var head = new TextDecoder().decode(new Uint8Array(buf.slice(0, 16)));
      if (/\.zip$/.test(name) || head.indexOf('PK') === 0) return parseZipRoute(buf);
      if (/\.fit$/.test(name) || head.indexOf('.FIT') !== -1) return parseFitRoute(buf);
      return parseXmlRoute(new TextDecoder().decode(buf));
    }).then(function (pts) {
      if (pts && pts.length > 1) {
        step2.route = downsample(pts, 700);
        step2.sig = '';
        if (step2.active) renderStep2();
      }
    }).catch(function () {});
  }
  function routeSvg() {
    var pts = step2.route;
    if (!pts || pts.length < 2) {
      return '<svg viewBox="0 0 360 215" preserveAspectRatio="none">' +
        '<path d="M40 188 C110 145 95 102 185 86 S305 44 328 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
    }
    var meanLat = pts.reduce(function (a, q) { return a + q[0]; }, 0) / pts.length;
    var kx = Math.cos(meanLat * Math.PI / 180);
    var xs = pts.map(function (q) { return q[1] * kx; });
    var ys = pts.map(function (q) { return -q[0]; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var W = 360, H = 215, pad = 26;
    var scale = Math.min((W - pad * 2) / Math.max(maxX - minX, 1e-9), (H - pad * 2) / Math.max(maxY - minY, 1e-9));
    var ox = (W - (maxX - minX) * scale) / 2, oy = (H - (maxY - minY) * scale) / 2;
    var xy = pts.map(function (q, i) {
      return [ox + (xs[i] - minX) * scale, oy + (ys[i] - minY) * scale];
    });
    var dAttr = xy.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ');
    var a = xy[0], b = xy[xy.length - 1];
    return '<svg viewBox="0 0 360 215">' +
      '<path d="' + dAttr + '" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="' + dAttr + '" fill="none" stroke="#f97316" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="' + a[0].toFixed(1) + '" cy="' + a[1].toFixed(1) + '" r="6" fill="#22c55e" stroke="#fff" stroke-width="2.5"/>' +
      '<circle cx="' + b[0].toFixed(1) + '" cy="' + b[1].toFixed(1) + '" r="6" fill="#2b2b28" stroke="#fff" stroke-width="2.5"/></svg>';
  }

  function buildStep2() {
    if (step2El) return;
    step2El = document.createElement('div');
    step2El.id = 'ux-step2';
    step2El.setAttribute('data-ux', 'step2');
    step2El.innerHTML =
      '<div class="wrap">' +
      '<div class="steps"></div>' +
      '<div class="kicker"></div>' +
      '<div class="name-row"><input class="name-input" id="ux-s2-name" type="text" autocomplete="off">' +
      '<span class="name-edit"></span></div><div class="date"></div>' +
      '<div class="map"><div class="route-host"></div>' +
      '<div class="hud"><span class="hud-l"></span><span class="hud-r"></span></div></div>' +
      '<div class="stats"></div>' +
      '<div class="seg-list" id="ux-m-list"></div>' +
      '<div class="ux-pause-group" id="ux-m-pause" data-ux="seg-pause" style="display:none"></div>' +
      '<div class="m-note" id="ux-m-note"></div>' +
      '<div class="spacer"></div>' +
      '<button type="button" class="secondary" id="ux-m-add"></button>' +
      '<button type="button" class="secondary" id="ux-s2-photos"></button>' +
      '<button type="button" class="cta" id="ux-s2-next"></button>' +
      '<button type="button" class="ghost" id="ux-s2-home"></button>' +
      '<input type="file" id="ux-s2-file" accept="image/*,.heic,.heif" multiple hidden>' +
      '<input type="file" id="ux-m-file" accept=".fit,.gpx,.tcx,.zip,.gz,image/*,.heic,.heif" multiple hidden>' +
      '</div>';
    document.body.appendChild(step2El);
    var fileInp = step2El.querySelector('#ux-s2-file');
    step2El.querySelector('#ux-s2-photos').addEventListener('click', function () { fileInp.click(); });
    fileInp.addEventListener('change', function () {
      if (fileInp.files && fileInp.files.length) {
        step2.photos = step2.photos.concat([].slice.call(fileInp.files));
        step2.sig = '';
        renderStep2();
      }
      fileInp.value = '';
    });
    var nameInp = step2El.querySelector('#ux-s2-name');
    nameInp.addEventListener('input', function () {
      step2.customName = nameInp.value;
      if (multi.active) { multi.mergedName = nameInp.value; multi.nameEdited = true; publishMulti(); }
    });
    var mFileInp = step2El.querySelector('#ux-m-file');
    step2El.querySelector('#ux-m-add').addEventListener('click', function () { mFileInp.click(); });
    mFileInp.addEventListener('change', function () {
      if (mFileInp.files && mFileInp.files.length) {
        handlePickedFiles([].slice.call(mFileInp.files));
      }
      mFileInp.value = '';
    });
    var segList = step2El.querySelector('#ux-m-list');
    segList.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('button[data-act]');
      if (!btn || btn.disabled) return;
      var row = btn.closest('.seg');
      var idx = multi.segments.findIndex(function (s) {
        return String(s.id) === row.getAttribute('data-seg-id');
      });
      if (idx < 0) return;
      var act = btn.getAttribute('data-act');
      if (act === 'del') {
        multi.segments.splice(idx, 1);
        multi.dirty = true;
        if (multi.segments.length === 1) step2.customName = multi.mergedName;
      }
      else if (act === 'up' && idx > 0) {
        var tmp = multi.segments[idx - 1];
        multi.segments[idx - 1] = multi.segments[idx];
        multi.segments[idx] = tmp;
        multi.manualOrder = true;
      } else if (act === 'down' && idx < multi.segments.length - 1) {
        var tmp2 = multi.segments[idx + 1];
        multi.segments[idx + 1] = multi.segments[idx];
        multi.segments[idx] = tmp2;
        multi.manualOrder = true;
      } else return;
      multi.active = multi.segments.length > 1;
      refreshMultiMeta();
      step2.sig = '';
      renderStep2();
    });
    segList.addEventListener('input', function (e) {
      var row = e.target.closest && e.target.closest('.seg');
      if (!row) return;
      var seg = multi.segments.filter(function (s) {
        return String(s.id) === row.getAttribute('data-seg-id');
      })[0];
      if (!seg) return;
      if (e.target.classList.contains('seg-label')) {
        seg.name = e.target.value;
        publishMulti();
      }
    });
    segList.addEventListener('change', function (e) {
      var row = e.target.closest && e.target.closest('.seg');
      if (!row || e.target.type !== 'color') return;
      var seg = multi.segments.filter(function (s) {
        return String(s.id) === row.getAttribute('data-seg-id');
      })[0];
      if (!seg) return;
      seg.color = e.target.value;
      publishMulti();
      step2.sig = '';
      renderStep2();
    });
    step2El.querySelector('#ux-s2-next').addEventListener('click', function () {
      if (multi.dirty && !multi.segments.length) {
        showToast(t('請先加入至少一段路線', 'Add at least one route first'), false);
        return;
      }
      if (multi.active || (multi.dirty && multi.segments.length)) { nextMulti(); return; }
      var name = (step2.customName || '').trim();
      var orig = step2.data && step2.data.name;
      step2El.classList.remove('show');
      if (name && name !== orig) {
        // Apply through the app's own Activity name field on Check, so the
        // preview title card and export filename use the edited name.
        applyingName = true;
        navigateApp('/check');
        var tries = 0;
        (function applyName() {
          var inp = [].slice.call(document.querySelectorAll('input')).filter(function (x) { return x.type === 'text' && x.id !== 'ux-s2-name' && !x.closest('[data-ux]'); })[0];
          if (inp) {
            inp.focus();
            inp.select();
            if (!document.execCommand('insertText', false, name)) {
              var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
              setter.call(inp, name);
              inp.dispatchEvent(new Event('input', { bubbles: true }));
              inp.dispatchEvent(new Event('change', { bubbles: true }));
            }
            inp.blur();
            setTimeout(function () { applyingName = false; navigateApp('/flyover'); injectStep2Photos(); }, 450);
            return;
          }
          if (++tries < 20) setTimeout(applyName, 250);
          else { applyingName = false; navigateApp('/flyover'); injectStep2Photos(); }
        })();
      } else {
        navigateApp('/flyover');
        injectStep2Photos();
      }
    });
    step2El.querySelector('#ux-s2-home').addEventListener('click', function () {
      resetStep2();
      navigateApp('/');
    });
  }
  function scrapeStep2() {
    var main = document.querySelector('main');
    if (!main) return;
    var txt = main.innerText || '';
    var lines = txt.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    function afterLabel(labels) {
      for (var i = 0; i < lines.length - 1; i++) {
        if (labels.indexOf(lines[i]) !== -1) return lines[i + 1];
      }
      return '';
    }
    var h1 = main.querySelector('h1');
    var name = h1 ? h1.innerText.trim() : '';
    if (/Reservoir Loop/.test(name)) name = t('台北淡水河畔跑步（範例）', 'Taipei Riverside Run (sample)');
    var dateLine = '';
    for (var i = 0; i < lines.length; i++) {
      if (/\d{4}/.test(lines[i]) && lines[i].indexOf('·') !== -1) { dateLine = lines[i]; break; }
    }
    var dist = afterLabel(['距離', 'Distance']);
    var time = afterLabel(['移動時間', 'Moving time']);
    var hr = afterLabel(['平均心率', 'Average heart rate', 'Avg heart rate', 'Heart rate']);
    // Full overview data : Step 2 shows the same stats the app's
    // overview page shows, not just distance/time/HR.
    function field(labels) {
      for (var i = 0; i < lines.length - 1; i++) {
        if (labels.indexOf(lines[i]) !== -1) {
          var sub = lines[i + 2] || '';
          if (!/elapsed|stopped|GAP|max|loss|over|最高|下降/.test(sub)) sub = '';
          return [lines[i + 1], sub];
        }
      }
      return ['', ''];
    }
    var fTime = field(['移動時間', 'Moving time']);
    var fPace = field(['平均配速', 'Average pace', 'Avg pace', '平均速度', 'Average speed']);
    var fHr = field(['平均心率', 'Average heart rate', 'Avg heart rate', 'Heart rate']);
    var fGain = field(['總爬升', 'Elevation gain', 'Total ascent', 'Ascent']);
    var fBest = field(['最佳配速', 'Best pace', 'Fastest pace', '最佳速度', 'Top speed']);
    // Require a real activity header (date line + moving time): during lazy
    // load the overview route briefly shows home marketing content whose
    // sample card also contains a distance.
    if (dist && /\d/.test(dist) && dateLine && time) {
      // Overview may still be in mi before the auto-km switch lands.
      var mi = dist.match(/^([\d.]+)\s*mi$/);
      if (lang === 'zh' && mi) dist = (parseFloat(mi[1]) * 1.60934).toFixed(2) + 'km';
      step2.data = { name: name, date: dateLine, dist: dist, time: time, hr: hr,
        fTime: fTime, fPace: fPace, fHr: fHr, fGain: fGain, fBest: fBest };
    }
  }
  function renderStep2() {
    buildStep2();
    if (!multi.active) scrapeStep2();
    var d = step2.data || {};
    var segSig = multi.segments.map(function (sg) {
      return sg.id + ':' + sg.color + ':' + sg.name;
    }).join(',');
    var sig = [lang, multi.active, JSON.stringify(d),
      step2.photos.length, step2.route ? step2.route.length : 0,
      segSig, multi.mergedName, segPause].join('|');
    if (sig === step2.sig) return;
    // Do not clobber a label/name the user is typing in.
    var ae = document.activeElement;
    if (ae && step2El.contains(ae) && ae.tagName === 'INPUT' && ae.type === 'text' &&
        step2.sig) return;
    step2.sig = sig;
    var labels = lang === 'zh' ? ['首頁', '載入', '預覽', '匯出'] : ['Home', 'Load', 'Preview', 'Export'];
    var stepsHtml = '';
    labels.forEach(function (lb, i) {
      var n = i + 1;
      stepsHtml += '<span class="st' + (n === 2 ? ' on' : n < 2 ? ' done' : '') + '">' +
        '<span class="n">' + (n < 2 ? '✓' : n) + '</span>' + lb + '</span>';
      if (n < 4) stepsHtml += '<span class="bar"></span>';
    });
    step2El.querySelector('.steps').innerHTML = stepsHtml;
    var nameInp2 = step2El.querySelector('#ux-s2-name');
    step2El.querySelector('.name-edit').textContent = t('✎ 可編輯', '✎ edit');
    var addBtn = step2El.querySelector('#ux-m-add');
    var note = step2El.querySelector('#ux-m-note');
    if (multi.active) {
      refreshMultiMeta();
      var segs = multi.segments;
      var totalDist = segs.reduce(function (a, sg) { return a + sg.dist; }, 0);
      var totalDur = segs.reduce(function (a, sg) { return a + sg.dur; }, 0);
      step2El.querySelector('.kicker').textContent = t(
        'STEP 2 · 多段路線（' + segs.length + ' 段）',
        'STEP 2 · ' + segs.length + ' ROUTES');
      nameInp2.style.fontSize = '15px';
      if (document.activeElement !== nameInp2) {
        nameInp2.value = multi.mergedName;
        nameInp2.placeholder = t('合併名稱（匯出檔名）', 'Combined name (export filename)');
      }
      var starts = segs.filter(function (sg) { return sg.start; });
      step2El.querySelector('.date').textContent = starts.length
        ? fmtSegDate(segs[0]) + ' – ' + fmtSegDate(segs[segs.length - 1])
        : t('依你排的順序連續播放', 'Played in your chosen order');
      step2El.querySelector('.route-host').innerHTML = multiMapSvg();
      step2El.querySelector('.hud-l').textContent = t(
        '每段一種顏色', 'One colour per part');
      step2El.querySelector('.hud-r').textContent = fmtDistKm(totalDist);
      var totalGain = 0, hasEle = false;
      segs.forEach(function (sg) {
        var ref = null;
        sg.points.forEach(function (q) {
          if (!isFinite(q.ele)) return;
          hasEle = true;
          if (ref === null) { ref = q.ele; return; }
          if (q.ele - ref >= 3) { totalGain += q.ele - ref; ref = q.ele; }
          else if (ref - q.ele >= 3) ref = q.ele;
        });
      });
      var mstats = [[fmtDistKm(totalDist), t('總距離', 'TOTAL DISTANCE')],
        [fmtDur(totalDur), t('總時間', 'TOTAL TIME')],
        [String(segs.length), t('段數', 'PARTS')]];
      if (hasEle && totalGain > 0) {
        mstats.push(['+' + Math.round(totalGain) + 'm', t('總爬升', 'ELEV GAIN')]);
      }
      step2El.querySelector('.stats').innerHTML = mstats.map(function (x) {
        return '<div class="s"><div class="v">' + x[0] + '</div><div class="l">' + x[1] + '</div></div>';
      }).join('');
      renderMultiList();
      var pauseEl = step2El.querySelector('#ux-m-pause');
      pauseEl.style.display = '';
      pauseEl.innerHTML = pauseGroupHtml();
      note.textContent = t(
        '播放時依序連續飛越，段與段之間會顯示下一段標籤卡。' +
        (multi.shifted
          ? '已依你排的順序銜接時間；照片以 GPS 位置定位為準。'
          : '保留各段原始時間，照片可依時間定位。') +
        '注意：段標籤與顏色只在預覽顯示，不會燒進匯出影片，匯出路線為單一顏色。',
        'Plays continuously in order with a label card between parts. ' +
        (multi.shifted
          ? 'Times were joined in your chosen order; photos are placed by GPS location.'
          : 'Original times are kept, so photos can be placed by time.') +
        ' Note: part labels/colours show in preview only and are not burned ' +
        'into the exported video; the exported route is a single colour.');
      addBtn.textContent = t('＋ 加入更多路線', '＋ Add more routes');
      addBtn.style.display = '';
    } else {
      nameInp2.style.fontSize = '';
      step2El.querySelector('.kicker').textContent = t('STEP 2 · 載入完成', 'STEP 2 · LOADED');
      if (document.activeElement !== nameInp2) {
        nameInp2.value = step2.customName || d.name || '';
        nameInp2.placeholder = t('活動名稱', 'Activity name');
      }
      step2El.querySelector('.route-host').innerHTML = routeSvg();
      var date = (d.date || '');
      if (lang === 'zh') {
        date = date.replace(/Running/g, '跑步').replace(/Cycling/g, '騎行')
          .replace(/Sample data/g, '範例資料').replace(/Hiking/g, '健行');
      }
      step2El.querySelector('.date').textContent = date;
      step2El.querySelector('.hud-l').textContent = step2.route
        ? t('● 起點　● 終點', '● start　● finish') : t('路線示意', 'Route sketch');
      step2El.querySelector('.hud-r').textContent = d.dist || '';
      var stats = [];
      if (d.dist) stats.push([d.dist, t('距離', 'DISTANCE'), '']);
      if (d.fTime && d.fTime[0]) stats.push([d.fTime[0], t('移動時間', 'MOVING TIME'), d.fTime[1]]);
      else if (d.time) stats.push([d.time, t('時間', 'TIME'), '']);
      if (d.fPace && /\d/.test(d.fPace[0])) stats.push([d.fPace[0].replace(/\s+/g, ''), t('平均配速', 'AVG PACE'), d.fPace[1]]);
      if (d.fHr && /\d/.test(d.fHr[0])) stats.push([d.fHr[0].replace(/\s+/g, ''), t('平均心率', 'AVG HR'), d.fHr[1]]);
      else if (d.hr && /\d/.test(d.hr)) stats.push([d.hr.replace(/\s+/g, ''), t('平均心率', 'AVG HR'), '']);
      if (d.fGain && /\d/.test(d.fGain[0])) stats.push([d.fGain[0].replace(/\s+/g, ''), t('總爬升', 'ELEV GAIN'), d.fGain[1]]);
      if (d.fBest && /\d/.test(d.fBest[0])) stats.push([d.fBest[0].replace(/\s+/g, ''), t('最佳配速', 'BEST PACE'), d.fBest[1]]);
      step2El.querySelector('.stats').innerHTML = stats.map(function (x) {
        return '<div class="s"><div class="v">' + escHtml(x[0]) + '</div><div class="l">' + x[1] + '</div>' +
          (x[2] ? '<div class="sub2">' + escHtml(x[2]) + '</div>' : '') + '</div>';
      }).join('');
      step2El.querySelector('#ux-m-list').innerHTML = '';
      step2El.querySelector('#ux-m-pause').style.display = 'none';
      note.textContent = '';
      addBtn.textContent = t('＋ 加入另一段路線（合併多段）', '＋ Add another route (merge)');
      addBtn.style.display = multi.segments.length ? '' : 'none';
    }
    step2El.querySelector('#ux-s2-photos').textContent = step2.photos.length
      ? t('加入照片（已選 ' + step2.photos.length + ' 張）', 'Add photos (' + step2.photos.length + ' selected)')
      : t('加入照片', 'Add photos');
    step2El.querySelector('#ux-s2-next').textContent = t('下一步：預覽', 'Next: Preview');
    step2El.querySelector('#ux-s2-home').textContent = t('回首頁', 'Back home');
  }
  function injectStep2Photos() {
    if (step2.injected >= step2.photos.length) return;
    var tries = 0;
    (function attempt() {
      var inp = [].slice.call(document.querySelectorAll('input[type="file"][accept*="image"]'))
        .filter(function (x) { return !x.closest('[data-ux]'); })[0];
      if (inp) {
        try {
          var dt = new DataTransfer();
          step2.photos.slice(step2.injected).forEach(function (f) { dt.items.add(f); });
          inp.files = dt.files;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          step2.injected = step2.photos.length;
          // Cap allocation reads the photo count when the app rebuilds
          // its timeline after this injection .
          window.__uxPhotoCount = step2.photos.length;
          return;
        } catch (e) { /* fall through to retry */ }
      }
      if (++tries < 24) setTimeout(attempt, 500);
    })();
  }
  function watchStep2() {
    var p = appPath();
    // Simple release has no analysis/check page: going back from Preview
    // (app's own prev link, browser back, step bar) lands on our Step 2.
    // App prev link says Analysis; in simple release it goes to Load.
    document.querySelectorAll('a[href$="/analysis"]').forEach(function (x) {
      var want = lang === 'zh' ? '← 載入' : '← Load';
      if (/←/.test(x.textContent) && x.textContent.trim() !== want) x.textContent = want;
    });
    if (step2.active && !applyingName && (p === '/analysis' || p === '/check')) {
      navigateApp('/overview', true);
      return;
    }
    if (step2Pending && Date.now() - step2Pending < 60000) {
      if (p === '/flyover') {
        // App auto-jumped to preview after load: stop at Step 2 instead.
        pendingLoad = 0;
        step2Pending = 0;
        step2.active = true;
        step2.data = null;
        step2.sig = '';
        hideToast();
        navigateApp('/overview', true);
        return;
      }
      if (p === '/library') {
        // Zip/folder import lands in the library: open the newest activity,
        // which routes to flyover and is then intercepted above.
        if (!step2.zipClickAt) {
          var btn = [].slice.call(document.querySelectorAll('main button')).filter(function (b) {
            return /^\w{3}, \w{3} \d{1,2}, \d{4}$/.test((b.innerText || '').trim());
          })[0];
          if (btn) { step2.zipClickAt = Date.now(); btn.click(); }
          else if (Date.now() - step2Pending > 10000) { step2Pending = 0; pendingLoad = 0; }
        } else if (Date.now() - step2.zipClickAt > 10000) {
          pendingLoad = 0; step2Pending = 0; step2.zipClickAt = 0;
        }
      }
    }
    if (multi.awaitFlyover) {
      if (p === '/flyover') {
        multi.awaitFlyover = false;
        hideToast();
        if (step2El) step2El.classList.remove('show');
        injectStep2Photos();
        renderSegOverlay();
        return;
      }
      if (p === '/overview') {
        if (!multi.overviewAt) multi.overviewAt = Date.now();
        else if (Date.now() - multi.overviewAt > 1000) {
          multi.overviewAt = 0;
          navigateApp('/flyover');
          return;
        }
      }
      if (Date.now() - multi.awaitSince > 45000) {
        multi.awaitFlyover = false;
        showToast(t('合併載入逾時，請再按一次下一步',
          'Merge load timed out, tap Next again'), false, true);
      } else {
        // Keep Step 2 covering the app while the merged file loads.
        buildStep2();
        step2El.classList.add('show');
        return;
      }
    }
    if (step2.active && (p === '/overview' || (multi.active && p === '/'))) {
      buildStep2();
      renderStep2();
      step2El.classList.add('show');
    } else if (step2El) {
      step2El.classList.remove('show');
    }
  }

  document.addEventListener('click', function (e) {
    var lnk = e.target.closest && e.target.closest('a[href]');
    if (lnk && step2.active) {
      var href = lnk.getAttribute('href') || '';
      if (/\/(analysis|check|overview)$/.test(href)) {
        e.preventDefault(); e.stopPropagation();
        navigateApp('/overview');
        return;
      }
    }
    var a = e.target.closest && e.target.closest('a[download]');
    var name = (step2.customName || '').trim();
    if (a && name) {
      var ext = (a.getAttribute('download').match(/\.[a-z0-9]+$/i) || ['.mp4'])[0];
      a.setAttribute('download', name.replace(/[\\/:*?"<>|]/g, ' ').trim() + ext);
    }
  }, true);

  /* ---------- Multi-route merge (2026-12-26) ----------
     The app bundle has a native parts/combine path, but only via the
     Library (tick checkboxes, persistent library entries, time order
     only, overlap rejected, routeOnly rejected) and its part label
     card hard-codes TMB stats for any part index < 8. Driving that UI
     from here would be fragile and pollute the user's library, and it
     still has a single route colour. So the enhance layer parses each
     segment itself, lets the user order/label/colour them in Step 2,
     merges them into one TCX (original timestamps kept when the chosen
     order is chronological and non-overlapping, otherwise laid
     back-to-back with a 60 s gap) and feeds that single activity to
     the app. Segment label/colour cards are a preview overlay driven
     by the playback position; they are NOT burned into the exported
     video, and the route line itself stays the app's single colour.
     That limitation is stated in the Step 2 UI. */
  var SEG_PALETTE = ['#f97316', '#3b82f6', '#22c55e', '#d946ef', '#eab308',
    '#06b6d4', '#ef4444', '#8b5cf6', '#14b8a6', '#f43f5e'];
  var multi = { active: false, segments: [], mergedName: '', nameEdited: false,
    manualOrder: false, dirty: false, feeding: false, awaitFlyover: false, awaitSince: 0,
    overviewAt: 0, overlayIdx: -1, cardIdx: -1, cardUntil: 0,
    boundaries: [], totalWeight: 0, shifted: false };
  var segSeq = 0;
  function resetMulti() {
    multi = { active: false, segments: [], mergedName: '', nameEdited: false,
      manualOrder: false, dirty: false, feeding: false, awaitFlyover: false, awaitSince: 0,
      overviewAt: 0, overlayIdx: -1, cardIdx: -1, cardUntil: 0,
      boundaries: [], totalWeight: 0, shifted: false };
    var card = document.getElementById('ux-seg-card');
    if (card) card.classList.remove('show');
    window.__uxSegBounds = [];
    publishMulti();
  }
  function publishMulti() {
    try {
      window.__uxMulti = {
        active: multi.active, mergedName: multi.mergedName,
        manualOrder: multi.manualOrder, shifted: multi.shifted,
        overlayIdx: multi.overlayIdx, boundaries: multi.boundaries.slice(), segPause: segPause,
        awaitFlyover: multi.awaitFlyover, photos: step2.photos.length,
        photosInjected: step2.injected,
        segments: multi.segments.map(function (s) {
          return { label: s.name, color: s.color, dist: Math.round(s.dist),
            dur: Math.round(s.dur), start: s.start, points: s.points.length,
            fileName: s.fileName };
        })
      };
    } catch (e) {}
  }
  function havM(a, b, c, d) {
    var R = 6371000, p = Math.PI / 180;
    var x = Math.sin((c - a) * p / 2) * Math.sin((c - a) * p / 2) +
      Math.cos(a * p) * Math.cos(c * p) *
      Math.sin((d - b) * p / 2) * Math.sin((d - b) * p / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
  }
  function speedForType(type) {
    type = String(type || '').toLowerCase();
    if (/cycl|bike|ride/.test(type)) return 7;
    if (/hik|walk/.test(type)) return 1.4;
    if (/run/.test(type)) return 3;
    return 2.5;
  }
  function makeSegment(name, type, fileName, points) {
    points = (points || []).filter(function (q) {
      return q && isFinite(q.lat) && isFinite(q.lon) &&
        Math.abs(q.lat) <= 90 && Math.abs(q.lon) <= 180 && (q.lat || q.lon);
    });
    if (points.length < 2) return null;
    var dist = 0, cum = [0];
    for (var i = 1; i < points.length; i++) {
      dist += havM(points[i - 1].lat, points[i - 1].lon, points[i].lat, points[i].lon);
      cum.push(dist);
    }
    var timed = points.filter(function (q) { return q.time; });
    var start = timed.length ? timed[0].time : null;
    var end = timed.length ? timed[timed.length - 1].time : null;
    var dur = (start && end && end > start) ? (end - start) / 1000
      : Math.max(60, dist / speedForType(type));
    // Chase-timeline weight: the app weights each sample interval by
    // dt * (moving ? 1 : 0.03), so stopped time barely advances playback.
    var weight = 0;
    if (timed.length > 1) {
      for (var j = 1; j < points.length; j++) {
        var a = points[j - 1], b = points[j];
        if (!a.time || !b.time) continue;
        var dt = (b.time - a.time) / 1000;
        if (dt <= 0 || dt > 86400) continue;
        var dd = cum[j] - cum[j - 1];
        weight += dt * (dd / dt > 0.5 ? 1 : 0.03);
      }
    }
    if (!weight) weight = dur;
    return { id: ++segSeq, name: (name || fileName || 'Route').trim(),
      type: type || '', fileName: fileName || '', points: points, cum: cum,
      dist: dist, dur: dur, start: start, end: end, weight: weight,
      color: SEG_PALETTE[0], hasTime: !!start };
  }
  function xmlText(s) {
    return String(s || '').replace(/<[^>]*>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
  }
  function tagVal(inner, tag) {
    var m = inner.match(new RegExp('<(?:\\w+:)?' + tag + '>([\\s\\S]*?)</(?:\\w+:)?' + tag + '>'));
    return m ? xmlText(m[1]) : '';
  }
  function parseGpxSegments(text, fileName) {
    var blocks = text.match(/<trk[\s>][\s\S]*?<\/trk>/g) ||
      text.match(/<rte[\s>][\s\S]*?<\/rte>/g) || [text];
    var segs = [];
    blocks.forEach(function (blk, bi) {
      var name = tagVal(blk, 'name') ||
        (fileName || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      var type = tagVal(blk, 'type');
      var pts = [], m;
      var re = /<(?:trkpt|rtept)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:trkpt|rtept)>)/g;
      while ((m = re.exec(blk))) {
        var attrs = m[1], inner = m[2] || '';
        var la = attrs.match(/lat="([\d.eE+-]+)"/), lo = attrs.match(/lon="([\d.eE+-]+)"/);
        if (!la || !lo) continue;
        var time = tagVal(inner, 'time');
        pts.push({ lat: parseFloat(la[1]), lon: parseFloat(lo[1]),
          ele: parseFloat(tagVal(inner, 'ele')),
          time: time ? Date.parse(time) : null,
          hr: parseFloat(tagVal(inner, 'hr')),
          cad: parseFloat(tagVal(inner, 'cad')) });
      }
      var seg = makeSegment(blocks.length > 1 ? name + ' ' + (bi + 1) : name,
        type, fileName, pts);
      if (seg) segs.push(seg);
    });
    return segs;
  }
  function parseTcxSegments(text, fileName) {
    var segs = [], m;
    var re = /<Activity\b[^>]*?(?:Sport="([^"]*)")?[^>]*>([\s\S]*?)<\/Activity>/g;
    var blocks = [];
    while ((m = re.exec(text))) blocks.push({ sport: m[1] || '', body: m[2] });
    if (!blocks.length) blocks = [{ sport: '', body: text }];
    blocks.forEach(function (blk, bi) {
      var pts = [], tm;
      var tre = /<Trackpoint>([\s\S]*?)<\/Trackpoint>/g;
      while ((tm = tre.exec(blk.body))) {
        var inner = tm[1];
        var la = parseFloat(tagVal(inner, 'LatitudeDegrees'));
        var lo = parseFloat(tagVal(inner, 'LongitudeDegrees'));
        if (!isFinite(la) || !isFinite(lo)) continue;
        var hrM = inner.match(/<HeartRateBpm>[\s\S]*?<Value>([\d.]+)<\/Value>/);
        var time = tagVal(inner, 'Time');
        pts.push({ lat: la, lon: lo,
          ele: parseFloat(tagVal(inner, 'AltitudeMeters')),
          time: time ? Date.parse(time) : null,
          hr: hrM ? parseFloat(hrM[1]) : NaN,
          cad: parseFloat(tagVal(inner, 'Cadence')) });
      }
      var base = (fileName || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      var seg = makeSegment(blocks.length > 1 ? base + ' ' + (bi + 1) : base,
        blk.sport, fileName, pts);
      if (seg) segs.push(seg);
    });
    return segs;
  }
  function parseFitSegments(buf, fileName) {
    var v = new DataView(buf), pts = [], sport = '';
    if (buf.byteLength < 14) return [];
    var headerSize = v.getUint8(0);
    var dataSize = v.getUint32(4, true);
    var end = Math.min(buf.byteLength, headerSize + dataSize);
    var defs = {}, off = headerSize, lastTs = null;
    var FIT_EPOCH = 631065600000;
    function readNum(at, size, base, le) {
      // returns NaN for FIT invalid sentinels
      if (size === 1) {
        var u8 = v.getUint8(at);
        if (base === 1) return u8 === 0x7f ? NaN : v.getInt8(at);
        return (u8 === 0xff || u8 === 0) && base !== 13 ? (u8 === 0xff ? NaN : u8) : u8;
      }
      if (size === 2) {
        var u16 = v.getUint16(at, le);
        if (u16 === 0xffff) return NaN;
        return base === 3 ? v.getInt16(at, le) : u16;
      }
      if (size === 4) {
        var u32 = v.getUint32(at, le);
        if (u32 === 0xffffffff) return NaN;
        if (base === 5) { var i32 = v.getInt32(at, le); return i32 === 0x7fffffff ? NaN : i32; }
        if (base === 8) return v.getFloat32(at, le);
        return u32;
      }
      if (size === 8 && base === 9) return v.getFloat64(at, le);
      return NaN;
    }
    function recordFields(d, at, tsOverride) {
      var f = {};
      d.fields.forEach(function (fd) {
        if (fd.size <= 8) f[fd.num] = readNum(at + fd.at, fd.size, fd.base, d.le);
      });
      var ts = tsOverride != null ? tsOverride : f[253];
      if (isFinite(ts)) lastTs = ts;
      if (isFinite(f[0]) && isFinite(f[1])) {
        var ele = isFinite(f[78]) ? f[78] / 5 - 500
          : isFinite(f[2]) ? f[2] / 5 - 500 : NaN;
        pts.push({ lat: f[0] * 180 / 2147483648, lon: f[1] * 180 / 2147483648,
          ele: ele, time: isFinite(lastTs) ? FIT_EPOCH + lastTs * 1000 : null,
          hr: isFinite(f[3]) ? f[3] : NaN, cad: isFinite(f[4]) ? f[4] : NaN });
      }
    }
    while (off < end) {
      var hdr = v.getUint8(off++);
      if (hdr & 0x80) { // compressed timestamp
        var lt = (hdr >> 5) & 3, d0 = defs[lt];
        if (!d0) break;
        var tsOff = hdr & 0x1f;
        var ts = null;
        if (lastTs != null) {
          ts = lastTs + ((tsOff - (lastTs & 0x1f) + 32) % 32);
        }
        if (d0.global === 20) recordFields(d0, off, ts);
        else if (ts != null) lastTs = ts;
        off += d0.total;
        continue;
      }
      var local = hdr & 0x0f;
      if (hdr & 0x40) {
        off++;
        var arch = v.getUint8(off++);
        var le = arch === 0;
        var global = v.getUint16(off, le); off += 2;
        var n = v.getUint8(off++);
        var fields = [], total = 0;
        for (var i = 0; i < n; i++) {
          var num = v.getUint8(off), size = v.getUint8(off + 1), base = v.getUint8(off + 2);
          off += 3;
          fields.push({ num: num, size: size, base: base & 0x1f, at: total });
          total += size;
        }
        if (hdr & 0x20) {
          var nd = v.getUint8(off++);
          for (var j = 0; j < nd; j++) { total += v.getUint8(off + 1); off += 3; }
        }
        defs[local] = { global: global, fields: fields, total: total, le: le };
      } else {
        var d = defs[local];
        if (!d) break;
        if (d.global === 20) recordFields(d, off, null);
        else if (d.global === 12 || d.global === 18) {
          d.fields.forEach(function (fd) {
            if ((d.global === 12 && fd.num === 0) || (d.global === 18 && fd.num === 5)) {
              var sp = readNum(off + fd.at, fd.size, fd.base, d.le);
              var map = { 1: 'running', 2: 'cycling', 11: 'walking', 17: 'hiking' };
              if (map[sp]) sport = map[sp];
            }
            if (fd.num === 253) {
              var tv = readNum(off + fd.at, fd.size, fd.base, d.le);
              if (isFinite(tv)) lastTs = tv;
            }
          });
        }
        off += d.total;
      }
    }
    var base = (fileName || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
    var seg = makeSegment(base, sport, fileName, pts);
    return seg ? [seg] : [];
  }
  function zipEntries(buf) {
    var v = new DataView(buf), eocd = -1;
    for (var i = buf.byteLength - 22; i >= 0 && i > buf.byteLength - 66000; i--) {
      if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return [];
    var count = v.getUint16(eocd + 10, true);
    var cdOff = v.getUint32(eocd + 16, true);
    var dec = new TextDecoder(), entries = [];
    for (var k = 0; k < count; k++) {
      if (v.getUint32(cdOff, true) !== 0x02014b50) break;
      var method = v.getUint16(cdOff + 10, true);
      var compSize = v.getUint32(cdOff + 20, true);
      var nameLen = v.getUint16(cdOff + 28, true);
      var extraLen = v.getUint16(cdOff + 30, true);
      var commentLen = v.getUint16(cdOff + 32, true);
      var localOff = v.getUint32(cdOff + 42, true);
      var name = dec.decode(new Uint8Array(buf, cdOff + 46, nameLen));
      entries.push({ name: name, method: method, compSize: compSize, localOff: localOff });
      cdOff += 46 + nameLen + extraLen + commentLen;
    }
    return entries;
  }
  function inflateEntry(buf, entry) {
    var v = new DataView(buf), lo = entry.localOff;
    var dataOff = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
    var comp = new Uint8Array(buf, dataOff, entry.compSize);
    if (entry.method === 0) {
      return Promise.resolve(comp.buffer.slice(comp.byteOffset, comp.byteOffset + comp.byteLength));
    }
    return new Response(new Blob([comp]).stream()
      .pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  }
  function segmentsFromBuffer(buf, name) {
    var lower = (name || '').toLowerCase();
    var head = new TextDecoder().decode(new Uint8Array(buf.slice(0, 64)));
    if (/\.zip$/.test(lower) || head.indexOf('PK') === 0) {
      var entries = zipEntries(buf).filter(function (e) {
        return /\.(fit|gpx|tcx|gz)$/i.test(e.name) && e.name.indexOf('__MACOSX') !== 0;
      });
      return Promise.all(entries.map(function (e) {
        return inflateEntry(buf, e).then(function (raw) {
          return segmentsFromBuffer(raw, e.name.split('/').pop());
        }).catch(function () { return []; });
      })).then(function (lists) {
        return lists.reduce(function (a, l) { return a.concat(l); }, []);
      });
    }
    if (/\.gz$/.test(lower)) {
      return new Response(new Blob([buf]).stream()
        .pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
        .then(function (raw) { return segmentsFromBuffer(raw, name.replace(/\.gz$/i, '')); });
    }
    if (/\.fit$/.test(lower) || head.indexOf('.FIT') !== -1) {
      return Promise.resolve(parseFitSegments(buf, name));
    }
    var text = new TextDecoder().decode(buf);
    if (/TrainingCenterDatabase|<tcx[\s>]/.test(text.slice(0, 2000)) || /\.tcx$/.test(lower)) {
      return Promise.resolve(parseTcxSegments(text, name));
    }
    return Promise.resolve(parseGpxSegments(text, name));
  }
  function parseFilesSegments(files) {
    return Promise.all(files.map(function (f) {
      return f.arrayBuffer().then(function (buf) {
        return segmentsFromBuffer(buf, f.name);
      }).catch(function () { return []; });
    })).then(function (lists) {
      return lists.reduce(function (a, l) { return a.concat(l); }, []);
    });
  }
  function assignColors(segs) {
    var used = multi.segments.map(function (s) { return s.color; });
    segs.forEach(function (s) {
      var c = SEG_PALETTE.filter(function (x) { return used.indexOf(x) === -1; })[0] ||
        SEG_PALETTE[(multi.segments.length + used.length) % SEG_PALETTE.length];
      s.color = c;
      used.push(c);
    });
  }
  function sortSegments() {
    multi.segments = multi.segments.map(function (s, i) { return [s, i]; })
      .sort(function (a, b) {
        var sa = a[0].start, sb = b[0].start;
        if (sa && sb) return sa - sb || a[1] - b[1];
        if (sa) return -1;
        if (sb) return 1;
        return a[1] - b[1];
      }).map(function (x) { return x[0]; });
  }
  function defaultMergedName() {
    var segs = multi.segments;
    if (!segs.length) return t('合併路線', 'Combined route');
    var starts = segs.filter(function (s) { return s.start; })
      .map(function (s) { return s.start; });
    if (starts.length) {
      var a = new Date(Math.min.apply(null, starts));
      var b = new Date(Math.max.apply(null, starts));
      var f = function (d) {
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
          '-' + String(d.getDate()).padStart(2, '0');
      };
      var span = f(a) === f(b) ? f(a) : f(a) + ' – ' + f(b);
      return span + ' · ' + t(segs.length + ' 段', segs.length + ' routes');
    }
    return t('合併路線（' + segs.length + ' 段）',
      'Combined route (' + segs.length + ' parts)');
  }
  function refreshMultiMeta() {
    if (!multi.nameEdited) multi.mergedName = defaultMergedName();
    // Overlay boundaries by chase-timeline weight, incl. gap weight.
    var preserve = canPreserveTimes();
    multi.shifted = !preserve && multi.segments.length > 1;
    var bounds = [], acc = 0, total = 0;
    multi.segments.forEach(function (s, i) {
      if (i > 0 && preserve) {
        var gap = (s.start - multi.segments[i - 1].end) / 1000;
        acc += Math.min(Math.max(gap, 0), 30000) * 0.03;
      }
      bounds.push(acc);
      acc += s.weight;
    });
    total = acc || 1;
    multi.boundaries = bounds.map(function (x) { return x / total; });
    multi.totalWeight = total;
    // Distance fractions for the timeline pause patch .
    var totDist = multi.segments.reduce(function (a, sg) { return a + sg.dist; }, 0) || 1;
    var accD = 0, distBounds = [];
    multi.segments.forEach(function (sg, i) {
      if (i > 0) distBounds.push(accD / totDist);
      accD += sg.dist;
    });
    window.__uxSegBounds = multi.segments.length > 1 ? distBounds : [];
    window.__uxSegPause = segPause;
    publishMulti();
  }
  function canPreserveTimes() {
    var segs = multi.segments;
    for (var i = 0; i < segs.length; i++) {
      if (!segs[i].start || !segs[i].end) return false;
      if (i > 0 && segs[i].start < segs[i - 1].end - 60000) return false;
    }
    return segs.length > 0;
  }
  function addSegments(segs, photos) {
    if (!segs.length && !(photos && photos.length)) return false;
    var wasEmpty = !multi.segments.length;
    assignColors(segs);
    if (segs.length) multi.dirty = true;
    multi.segments = multi.segments.concat(segs);
    if (!multi.manualOrder) sortSegments();
    if (wasEmpty) {
      // Fresh multi pick: colours follow the sorted order, not pick order.
      multi.segments.forEach(function (sg, i) {
        sg.color = SEG_PALETTE[i % SEG_PALETTE.length];
      });
    }
    if (photos && photos.length) {
      step2.photos = step2.photos.concat(photos);
    }
    multi.active = multi.segments.length > 1;
    refreshMultiMeta();
    step2.sig = '';
    return true;
  }
  function fmtDistKm(m) { return (m / 1000).toFixed(2) + ' km'; }
  function fmtDur(sec) {
    sec = Math.round(sec);
    var h = Math.floor(sec / 3600), mm = Math.floor(sec % 3600 / 60), ss = sec % 60;
    return h ? h + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0')
      : mm + ':' + String(ss).padStart(2, '0');
  }
  function fmtSegDate(seg) {
    if (!seg.start) return t('無時間', 'no time');
    var d = new Date(seg.start);
    return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function segPathD(points, W, H, pad, bounds) {
    var pts = downsample(points.map(function (q) { return [q.lat, q.lon]; }), 400);
    var meanLat = bounds.meanLat, kx = Math.cos(meanLat * Math.PI / 180);
    var xs = pts.map(function (q) { return q[1] * kx; });
    var ys = pts.map(function (q) { return -q[0]; });
    var scale = Math.min((W - pad * 2) / Math.max(bounds.maxX - bounds.minX, 1e-9),
      (H - pad * 2) / Math.max(bounds.maxY - bounds.minY, 1e-9));
    var ox = (W - (bounds.maxX - bounds.minX) * scale) / 2;
    var oy = (H - (bounds.maxY - bounds.minY) * scale) / 2;
    return pts.map(function (q, i) {
      return (i ? 'L' : 'M') + (ox + (xs[i] - bounds.minX) * scale).toFixed(1) +
        ' ' + (oy + (ys[i] - bounds.minY) * scale).toFixed(1);
    }).join(' ');
  }
  function routeBounds(segList) {
    var all = [];
    segList.forEach(function (s) {
      downsample(s.points, 300).forEach(function (q) { all.push(q); });
    });
    if (!all.length) return null;
    var meanLat = all.reduce(function (a, q) { return a + q.lat; }, 0) / all.length;
    var kx = Math.cos(meanLat * Math.PI / 180);
    var xs = all.map(function (q) { return q.lon * kx; });
    var ys = all.map(function (q) { return -q.lat; });
    return { meanLat: meanLat, minX: Math.min.apply(null, xs),
      maxX: Math.max.apply(null, xs), minY: Math.min.apply(null, ys),
      maxY: Math.max.apply(null, ys) };
  }
  function multiMapSvg() {
    var bounds = routeBounds(multi.segments);
    if (!bounds) return routeSvg();
    var paths = multi.segments.map(function (s) {
      var d = segPathD(s.points, 360, 215, 26, bounds);
      return '<path d="' + d + '" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>';
    }).join('');
    return '<svg viewBox="0 0 360 215">' + paths + '</svg>';
  }
  function segThumbSvg(seg) {
    var bounds = routeBounds([seg]);
    if (!bounds) return '';
    var d = segPathD(seg.points, 72, 48, 7, bounds);
    return '<svg viewBox="0 0 72 48"><rect width="72" height="48" fill="#eef2e9"/>' +
      '<path d="' + d + '" fill="none" stroke="' + seg.color +
      '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function renderMultiList() {
    var host = step2El.querySelector('#ux-m-list');
    if (!host) return;
    host.innerHTML = '';
    multi.segments.forEach(function (seg, i) {
      var row = document.createElement('div');
      row.className = 'seg';
      row.setAttribute('data-seg-id', seg.id);
      row.innerHTML =
        '<div class="seg-thumb">' + segThumbSvg(seg) + '</div>' +
        '<div class="seg-main">' +
        '<div class="seg-top"><span class="seg-idx" style="background:' + seg.color + '">' +
        (i + 1) + '</span>' +
        '<input class="seg-label" type="text" autocomplete="off" aria-label="' +
        escHtml(t('第 ' + (i + 1) + ' 段標籤', 'Part ' + (i + 1) + ' label')) +
        '" value="' + escHtml(seg.name) + '"></div>' +
        '<div class="seg-meta">' + escHtml(fmtSegDate(seg)) + ' · ' +
        fmtDistKm(seg.dist) + ' · ' + fmtDur(seg.dur) +
        (seg.hasTime ? '' : t('（估計）', ' (est.)')) + '</div>' +
        '<div class="seg-actions">' +
        '<label class="seg-color"><input type="color" aria-label="' +
        escHtml(t('第 ' + (i + 1) + ' 段顏色', 'Part ' + (i + 1) + ' colour')) +
        '" value="' + seg.color + '"><span>' + t('顏色', 'Colour') + '</span></label>' +
        '<button type="button" data-act="up" aria-label="' +
        escHtml(t('第 ' + (i + 1) + ' 段上移', 'Move part ' + (i + 1) + ' up')) +
        '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" data-act="down" aria-label="' +
        escHtml(t('第 ' + (i + 1) + ' 段下移', 'Move part ' + (i + 1) + ' down')) +
        '"' + (i === multi.segments.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button type="button" data-act="del" aria-label="' +
        escHtml(t('刪除第 ' + (i + 1) + ' 段', 'Delete part ' + (i + 1))) +
        '">' + t('刪除', 'Delete') + '</button>' +
        '</div></div>';
      host.appendChild(row);
    });
  }
  function buildMergedTcx() {
    // TCX (not GPX) so DistanceMeters can be rebased per segment:
    // the app recomputes GPX distance by haversine across segment
    // boundaries, which would count the jump between two far-apart
    // routes as travelled distance. With DistanceMeters on every
    // point the app keeps our per-segment cumulative distance.
    var segs = multi.segments;
    var preserve = canPreserveTimes();
    var totalPts = segs.reduce(function (a, s) { return a + s.points.length; }, 0);
    var stride = totalPts > 70000 ? Math.ceil(totalPts / 70000) : 1;
    var cursor = preserve ? segs[0].start : (segs[0].start || Date.now());
    var firstStart = cursor;
    var totalDist = segs.reduce(function (a, s) { return a + s.dist; }, 0);
    var totalDur = segs.reduce(function (a, s) { return a + s.dur; }, 0);
    var type0 = String(segs[0].type || '').toLowerCase();
    var sport = /run/.test(type0) ? 'Running'
      : /cycl|bik|ride/.test(type0) ? 'Biking'
      : /hik|walk/.test(type0) ? 'Hiking' : 'Other';
    var lastT = 0, baseDist = 0, out = [];
    out.push('<?xml version="1.0" encoding="UTF-8"?>');
    out.push('<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2">');
    out.push('<Activities><Activity Sport="' + sport + '">');
    out.push('<Id>' + new Date(firstStart).toISOString() + '</Id>');
    out.push('<Lap StartTime="' + new Date(firstStart).toISOString() + '">' +
      '<TotalTimeSeconds>' + Math.round(totalDur) + '</TotalTimeSeconds>' +
      '<DistanceMeters>' + totalDist.toFixed(1) + '</DistanceMeters>' +
      '<Intensity>Active</Intensity><TriggerMethod>Manual</TriggerMethod>');
    segs.forEach(function (seg) {
      var segStart = preserve ? seg.start : cursor;
      out.push('<Track>');
      var speed = speedForType(seg.type);
      seg.points.forEach(function (q, qi) {
        if (stride > 1 && qi % stride && qi !== seg.points.length - 1) return;
        var offset = (q.time && seg.start) ? q.time - seg.start
          : (seg.cum[qi] / speed) * 1000;
        var tt = segStart + offset;
        if (tt <= lastT) tt = lastT + 1000;
        lastT = tt;
        var s = '<Trackpoint><Time>' + new Date(tt).toISOString() + '</Time>' +
          '<Position><LatitudeDegrees>' + q.lat.toFixed(7) +
          '</LatitudeDegrees><LongitudeDegrees>' + q.lon.toFixed(7) +
          '</LongitudeDegrees></Position>';
        if (isFinite(q.ele)) s += '<AltitudeMeters>' + q.ele.toFixed(1) + '</AltitudeMeters>';
        s += '<DistanceMeters>' + (baseDist + seg.cum[qi]).toFixed(1) + '</DistanceMeters>';
        if (isFinite(q.hr)) {
          s += '<HeartRateBpm><Value>' + Math.round(q.hr) + '</Value></HeartRateBpm>';
        }
        if (isFinite(q.cad)) s += '<Cadence>' + Math.round(q.cad) + '</Cadence>';
        s += '</Trackpoint>';
        out.push(s);
      });
      out.push('</Track>');
      baseDist += seg.dist;
      if (!preserve) cursor = lastT + 60000;
    });
    out.push('</Lap></Activity></Activities></TrainingCenterDatabase>');
    return out.join('\n');
  }
  function feedFileToApp(file) {
    var tries = 0;
    (function attempt() {
      var inp = [].slice.call(document.querySelectorAll('input[type="file"]'))
        .filter(function (x) {
          return !x.closest('[data-ux]') && !x.hasAttribute('webkitdirectory') &&
            !/image/.test(x.accept || '');
        })[0];
      if (inp) {
        try {
          var dt = new DataTransfer();
          dt.items.add(file);
          inp.files = dt.files;
          multi.feeding = true;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        } catch (e) { multi.feeding = false; }
      }
      if (++tries < 40) setTimeout(attempt, 300);
      else showToast(t('找不到上傳入口，請回首頁重試', 'Upload entry not found, go home and retry'), false, true);
    })();
  }
  function nextMulti() {
    if (!multi.segments.length) return;
    refreshMultiMeta();
    var name = (multi.mergedName || defaultMergedName()).trim();
    multi.mergedName = name;
    step2.customName = name;
    step2Pending = 0;
    pendingLoad = 0;
    multi.awaitFlyover = true;
    multi.awaitSince = Date.now();
    multi.overviewAt = 0;
    multi.overlayIdx = -1;
    multi.cardIdx = -1;
    publishMulti();
    showToast(t('合併 ' + multi.segments.length + ' 段路線中…',
      'Merging ' + multi.segments.length + ' routes…'), true, true);
    var tcx = buildMergedTcx();
    var file = new File([tcx], name.replace(/[\\/:*?"<>|]/g, ' ') + '.tcx',
      { type: 'application/vnd.garmin.tcx+xml' });
    if (appPath() !== '/') navigateApp('/');
    setTimeout(function () { feedFileToApp(file); }, 350);
  }
  function isImageFile(f) {
    return /^image\//.test(f.type || '') || /\.(jpe?g|png|heic|heif|webp)$/i.test(f.name || '');
  }
  function handlePickedFiles(files) {
    var routes = files.filter(function (f) { return !isImageFile(f); });
    var photos = files.filter(isImageFile);
    if (!routes.length) return;
    showToast(t('解析檔案中…', 'Parsing file…'), true, true);
    parseFilesSegments(routes).then(function (segs) {
      if (segs.length >= 2 || (segs.length >= 1 && multi.segments.length >= 1 &&
          step2.active)) {
        // Multi-segment: stop here in Step 2, do not feed the app yet.
        var wasActive = step2.active;
        if (!wasActive) {
          resetStep2();
          step2.active = true;
          step2.data = null;
        }
        addSegments(segs, photos);
        multi.active = multi.segments.length > 1;
        step2.sig = '';
        hideToast();
        buildStep2();
        renderStep2();
        step2El.classList.add('show');
        showToast(t('已加入 ' + segs.length + ' 段，共 ' + multi.segments.length +
          ' 段（依開始時間排序，可上下移調整）',
          'Added ' + segs.length + ' part(s), ' + multi.segments.length +
          ' total (sorted by start time, reorder with ↑ ↓)'), false);
        return;
      }
      if (segs.length === 1 && !step2.active) {
        // Single route: keep the original flow, remember the segment so
        // "add another route" in Step 2 can merge from here.
        resetStep2();
        pendingLoad = Date.now();
        step2Pending = Date.now();
        step2.route = downsample(segs[0].points.map(function (q) {
          return [q.lat, q.lon];
        }), 700);
        if (photos.length) step2.photos = photos;
        assignColors(segs);
        multi.segments = segs;
        multi.dirty = false;
        refreshMultiMeta();
        publishMulti();
        feedFileToApp(routes[0]);
        return;
      }
      if (segs.length === 1 && step2.active) {
        addSegments(segs, photos);
        multi.active = multi.segments.length > 1;
        step2.sig = '';
        hideToast();
        renderStep2();
        return;
      }
      // Unparseable: hand the original file(s) to the app so its own
      // error message shows, exactly as before.
      resetStep2();
      pendingLoad = Date.now();
      step2Pending = Date.now();
      captureRouteFromFile(routes[0]);
      feedFileToApp(routes[0]);
    }).catch(function () {
      resetStep2();
      pendingLoad = Date.now();
      step2Pending = Date.now();
      feedFileToApp(routes[0]);
    });
  }
  function segIndexAtPlayback() {
    var range = document.querySelector('input[type="range"][aria-label="Playback position"]');
    if (!range) return -1;
    var max = Number(range.max), val = Number(range.value);
    if (!isFinite(max) || max <= 0) return -1;
    // Timeline: 3 s establish + 1.2 s reveal, then chase, then
    // 1.6 + 3.2 + 2 s ending (see bundle timeline builder).
    var chase = max - 11;
    var frac = chase > 1 ? (val - 4.2) / chase : val / max;
    frac = Math.min(1, Math.max(0, frac));
    var idx = 0;
    for (var i = 0; i < multi.boundaries.length; i++) {
      if (frac >= multi.boundaries[i]) idx = i;
    }
    return idx;
  }
  function renderSegOverlay() {
    var card = document.getElementById('ux-seg-card');
    var on = multi.active && multi.segments.length > 1 && appPath() === '/flyover';
    if (!on) {
      if (card) card.classList.remove('show');
      return;
    }
    if (!card) {
      card = document.createElement('div');
      card.id = 'ux-seg-card';
      card.setAttribute('data-ux', 'seg-card');
      card.setAttribute('role', 'status');
      document.body.appendChild(card);
    }
    var idx = segIndexAtPlayback();
    if (idx < 0) { card.classList.remove('show'); return; }
    var seg = multi.segments[idx];
    if (idx !== multi.overlayIdx) {
      multi.overlayIdx = idx;
      multi.cardIdx = idx;
      multi.cardUntil = Date.now() + 2800;
      publishMulti();
    }
    // Segment chip removed (v17 user feedback); transition card only.
    if (Date.now() < multi.cardUntil && multi.cardIdx === idx) {
      card.innerHTML = '<div class="bar" style="background:' + seg.color + '"></div>' +
        '<div class="eyebrow">' + escHtml(t(
          '第 ' + (idx + 1) + ' / ' + multi.segments.length + ' 段',
          'PART ' + (idx + 1) + ' OF ' + multi.segments.length) +
          ' · ' + fmtSegDate(seg)) + '</div>' +
        '<div class="title">' + escHtml(seg.name) + '</div>' +
        '<div class="sub">' + fmtDistKm(seg.dist) + ' · ' + fmtDur(seg.dur) + '</div>';
      card.classList.add('show');
    } else {
      card.classList.remove('show');
    }
  }

  /* ---------- export preparing/failure state ---------- */
  var exportState = null;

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
        watchStep2();
        renderSteps();
        applyCollapse();
        document.querySelectorAll('.ux-toggle').forEach(function (b) { if (b._uxPaint) b._uxPaint(); });
        addThumbs(document);
        syncChecks();
        translateTree(document.body);
        document.title = lang === 'zh' ? '路線動畫' : 'Activity Visualizer';
        if (lang === 'zh' && !window.__uxKmSet) {
          var kmBtn = [].slice.call(document.querySelectorAll('header button')).filter(function (x) { return x.textContent.trim() === 'km'; })[0];
          var miBtn = [].slice.call(document.querySelectorAll('header button')).filter(function (x) { return x.textContent.trim() === 'mi'; })[0];
          if (kmBtn && miBtn && miBtn.getAttribute('aria-pressed') === 'true') { window.__uxKmSet = true; kmBtn.click(); }
          else if (kmBtn) window.__uxKmSet = true;
        }
        renderProgress();
        renderTileProgress();
        paintSimplePanels();
        syncPauseLang();
        renderConfirmBar();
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
    setInterval(function () { watchStep2(); renderSteps(); watchLoadState(); }, 700);
    setInterval(function () { try { renderProgress(); } catch (e) {} }, 100);
    setInterval(function () { try { renderTileProgress(); } catch (e) {} }, 250);
    setInterval(function () { try { renderSegOverlay(); } catch (e) {} }, 200);
    window.addEventListener('popstate', refreshAll);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
