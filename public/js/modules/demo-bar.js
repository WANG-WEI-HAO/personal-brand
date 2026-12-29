import { isFirebaseConfigured } from "../config/firebase-config.js";
import { applyDemoPreset, getDemoPresetMode } from "../services/firebase-service.js";

/**
 * 體驗沙盒懸浮工具列（僅於尚未設定 Firebase 的 Demo 模式自動顯示）
 * - 讓客戶能一鍵在「空白範本（自己填）」與「模擬示範資料」間切換
 * - 並可一鍵跳轉視覺化 CMS 後台與獨立行動名片頁
 * - 正式上線填入 Firebase Config 後，此工具列將自動隱藏
 */
export function mountDemoBar({ page = "home", onDataChange } = {}) {
  if (isFirebaseConfigured()) return;
  if (document.getElementById("pb-demo-float-bar")) return;

  const bar = document.createElement("aside");
  bar.id = "pb-demo-float-bar";
  bar.className = "demo-float-bar";
  bar.setAttribute("aria-label", "個人品牌體驗沙盒工具列");

  const renderInner = () => {
    const isSample = getDemoPresetMode() === "sample";
    const toggleLabel = isSample ? "🧹 切換空白範本" : "✨ 套用模擬示範";
    const switchPageHref = page === "card" ? "./" : "card.html";
    const switchPageLabel = page === "card" ? "🌐 回官網首頁" : "🪪 獨立名片頁";

    bar.innerHTML = `
      <span class="demo-float-badge">🧪 體驗模式</span>
      <button type="button" class="demo-float-btn is-accent" id="demo-float-toggle-preset">${toggleLabel}</button>
      <a class="demo-float-btn is-primary" href="admin.html">🎨 進入 CMS 試玩</a>
      <a class="demo-float-btn" href="${switchPageHref}">${switchPageLabel}</a>
      <button type="button" class="demo-float-close" id="demo-float-close" aria-label="收合體驗工具列" title="暫時隱藏工具列">×</button>
    `;

    bar.querySelector("#demo-float-toggle-preset")?.addEventListener("click", () => {
      const nextMode = getDemoPresetMode() === "sample" ? "blank" : "sample";
      const nextData = applyDemoPreset(nextMode);
      renderInner();
      if (typeof onDataChange === "function") {
        onDataChange(nextData);
      }
    });

    bar.querySelector("#demo-float-close")?.addEventListener("click", () => {
      bar.remove();
    });
  };

  renderInner();
  document.body.appendChild(bar);
}
