import { resolveImageUrl } from "./media-utils.js";
import { renderQrMonkeyCanvas, buildVCardString, DEFAULT_QR_CARD } from "./qr-monkey.js";

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

let escBound = false;

export function downloadVCard(siteData = {}) {
  const vcf = buildVCardString(siteData);
  const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Wei-Hao-Wang.vcf";
  a.click();
  URL.revokeObjectURL(url);
}

function getDefaultSiteUrl() {
  if (typeof window !== "undefined" && /^https?:/i.test(window.location.href)) {
    return new URL("./", window.location.href).href;
  }
  return "https://wang-wei-hao.github.io/personal-brand/";
}

export async function downloadQrPng(siteData = {}) {
  const hero = siteData.hero || {};
  const qr = { ...DEFAULT_QR_CARD, ...(siteData.qrCard || {}) };
  const hiCanvas = document.createElement("canvas");
  await renderQrMonkeyCanvas(hiCanvas, { ...qr, url: (qr.url || getDefaultSiteUrl()).trim(), size: 1000 }, hero);
  const a = document.createElement("a");
  a.href = hiCanvas.toDataURL("image/png");
  a.download = "personal-brand-qrcode.png";
  a.click();
}

export async function shareCardLink({ title, text, url }) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch (err) {
      if (err && err.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "fallback";
  }
}

export async function openQrSpotlightModal(siteData = {}) {
  const hero = siteData.hero || {};
  const qr = { ...DEFAULT_QR_CARD, ...(siteData.qrCard || {}) };
  const fullName = hero.portraitName || hero.name || "您的姓名 Your Name";
  const role = String(hero.title || "個人品牌官網")
    .replace(/^[^｜|]+[｜|]\s*/, "")
    .trim();
  const cardUrl = (qr.url || getDefaultSiteUrl()).trim();

  let overlay = document.getElementById("qr-spotlight-modal");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "qr-spotlight-modal";
    overlay.className = "qr-spotlight-overlay hidden";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "現場全螢幕 QR Code 亮碼模式");
    document.body.appendChild(overlay);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.add("hidden");
    });
  }

  overlay.innerHTML = `
    <div class="qr-spotlight-card">
      <button type="button" class="qr-spotlight-close" id="qr-spotlight-close-btn" aria-label="關閉亮碼模式">×</button>
      <p class="qr-spotlight-kicker">現場掃碼收藏</p>
      <h2 class="qr-spotlight-name">${escapeHtml(fullName)}</h2>
      <p class="qr-spotlight-role">${escapeHtml(role)}</p>
      <div class="qr-spotlight-canvas-wrap">
        <canvas id="qr-spotlight-canvas" aria-label="全螢幕高對比 QR Code"></canvas>
      </div>
      <p class="qr-spotlight-url">${escapeHtml(cardUrl)}</p>
      <p class="qr-spotlight-tip">將手機螢幕亮度調高，方便對方遠距離掃描</p>
    </div>
  `;

  overlay.classList.remove("hidden");
  overlay.querySelector("#qr-spotlight-close-btn")?.addEventListener("click", () => {
    overlay.classList.add("hidden");
  });

  const canvas = overlay.querySelector("#qr-spotlight-canvas");
  await renderQrMonkeyCanvas(canvas, { ...qr, url: cardUrl, size: 900 }, hero);
}

/**
 * 掛載互動 3D 雙面翻轉實體名片（可供首頁彈窗與獨立名片頁共用）
 */
