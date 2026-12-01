# Collog — 本機資料保存版
保留 Figma Make 原始介面，新增 localStorage 保存專案、任務、聊天室訊息、分組、會議、投票、討論紀錄及提醒狀態。

## 啟動
使用 Node.js 22.12 以上（建議最新版 LTS）。在此資料夾開啟終端機：

```
npm install
npm run dev
```

開啟終端機顯示的網址。部署 Vercel 可使用 Vite 預設設定，build command 為 npm run build，output directory 為 dist。

## 驗收
登入展示模式，建立專案、任務、會議、訊息及紀錄，重新整理同一網址，確認資料仍存在。清除網站資料會重置。

## 限制
僅同一瀏覽器保存；不支援跨裝置同步、真實帳號驗證、多人協作。原有 AI 回覆為預設文字。不要輸入真實密碼或敏感資料。尚未完成瀏覽器驗收。
