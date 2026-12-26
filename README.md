# 🏮 打烊前兩小時 · 晚安小灶

深夜暖光下的雙人合作小店經營遊戲（純前端、單一 HTML 檔）。

沒有倒數、不扣血、不趕客人 —— 備料、切菜、慢煮、盛盤、滑盤出餐，陪每位深夜客人吃一碗暖胃的湯。

## 🎮 線上遊玩

**👉 https://dinis0404.github.io/goodnight-kitchen/**

## 🤝 雙人連線

支援 **PeerJS P2P 跨裝置連線**（手機連電腦）與同頁雙開：

1. 一人點「🏮 房主開店（Host）」
2. 點上方「🔗 邀請連結」把 `?room=XXXX` 連結傳給夥伴
3. 夥伴打開連結後點「🚪 加入房間（Join）」即可同步遊戲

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
- PeerJS（WebRTC DataChannel）P2P 同步 + BroadcastChannel 同頁備援

## 📄 授權

MIT