export async function mountInteractiveFlipCard(container, siteData = {}, options = {}) {
  if (!container) return null;

  const hero = siteData.hero || {};
  const contact = siteData.contact || {};
  const qr = { ...DEFAULT_QR_CARD, ...(siteData.qrCard || {}) };

  const avatarSrc = resolveImageUrl(hero.avatarUrl, "assets/avatar.jpg");
  const fullName = hero.portraitName || hero.name || "您的姓名 Your Name";
  const role = String(hero.title || "個人品牌官網")
    .replace(/^[^｜|]+[｜|]\s*/, "")
    .trim();
  const lead = (qr.cardLead || "").trim() || hero.lead || "打造專屬於您的個人品牌名片。";
  const badgeText = (qr.badgeText || "").trim() || hero.portraitRole || "個人數位名片";
  const backHint = (qr.backHint || "").trim() || "掃描 QR Code 收藏名片";
  const allowedStyles = new Set(["brand", "obsidian", "royal", "warm"]);
  const cardStyle = allowedStyles.has(qr.cardStyle) ? qr.cardStyle : "brand";
  const cardUrl = (qr.url || getDefaultSiteUrl()).trim();
  const shareUrl = options.shareUrl || cardUrl;
  const email = (contact.email || "hello@example.com").trim();
  const services = (Array.isArray(hero.services) && hero.services.length > 0
    ? hero.services
    : ["✨ 核心服務項目一", "🎯 核心服務項目二", "💡 核心服務項目三"]
  )
    .filter(Boolean)
    .slice(0, 4);

  const uniqueId = `flip-qr-${Math.random().toString(36).slice(2, 8)}`;
  const showCardPageLink = Boolean(options.showCardPageLink);
  const showSpotlightBtn =
    options.showSpotlightBtn !== undefined ? Boolean(options.showSpotlightBtn) : qr.showSpotlightBtn !== false;

  container.innerHTML = `
    <div class="flip-card-wrap">
      <div class="flip-card-scene" id="${uniqueId}-scene">
        <div class="flip-card-tilt" id="${uniqueId}-tilt">
          <div class="flip-card-inner" id="${uniqueId}-inner" role="button" tabindex="0" aria-pressed="false" aria-label="點擊翻轉數位名片查看背面 QR Code">
            <!-- 正面：品牌質感卡面 -->
            <div class="flip-face flip-face-front flip-style-${cardStyle}">
              <div class="flip-glare" aria-hidden="true"></div>
              <div class="flip-front-top">
                <span class="flip-brand-pill">${escapeHtml(badgeText)}</span>
                <span class="flip-hint-chip">↻ 點擊翻面</span>
              </div>

              <div class="flip-identity">
                <img class="flip-avatar" src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(fullName)}" onerror="this.onerror=null;this.src='assets/avatar.jpg';" />
                <div class="flip-identity-text">
                  <h3 class="flip-name">${escapeHtml(fullName)}</h3>
                  <p class="flip-role">${escapeHtml(role)}</p>
                </div>
              </div>

              <p class="flip-lead">${escapeHtml(lead)}</p>

              <div class="flip-services">
                ${services.map((s) => `<span class="flip-service-chip">${escapeHtml(s)}</span>`).join("")}
              </div>

              <div class="flip-front-foot">
                <span class="flip-foot-email">${escapeHtml(email)}</span>
                <span class="flip-foot-cue">查看 QR Code →</span>
              </div>
            </div>

            <!-- 背面：高對比 QR Code 與聯絡資訊 -->
            <div class="flip-face flip-face-back">
              <div class="flip-back-accent" aria-hidden="true"></div>
              <div class="flip-back-head">
                <div class="flip-back-id">
                  <img class="flip-back-avatar" src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(fullName)}" onerror="this.onerror=null;this.src='assets/avatar.jpg';" />
                  <div>
                    <strong>${escapeHtml(fullName)}</strong>
                    <span>${escapeHtml(backHint)}</span>
                  </div>
                </div>
                <span class="flip-back-cue">↻ 回正面</span>
              </div>

              <div class="flip-qr-box">
                <canvas id="${uniqueId}-canvas" aria-label="數位名片 QR Code"></canvas>
              </div>
              <p class="flip-qr-url">${escapeHtml(cardUrl.replace(/^https?:\/\//, ""))}</p>

              <div class="flip-contact-strip">
                <span>✉ ${escapeHtml(email)}</span>
                ${qr.phone ? `<span>📞 ${escapeHtml(qr.phone)}</span>` : ""}
                ${qr.lineId ? `<span>💬 LINE: ${escapeHtml(qr.lineId)}</span>` : ""}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="flip-actions-bar">
        <button type="button" class="btn btn-secondary btn-sm" data-flip-toggle="true">🔄 翻面看 QR</button>
        <button type="button" class="btn btn-primary btn-sm" data-flip-vcf="true">📥 存聯絡人</button>
        <button type="button" class="btn btn-secondary btn-sm" data-flip-share="true">📤 分享名片</button>
        ${
          showSpotlightBtn
            ? `<button type="button" class="btn btn-secondary btn-sm" data-flip-spotlight="true">🔦 現場亮碼</button>`
            : `<button type="button" class="btn btn-secondary btn-sm" data-flip-download="true">⬇ 下載 QR</button>`
        }
      </div>

      ${
        showCardPageLink
          ? `
        <div class="flip-sub-links">
          <a href="card.html" class="flip-card-page-link">🪪 開啟獨立名片頁 ↗</a>
          <button type="button" class="flip-text-btn" data-flip-download="true">⬇ 下載高解析 QR PNG</button>
        </div>`
          : ""
      }

      <p class="dcard-status" data-flip-status="true" aria-live="polite"></p>
    </div>
  `;

  const scene = container.querySelector(`#${uniqueId}-scene`);
  const tiltEl = container.querySelector(`#${uniqueId}-tilt`);
  const innerEl = container.querySelector(`#${uniqueId}-inner`);
  const canvas = container.querySelector(`#${uniqueId}-canvas`);
  const toggleBtn = container.querySelector("[data-flip-toggle]");
  const statusEl = container.querySelector("[data-flip-status]");

  let flipped =
    options.startFlipped !== undefined ? Boolean(options.startFlipped) : Boolean(qr.defaultFlipBack);

  const setFlipped = (next) => {
    flipped = Boolean(next);
    innerEl?.classList.toggle("is-flipped", flipped);
    innerEl?.setAttribute("aria-pressed", String(flipped));
    if (toggleBtn) {
      toggleBtn.textContent = flipped ? "🔄 翻回正面" : "🔄 翻面看 QR";
    }
    if (typeof options.onFlip === "function") {
      options.onFlip(flipped);
    }
  };

  if (flipped) {
    setFlipped(true);
  }

  const showStatus = (msg) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
  };

  // 點擊卡片本體翻轉
  innerEl?.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    setFlipped(!flipped);
  });

  innerEl?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped(!flipped);
    }
  });

  toggleBtn?.addEventListener("click", () => setFlipped(!flipped));

  // 滑鼠移過微傾 3D 反光質感（桌面裝置，無動態偏好限制時啟用）
  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  if (scene && tiltEl && !prefersReducedMotion) {
    scene.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = scene.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 9;
      const ry = (px - 0.5) * 11;
      tiltEl.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      tiltEl.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      tiltEl.style.setProperty("--gx", `${Math.round(px * 100)}%`);
      tiltEl.style.setProperty("--gy", `${Math.round(py * 100)}%`);
    });
    scene.addEventListener("pointerleave", () => {
      tiltEl.style.setProperty("--rx", "0deg");
      tiltEl.style.setProperty("--ry", "0deg");
      tiltEl.style.setProperty("--gx", "50%");
      tiltEl.style.setProperty("--gy", "25%");
    });
  }

  container.querySelector("[data-flip-vcf]")?.addEventListener("click", () => {
    downloadVCard(siteData);
    showStatus("已下載電子名片（Wei-Hao-Wang.vcf），可直接加入通訊錄！");
    options.onAction?.("vcf");
  });

  container.querySelector("[data-flip-share]")?.addEventListener("click", async () => {
    const res = await shareCardLink({
      title: `${fullName}｜數位名片`,
      text: `${role} — ${lead}`,
      url: shareUrl
    });
    if (res === "shared") {
      showStatus("已開啟系統分享！");
    } else if (res === "copied") {
      showStatus("已複製名片網址：" + shareUrl);
    } else if (res === "fallback") {
      showStatus("名片網址：" + shareUrl);
    }
    options.onAction?.("share");
  });

  container.querySelector("[data-flip-spotlight]")?.addEventListener("click", async () => {
    await openQrSpotlightModal(siteData);
    options.onAction?.("spotlight");
  });

  container.querySelectorAll("[data-flip-download]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await downloadQrPng(siteData);
      showStatus("已下載高解析 QR Code（1000×1000 PNG）");
      options.onAction?.("download_qr");
    });
  });

  // 繪製專屬 QR Code（同步 CMS 配色與造型設定）
  await renderQrMonkeyCanvas(canvas, { ...qr, size: 720 }, hero);

  return { setFlipped };
}

