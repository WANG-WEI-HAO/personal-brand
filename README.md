# Personal Brand｜個人品牌官網與視覺化 CMS 體驗範本

這是一套**免後端即可線上試玩、接上 Firebase 即可正式上線**的模組化個人品牌官網與視覺化 CMS 範本，專為展示給客戶體驗與接案快速交付設計。

## 線上互動體驗（GitHub Pages）

- 🌐 **公開前台官網**：https://wang-wei-hao.github.io/personal-brand/
- 🪪 **獨立 3D 互動數位名片**：https://wang-wei-hao.github.io/personal-brand/card.html
- 🎨 **視覺化即時 CMS 後台（免登入直接試玩）**：https://wang-wei-hao.github.io/personal-brand/admin.html

> 💡 **體驗沙盒說明**：未設定 Firebase 時，每位客戶在自己瀏覽器編輯的內容都儲存在本機 `localStorage`，彼此完全獨立、互不干擾。

## 客戶試玩亮點

1. **空白範本 ⇄ 一鍵模擬示範資料**：
   - 預設以乾淨空白引導範本啟動，方便客戶直接填入自己的品牌名稱、簡介、服務與作品。
   - 前台左下角與 CMS 頂部皆提供「**✨ 套用模擬示範資料**」與「**🧹 還原空白範本**」，一鍵預覽成品級個人品牌網站或清空重填。
2. **視覺化所見即所得 CMS（支援桌機／平板／手機排版）**：
   - 點選左側畫布任一區塊即可編輯文案、圖片、作品集、客戶見證、合作流程與 FAQ。
   - 支援區段拖曳排序、顯示／隱藏開關、自訂新增區塊、色彩主題切換、復原／重做與 JSON 匯出匯入。
3. **3D 雙面互動數位名片與客製 QR Code**：
   - 首頁與獨立名片頁 (`card.html`) 同步支援 3D 傾斜反光、翻面查看品牌 QR Code、一鍵下載聯絡人 (`.vcf`)、現場全螢幕亮碼與 4 款卡面風格。
4. **內建網站分析儀表板（含模擬數據體驗）**：
   - 區分「不重複人數（獨立裝置）」與「瀏覽人次」、比較官網首頁與獨立名片頁成效、追蹤名片翻面／下載／亮碼／分享互動。
   - 體驗模式下內建模擬數據（並可切換歸零狀態），正式接上 Firebase 後自動切換為即時真實流量統計。

## 接案正式上線設定（Firebase）

將本專案複製給客戶正式上線時，只需完成以下 4 步：

1. 建立客戶專屬 Firebase 專案，啟用 **Authentication（Google 登入 + 匿名登入）**、**Cloud Firestore** 與 **Firebase Hosting**。
2. 將 Firebase Web App 設定與客戶管理員信箱白名單填入 [`public/js/config/firebase-config.js`](public/js/config/firebase-config.js)。
3. 將 [`firestore.rules`](firestore.rules) 中的 `your-admin@example.com` 改為客戶管理員信箱並部署安全規則，同時更新 [`.firebaserc`](.firebaserc) 的專案 ID。
4. 填入 Firebase 設定後，網站會自動關閉體驗沙盒工具列，並切換為 **Google 管理員登入驗證 + Firestore 雲端同步 + 即時訪客統計**。
