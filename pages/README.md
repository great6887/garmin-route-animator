# 路線動畫手機版（簡單版）

GitHub Pages 網站的快照，線上版：https://great6887.github.io/garmin-route-animator/

- 部署分支是 `gh-pages`（網站根目錄）；這個 `pages/` 目錄是同一份內容進 `main` 的存檔，讓手機版成果跟 skill 本體一起版控。
- 簡單版只釋出四個選項：**地圖風格、路線顏色、照片、段間停頓**。相機、比例、播放長度、即時數據、開場、匯出畫質等複雜選項先不 release，功能保留在 bundle 裡、介面隱藏、沿用預設值（直式 9:16 等），之後要釋出再打開。
- `ui-enhance.js` 是注入層：首頁、4 步驟、多路線合併、勾選清單設定、確認套用、中英切換、簡單版隱藏邏輯都在這裡。
- `assets/` 是編譯後的 app bundle（含歷次修復 patch），不是原始碼；原始 web-app 在 repo 的 `web-app/`。
- 檔案都在使用者裝置上處理，不上傳。