export function closeDigitalCardModal() {
  const modal = document.getElementById("digital-card-modal");
  if (modal) modal.classList.add("hidden");
  const spotlight = document.getElementById("qr-spotlight-modal");
  if (spotlight) spotlight.classList.add("hidden");
}

export async function openDigitalCardModal(siteData = {}, modalOptions = {}) {
  let modal = document.getElementById("digital-card-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "digital-card-modal";
    modal.className = "dcard-overlay hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "個人數位名片與 QR Code");
    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeDigitalCardModal();
    });
  }

  if (!escBound) {
    escBound = true;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDigitalCardModal();
    });
  }

  modal.innerHTML = `
    <div class="dcard-box dcard-box-3d">
      <div class="dcard-modal-bar">
        <span class="dcard-modal-title">🪪 3D 雙面數位名片</span>
        <button type="button" class="dcard-close" id="dcard-close-btn" aria-label="關閉數位名片">×</button>
      </div>
      <div id="dcard-3d-mount"></div>
    </div>
  `;

  modal.classList.remove("hidden");
  modal.querySelector("#dcard-close-btn")?.addEventListener("click", closeDigitalCardModal);

  const cardPageUrl = new URL("card.html", getDefaultSiteUrl()).href;
  const mountEl = modal.querySelector("#dcard-3d-mount");
  await mountInteractiveFlipCard(mountEl, siteData, {
    shareUrl: cardPageUrl,
    showCardPageLink: true,
    onFlip: modalOptions.onFlip,
    onAction: modalOptions.onAction
  });
}
