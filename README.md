# 🏮 打烊前兩小時 · 晚安小灶

深夜暖光下的雙人合作小店經營遊戲（純前端、單一 HTML 檔）。

沒有倒數、不扣血、不趕客人 —— 備料、切菜、慢煮、盛盤、滑盤出餐，陪每位深夜客人吃一碗暖胃的湯。

## 🎮 線上遊玩

**👉 https://dinis0404.github.io/goodnight-kitchen/**

## 🤝 雙人連線

**方式一：PeerJS P2P（預設，零設定）**

1. 一人點「🏮 房主開店（Host）」
2. 點上方「🔗 邀請連結」把 `?room=XXXX` 連結傳給夥伴
3. 夥伴打開連結後點「🚪 加入房間（Join）」即可同步遊戲

**方式二：權威伺服器模式（進階，持久化存檔）**

想讓進度存在你電腦、跨網連線更穩的話：

1. 下載本倉庫的 [`server/`](./server/) 資料夾（`server.js` + `package.json`），在電腦執行：
   ```bash
   cd server
   npm install
   npm start          # 啟動 http://localhost:3000
   cloudflared tunnel --url http://localhost:3000   # 另開終端機，取得臨時 HTTPS 網址
   ```
2. 遊戲大廳把隧道網址（如 `https://xxxx.trycloudflare.com`）貼進「房主伺服器網址」欄位
3. 邀請連結會自動帶上 `&server=xxx`，夥伴點開即連上你的伺服器
4. 每個房間的進度即時寫入 `saves/room_XXXX.json`；伺服器沒開時自動退回 P2P 模式

## ✨ 特色

- A 端「暖燈票夾」：看暗號點餐紙條、打勾備料送往灶台
- B 端「互動灶台」：Canvas 粒子切菜、湯色混合、滑盤出餐動畫
- 4 個成長階段：雙爐灶與調味 → 店貓「麻糬」、暖簾與黑膠唱片機 → 自由特餐挑戰
- 暖心紙條圖鑑 & 黑暗料理圖鑑（煮錯也會被溫柔收錄）
- Web Audio 合成 Lo-Fi BGM、打烊鐵閘結算動畫、結算卡 PNG 匯出
- localStorage 存檔（可匯出／匯入 JSON）

## 🛠️ 技術

- 純 HTML / CSS / JavaScript，無需建置，開箱即玩
- Canvas 2D 場景與粒子系統
- 三模連線自動切換：Socket.io 權威伺服器 → PeerJS（WebRTC DataChannel）P2P → BroadcastChannel 同頁備援

## 📄 授權

MIT
