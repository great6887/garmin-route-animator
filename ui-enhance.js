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
    'RESERVOIR LOOP': '水庫環線', 'SAMPLE': '範例', 'FLYOVER': '飛越', 'SAMPLE RUN · 3D FLYOVER': '範例跑步 · 3D 飛越',
    'TIME ×60': '時間 ×60', 'Reservoir Loop': '水庫環線',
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
    '上傳 .fit / .gpx，自動產生 3D 飛越影片。檔案只在你的手機處理，不上傳。': 'Upload a .fit / .gpx and get a 3D flyover video automatically. Files stay on your phone.',
    '範例效果': 'Sample', '點此看範例飛越': 'Tap to watch the sample',
    '選擇檔案': 'Choose file', '先看範例路線': 'Watch the sample route',
    '範例影片': 'Sample video'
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
    '#ux-step2{position:fixed;inset:0;z-index:9998;background:#fdfdfc;color:#2b2b28;overflow-y:auto;display:none;font-weight:300}',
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
    '#ux-step2 .stats{display:flex;justify-content:space-between;padding:22px 2px 0;font-variant-numeric:tabular-nums}',
    '#ux-step2 .stats .s{text-align:left}',
    '#ux-step2 .stats .v{font-size:15px;font-weight:400}',
    '#ux-step2 .stats .l{font-size:10px;opacity:.55;margin-top:3px;letter-spacing:.06em}',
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
    '.ux-pending{outline:2px solid #2b2b28!important;outline-offset:2px;position:relative}',
    '.ux-pending::after{content:"●";position:absolute;top:2px;right:6px;font-size:9px;color:#2b2b28}',
    'input[aria-label="Playback position"]{touch-action:none}'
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

  /* ---------- Settings confirm (2026-12-26) ----------
     Step 3 setting changes stage instead of applying immediately, so the
     preview does not reload on every tap. Confirm replays the staged
     interactions; cancel discards them. */
  var pendingSettings = []; // {kind:'button'|'check'|'value', el, value}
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
    document.querySelectorAll('.ux-pending').forEach(function (el) {
      el.classList.remove('ux-pending');
    });
  }
  function cancelSettings() {
    pendingSettings = [];
    clearPendingMarks();
    renderConfirmBar();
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
        if (it.kind === 'button') it.el.click();
        else if (it.kind === 'check') { if (it.el.checked !== it.value) it.el.click(); }
        else if (it.kind === 'value') setNativeValue(it.el, it.value);
      } catch (e) {}
      setTimeout(next, 180);
    })();
  }
  var MULTI_GROUPS = { 'Live stats': true }; // legitimately multi-select
  function groupKeyOf(el) {
    var g = el.closest && el.closest('[role="group"]');
    if (!g) return null;
    return g.getAttribute('aria-label') || null;
  }
  function stageSetting(kind, el, value) {
    // Single-select per option group: staging a button replaces any other
    // staged button in the same group (last tap wins for the whole group),
    // so the user cannot mark several options in one group. Tapping the
    // currently-applied option clears the group's staged change.
    var key = kind === 'button' ? groupKeyOf(el) : null;
    if (key && !MULTI_GROUPS[key]) {
      pendingSettings = pendingSettings.filter(function (p) {
        return !(p.kind === 'button' && groupKeyOf(p.el) === key);
      });
      if (el.getAttribute('aria-pressed') === 'true') {
        clearPendingMarks();
        pendingSettings.forEach(function (p) {
          var mark = p.kind === 'check' ? (p.el.closest('label') || p.el) : p.el;
          if (mark && mark.classList) mark.classList.add('ux-pending');
        });
        renderConfirmBar();
        return;
      }
    } else {
      pendingSettings = pendingSettings.filter(function (p) { return p.el !== el; });
    }
    pendingSettings.push({ kind: kind, el: el, value: value });
    clearPendingMarks();
    pendingSettings.forEach(function (p) {
      var mark = p.kind === 'check' ? (p.el.closest('label') || p.el) : p.el;
      if (mark && mark.classList) mark.classList.add('ux-pending');
    });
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
     Coalesce scrub input through rAF and ease the dispatched position
     toward the finger target; final change snaps to the exact value. */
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
    // frame-rate independent easing (~90ms time constant)
    var k = 1 - Math.exp(-dt / 90);
    scrub.current += diff * k;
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
    if (setter && setter.set) setter.set.call(el, String(scrub.current));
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
    if (/image|heic|heif/.test(inp.accept || '')) {
      var n = inp.files.length;
      showToast(t('照片加入中…', 'Adding photos…'), true);
      setTimeout(function () {
        showToast(t('已加入 ' + n + ' 張照片', 'Added ' + n + ' photo(s)'), false);
      }, 1800);
    } else {
      resetStep2();
      pendingLoad = Date.now();
      step2Pending = Date.now();
      captureRouteFromFile(inp.files[0]);
      showToast(t('解析檔案中…', 'Parsing file…'), true, true);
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
  var step2 = { active: false, data: null, photos: [], injected: 0, zipClickAt: 0, sig: '', route: null, customName: '' };
  var step2Pending = 0; // separate from pendingLoad (toast logic clears that on nav)
  var step2El = null;
  function appPath() {
    return location.pathname.replace(/^\/garmin-route-animator/, '') || '/';
  }
  function navigateApp(path) {
    var base = /^\/garmin-route-animator/.test(location.pathname) ? '/garmin-route-animator' : '';
    history.pushState({}, '', base + path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  function resetStep2() {
    step2 = { active: false, data: null, photos: [], injected: 0, zipClickAt: 0, sig: '', route: null, customName: '' };
    if (step2El) step2El.classList.remove('show');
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
      '<div class="spacer"></div>' +
      '<button type="button" class="secondary" id="ux-s2-photos"></button>' +
      '<button type="button" class="cta" id="ux-s2-next"></button>' +
      '<button type="button" class="ghost" id="ux-s2-home"></button>' +
      '<input type="file" id="ux-s2-file" accept="image/*,.heic,.heif" multiple hidden>' +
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
    nameInp.addEventListener('input', function () { step2.customName = nameInp.value; });
    step2El.querySelector('#ux-s2-next').addEventListener('click', function () {
      var name = (step2.customName || '').trim();
      var orig = step2.data && step2.data.name;
      step2El.classList.remove('show');
      if (name && name !== orig) {
        // Apply through the app's own Activity name field on Check, so the
        // preview title card and export filename use the edited name.
        navigateApp('/check');
        var tries = 0;
        (function applyName() {
          var inp = [].slice.call(document.querySelectorAll('input')).filter(function (x) { return x.type === 'text' && x.id !== 'ux-s2-name'; })[0];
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
            setTimeout(function () { navigateApp('/flyover'); injectStep2Photos(); }, 450);
            return;
          }
          if (++tries < 20) setTimeout(applyName, 250);
          else { navigateApp('/flyover'); injectStep2Photos(); }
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
    var dateLine = '';
    for (var i = 0; i < lines.length; i++) {
      if (/\d{4}/.test(lines[i]) && lines[i].indexOf('·') !== -1) { dateLine = lines[i]; break; }
    }
    var dist = afterLabel(['距離', 'Distance']);
    var time = afterLabel(['移動時間', 'Moving time']);
    var hr = afterLabel(['平均心率', 'Average heart rate', 'Avg heart rate', 'Heart rate']);
    // Require a real activity header (date line + moving time): during lazy
    // load the overview route briefly shows home marketing content whose
    // sample card also contains a distance.
    if (dist && /\d/.test(dist) && dateLine && time) {
      // Overview may still be in mi before the auto-km switch lands.
      var mi = dist.match(/^([\d.]+)\s*mi$/);
      if (lang === 'zh' && mi) dist = (parseFloat(mi[1]) * 1.60934).toFixed(2) + 'km';
      step2.data = { name: name, date: dateLine, dist: dist, time: time, hr: hr };
    }
  }
  function renderStep2() {
    buildStep2();
    scrapeStep2();
    var d = step2.data || {};
    var sig = [lang, d.name, d.date, d.dist, d.time, d.hr, step2.photos.length,
      step2.route ? step2.route.length : 0].join('|');
    if (sig === step2.sig) return;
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
    step2El.querySelector('.kicker').textContent = t('STEP 2 · 載入完成', 'STEP 2 · LOADED');
    var nameInp2 = step2El.querySelector('#ux-s2-name');
    if (document.activeElement !== nameInp2) {
      nameInp2.value = step2.customName || d.name || '';
      nameInp2.placeholder = t('活動名稱', 'Activity name');
    }
    step2El.querySelector('.name-edit').textContent = t('✎ 可編輯', '✎ edit');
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
    if (d.dist) stats.push([d.dist, t('距離', 'DISTANCE')]);
    if (d.time) stats.push([d.time, t('時間', 'TIME')]);
    if (d.hr && /\d/.test(d.hr)) stats.push([d.hr.replace(/\s+/g, ''), t('平均心率', 'AVG HR')]);
    step2El.querySelector('.stats').innerHTML = stats.map(function (s) {
      return '<div class="s"><div class="v">' + s[0] + '</div><div class="l">' + s[1] + '</div></div>';
    }).join('');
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
      var inp = document.querySelector('input[type="file"][accept*="image"]:not(#ux-s2-file)');
      if (inp) {
        try {
          var dt = new DataTransfer();
          step2.photos.slice(step2.injected).forEach(function (f) { dt.items.add(f); });
          inp.files = dt.files;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          step2.injected = step2.photos.length;
          return;
        } catch (e) { /* fall through to retry */ }
      }
      if (++tries < 24) setTimeout(attempt, 500);
    })();
  }
  function watchStep2() {
    var p = appPath();
    if (step2Pending && Date.now() - step2Pending < 60000) {
      if (p === '/flyover') {
        // App auto-jumped to preview after load: stop at Step 2 instead.
        pendingLoad = 0;
        step2Pending = 0;
        step2.active = true;
        step2.data = null;
        step2.sig = '';
        hideToast();
        navigateApp('/overview');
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
    if (step2.active && p === '/overview') {
      buildStep2();
      renderStep2();
      step2El.classList.add('show');
    } else if (step2El) {
      step2El.classList.remove('show');
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[download]');
    var name = (step2.customName || '').trim();
    if (a && name) {
      var ext = (a.getAttribute('download').match(/\.[a-z0-9]+$/i) || ['.mp4'])[0];
      a.setAttribute('download', name.replace(/[\\/:*?"<>|]/g, ' ').trim() + ext);
    }
  }, true);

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
    window.addEventListener('popstate', refreshAll);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
