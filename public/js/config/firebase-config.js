/**
 * Firebase 設定檔（留空即自動啟用「互動體驗沙盒模式」）
 *
 * - 留空狀態：CMS 後台免登入即可直接編輯，所有修改儲存在使用者自己的瀏覽器 localStorage，
 *   非常適合給客戶 Demo 試玩，每位訪客互不干擾。
 * - 正式上線：前往 Firebase Console 建立 Web App 並填入以下設定與管理員信箱白名單，
 *   即可自動切換為 Google 登入驗證 + Firestore 雲端同步 + 即時網站分析。
 */
export const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

/**
 * 允許登入 CMS 後台並寫入 Firestore 的管理員信箱白名單
 * （正式上線時需與 firestore.rules 保持一致）
 */
export const ADMIN_EMAILS = [
  "your-admin@example.com"
];

export const FIRESTORE_COLLECTION = "siteContent";
export const FIRESTORE_DOC_ID = "main";

export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
      FIREBASE_CONFIG.projectId &&
      FIREBASE_CONFIG.appId
  );
}
