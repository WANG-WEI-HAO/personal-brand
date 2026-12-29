/**
 * 網站即時分析與訪客在線統計服務（Firestore + Anonymous Auth）
 *
 * - 前台訪客：靜默取得匿名 Auth UID（若已登入管理員則沿用），寫入：
 *   1. `sitePresence/{uid}`：每 45 秒更新一次在線心跳，CMS 即時計算目前在線人數
 *   2. `siteAnalyticsEvents/{autoId}`：記錄頁面瀏覽、作品點擊、數位名片 QR 開啟與聯絡點擊
 * - 後台 CMS：僅白名單管理員可讀取，提供即時在線訂閱（onSnapshot）與 14 天趨勢彙整
 */

import { getFirebaseContext, isAdminEmail } from "./firebase-service.js";
import { isFirebaseConfigured } from "../config/firebase-config.js";

const PRESENCE_COLLECTION = "sitePresence";
const EVENTS_COLLECTION = "siteAnalyticsEvents";
const ONLINE_WINDOW_MS = 120 * 1000; // 2 分鐘內有心跳視為在線
const HEARTBEAT_INTERVAL_MS = 45 * 1000;
const SESSION_PV_KEY = "pb_analytics_pv_logged_v1";
const DEMO_ANALYTICS_KEY = "pb_demo_analytics_mode";

export const SOURCE_LABELS = {
  google: "Google 搜尋",
  line: "LINE 分享",
  facebook: "Facebook",
  instagram: "Instagram",
  threads: "Threads",
  github: "GitHub",
  direct: "直接造訪",
  other: "其他來源"
};

export const DEVICE_LABELS = {
  mobile: "手機",
  tablet: "平板",
  desktop: "桌機"
};

let cachedUserUid = null;
let cachedCtx = null;
let heartbeatTimer = null;
let activeSectionId = "hero-section";
const clickThrottleMap = new Map();

function isCrawlerUa() {
  const ua = navigator.userAgent || "";
  return /bot|googlebot|google-inspectiontool|adsbot|bingbot|crawler|spider|slurp|duckduckbot|baiduspider|yandex|facebookexternalhit|twitterbot|line-poker|linkedinbot|lighthouse|pagespeed|chrome-lighthouse/i.test(
    ua
  );
}

function detectDeviceType() {
  const ua = navigator.userAgent || "";
  const w = window.innerWidth || 1280;
  if (/ipad|tablet|playbook|silk/i.test(ua) || (w >= 640 && w <= 1024 && "ontouchstart" in window)) {
    return "tablet";
  }
  if (/mobi|android|iphone|ipod/i.test(ua) || w < 640) {
    return "mobile";
  }
  return "desktop";
}

function detectTrafficSource() {
  const ua = navigator.userAgent || "";
  const params = new URLSearchParams(window.location.search || "");
  const utm = (params.get("utm_source") || "").toLowerCase();
  const ref = document.referrer || "";

  let referrerHost = "";
  try {
    if (ref) {
      const parsed = new URL(ref);
      if (parsed.hostname && parsed.hostname !== window.location.hostname) {
        referrerHost = parsed.hostname.toLowerCase().slice(0, 100);
      }
    }
  } catch {
    referrerHost = "";
  }

  const combined = `${utm} ${referrerHost} ${/line\//i.test(ua) ? "line" : ""}`.toLowerCase();
  let source = "direct";
  if (combined.includes("google")) {
    source = "google";
  } else if (combined.includes("line")) {
    source = "line";
  } else if (combined.includes("facebook") || combined.includes("fb.com") || combined.includes("fbcdn") || combined.includes("l.facebook")) {
    source = "facebook";
  } else if (combined.includes("instagram") || combined.includes("ig")) {
    source = "instagram";
  } else if (combined.includes("threads")) {
    source = "threads";
  } else if (combined.includes("github")) {
    source = "github";
  } else if (referrerHost) {
    source = "other";
  }

  return { source, referrerHost };
}

function getTaiwanDateKey(date = new Date()) {
  const taipei = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  return taipei.toISOString().slice(0, 10);
}

async function ensureVisitorSession() {
  if (!isFirebaseConfigured()) return null;
  const ctx = await getFirebaseContext();
  if (!ctx) return null;

  // 等待現有 Auth 狀態恢復，避免覆蓋管理員的 Google 登入狀態
  const existingUser = await new Promise((resolve) => {
    if (ctx.auth.currentUser) {
      resolve(ctx.auth.currentUser);
      return;
    }
    let settled = false;
    const unsub = ctx.authMod.onAuthStateChanged(ctx.auth, (user) => {
      if (settled) return;
      settled = true;
      unsub();
      resolve(user || null);
    });
    setTimeout(() => {
      if (settled) return;
      settled = true;
      try { unsub(); } catch {}
      resolve(ctx.auth.currentUser || null);
    }, 1500);
  });

  if (existingUser) {
    cachedCtx = ctx;
    cachedUserUid = existingUser.uid;
    return { ctx, uid: existingUser.uid };
  }

  try {
    const cred = await ctx.authMod.signInAnonymously(ctx.auth);
    cachedCtx = ctx;
    cachedUserUid = cred.user.uid;
    return { ctx, uid: cred.user.uid };
  } catch (err) {
    console.warn("[analytics] Anonymous sign-in skipped:", err?.code || err?.message);
    return null;
  }
}

function isCardPagePath() {
  const p = (window.location.pathname || "").toLowerCase();
  return p.endsWith("/card") || p.endsWith("/card/") || p.endsWith("/card.html");
}

function detectCurrentSection() {
  if (isCardPagePath()) {
    return "digital-card-page";
  }
  const sections = document.querySelectorAll("main#top > section[id]:not(.hidden)");
  let bestId = "hero-section";
  const mid = window.innerHeight * 0.35;
  for (const sec of sections) {
    const rect = sec.getBoundingClientRect();
    if (rect.top <= mid && rect.bottom >= 0) {
      bestId = sec.id;
    }
  }
  return String(bestId || "hero-section").slice(0, 40);
}

export async function initPublicAnalytics() {
  if (isCrawlerUa()) return;
  if (window.location.pathname.includes("admin")) return;

  const session = await ensureVisitorSession();
  if (!session) return;

  const { ctx, uid } = session;
  const { doc, setDoc, deleteDoc, collection, addDoc, serverTimestamp } = ctx.firestoreMod;
  const device = detectDeviceType();
  const { source, referrerHost } = detectTrafficSource();
  const onCardPage = isCardPagePath();
  const presenceRef = doc(ctx.db, PRESENCE_COLLECTION, uid);

  const sendPresence = async () => {
    if (document.visibilityState === "hidden") return;
    activeSectionId = detectCurrentSection();
    try {
      await setDoc(presenceRef, {
        uid,
        device,
        source,
        referrerHost,
        section: activeSectionId,
        lastSeen: serverTimestamp()
      });
    } catch {
      // ignore transient network errors
    }
  };

  await sendPresence();

  // 記錄本次分頁瀏覽事件（首頁與 /card 分開去重，同分頁不重複灌水）
  const pvSessionKey = `${SESSION_PV_KEY}_${onCardPage ? "card" : "home"}`;
  if (!sessionStorage.getItem(pvSessionKey)) {
    sessionStorage.setItem(pvSessionKey, "1");
    try {
      await addDoc(collection(ctx.db, EVENTS_COLLECTION), {
        uid,
        type: "pageview",
        targetId: onCardPage ? "card" : "home",
        targetLabel: onCardPage ? "獨立數位名片 (/card)" : "個人官網首頁 (/)",
        device,
        source,
        referrerHost,
        createdAt: serverTimestamp()
      });
    } catch {
      sessionStorage.removeItem(pvSessionKey);
    }
  }

  if (heartbeatTimer) clearInterval(heartbeatTimer);
  heartbeatTimer = setInterval(sendPresence, HEARTBEAT_INTERVAL_MS);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      sendPresence();
    }
  });

  window.addEventListener("pagehide", () => {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    deleteDoc(presenceRef).catch(() => {});
  });
}

export async function trackAnalyticsEvent(type, targetId = "", targetLabel = "") {
  if (isCrawlerUa()) return;
  if (window.location.pathname.includes("admin")) return;
  const allowed = new Set(["project_click", "qr_open", "social_click", "contact_click"]);
  if (!allowed.has(type)) return;

  const safeTargetId = String(targetId || "").trim().slice(0, 80);
  const safeTargetLabel = String(targetLabel || "").trim().slice(0, 120);
  const throttleKey = `${type}:${safeTargetId}`;
  const now = Date.now();
  if (now - (clickThrottleMap.get(throttleKey) || 0) < 5000) return;
  clickThrottleMap.set(throttleKey, now);

  let ctx = cachedCtx;
  let uid = cachedUserUid;
  if (!ctx || !uid) {
    const session = await ensureVisitorSession();
    if (!session) return;
    ctx = session.ctx;
    uid = session.uid;
  }

  const { collection, addDoc, serverTimestamp } = ctx.firestoreMod;
  const device = detectDeviceType();
  const { source, referrerHost } = detectTrafficSource();

  try {
    await addDoc(collection(ctx.db, EVENTS_COLLECTION), {
      uid,
      type,
      targetId: safeTargetId,
      targetLabel: safeTargetLabel,
      device,
      source,
      referrerHost,
      createdAt: serverTimestamp()
    });
  } catch {
    // non-blocking
  }
}

/* =====================================================================
 * 管理員後台統計查詢與即時訂閱（需管理員登入）
 * ===================================================================== */

export function getDemoAnalyticsMode() {
  return localStorage.getItem(DEMO_ANALYTICS_KEY) === "empty" ? "empty" : "sample";
}

export function setDemoAnalyticsMode(mode = "sample") {
  localStorage.setItem(DEMO_ANALYTICS_KEY, mode === "empty" ? "empty" : "sample");
}

function buildDemoLivePresence() {
  const now = Date.now();
  if (getDemoAnalyticsMode() === "empty") {
    return {
      isDemo: true,
      onlineCount: 0,
      byDevice: { mobile: 0, tablet: 0, desktop: 0 },
      bySource: {},
      activeVisitors: [],
      updatedAt: now
    };
  }
  const activeVisitors = [
    { id: "demo-1", device: "mobile", source: "line", section: "digital-card-page", lastSeenMs: now - 12000 },
    { id: "demo-2", device: "desktop", source: "google", section: "projects", lastSeenMs: now - 25000 },
    { id: "demo-3", device: "mobile", source: "instagram", section: "hero-section", lastSeenMs: now - 40000 }
  ];
  return {
    isDemo: true,
    onlineCount: activeVisitors.length,
    byDevice: { mobile: 2, tablet: 0, desktop: 1 },
    bySource: { line: 1, google: 1, instagram: 1 },
    activeVisitors,
    updatedAt: now
  };
}

function buildDemoAnalyticsSummary(days = 14) {
  const now = new Date();
  const demoEmpty = getDemoAnalyticsMode() === "empty";
  const dailySeries = [];
  const sampleUniquesPattern = [11, 14, 10, 18, 22, 16, 13, 19, 25, 21, 17, 29, 24, 31];
  const sampleViewsPattern = [16, 21, 15, 27, 34, 24, 19, 28, 38, 32, 26, 44, 36, 47];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = getTaiwanDateKey(d);
    const idx = days - 1 - i;
    dailySeries.push({
      dateKey: key,
      label: key.slice(5).replace("-", "/"),
      views: demoEmpty ? 0 : sampleViewsPattern[idx % sampleViewsPattern.length],
      uniques: demoEmpty ? 0 : sampleUniquesPattern[idx % sampleUniquesPattern.length]
    });
  }

  if (demoEmpty) {
    const zeroBucket = {
      total: 0,
      mobile: { count: 0, pct: 0 },
      desktop: { count: 0, pct: 0 },
      tablet: { count: 0, pct: 0 }
    };
    return {
      configured: true,
      isDemo: true,
      demoEmpty: true,
      days,
      totalPageviews: 0,
      todayPageviews: 0,
      yesterdayPageviews: 0,
      lastNDaysPageviews: 0,
      totalUniques: 0,
      todayUniques: 0,
      yesterdayUniques: 0,
      lastNDaysUniques: 0,
      qrOpenCount: 0,
      qrOpenUniques: 0,
      socialClickCount: 0,
      contactClickCount: 0,
      pageBreakdown: {
        home: { views: 0, uniques: 0 },
        card: { views: 0, uniques: 0 }
      },
      cardStats: {
        vcfCount: 0,
        vcfUniques: 0,
        flipCount: 0,
        spotlightCount: 0,
        shareCount: 0
      },
      dailySeries,
      sourceBreakdown: [],
      deviceBreakdown: { byUnique: zeroBucket, byViews: zeroBucket },
      topProjects: [],
      recentEvents: [],
      sampledCount: 0
    };
  }

  const lastNDaysUniques = dailySeries.reduce((s, d) => s + d.uniques, 0);
  const lastNDaysPageviews = dailySeries.reduce((s, d) => s + d.views, 0);
  const todayRow = dailySeries[dailySeries.length - 1];
  const yesterdayRow = dailySeries[dailySeries.length - 2] || { uniques: 24, views: 36 };
  const nowMs = Date.now();

  return {
    configured: true,
    isDemo: true,
    demoEmpty: false,
    days,
    totalPageviews: lastNDaysPageviews + 128,
    todayPageviews: todayRow.views,
    yesterdayPageviews: yesterdayRow.views,
    lastNDaysPageviews,
    totalUniques: Math.round(lastNDaysUniques * 0.85) + 74,
    todayUniques: todayRow.uniques,
    yesterdayUniques: yesterdayRow.uniques,
    lastNDaysUniques,
    qrOpenCount: 86,
    qrOpenUniques: 59,
    socialClickCount: 43,
    contactClickCount: 37,
    pageBreakdown: {
      home: { views: lastNDaysPageviews + 28, uniques: Math.round(lastNDaysUniques * 0.68) },
      card: { views: 100, uniques: 67 }
    },
    cardStats: {
      vcfCount: 34,
      vcfUniques: 29,
      flipCount: 52,
      spotlightCount: 19,
      shareCount: 15
    },
    dailySeries,
    sourceBreakdown: [
      { key: "line", label: "LINE 分享", uniques: 112, views: 164, uniquePct: 42, viewsPct: 40 },
      { key: "google", label: "Google 搜尋", uniques: 74, views: 112, uniquePct: 28, viewsPct: 28 },
      { key: "instagram", label: "Instagram", uniques: 46, views: 72, uniquePct: 17, viewsPct: 18 },
      { key: "direct", label: "直接造訪", uniques: 34, views: 58, uniquePct: 13, viewsPct: 14 }
    ],
    deviceBreakdown: {
      byUnique: {
        total: 266,
        mobile: { count: 181, pct: 68 },
        desktop: { count: 77, pct: 29 },
        tablet: { count: 8, pct: 3 }
      },
      byViews: {
        total: 406,
        mobile: { count: 272, pct: 67 },
        desktop: { count: 122, pct: 30 },
        tablet: { count: 12, pct: 3 }
      }
    },
    topProjects: [
      { id: "demo-case-1", label: "沐光心理諮商所｜品牌重塑與預約官網", uniques: 42, clicks: 58 },
      { id: "demo-case-4", label: "拾光室內設計｜行動 3D 數位名片與作品集", uniques: 31, clicks: 41 },
      { id: "demo-case-2", label: "星曜創客學院｜課程入口與視覺化 CMS", uniques: 24, clicks: 30 },
      { id: "demo-case-3", label: "職人咖啡烘焙坊｜會員回購與推播自動化", uniques: 18, clicks: 23 }
    ],
    recentEvents: [
      { type: "contact_click", targetId: "card_vcf", targetLabel: "名片頁下載聯絡人 (.vcf)", device: "mobile", source: "line", createdMs: nowMs - 2 * 60 * 1000 },
      { type: "pageview", targetId: "card", targetLabel: "獨立數位名片 (/card)", device: "mobile", source: "line", createdMs: nowMs - 4 * 60 * 1000 },
      { type: "project_click", targetId: "demo-case-1", targetLabel: "沐光心理諮商所｜品牌重塑與預約官網", device: "desktop", source: "google", createdMs: nowMs - 9 * 60 * 1000 },
      { type: "qr_open", targetId: "modal_flip_qr", targetLabel: "翻面查看 QR Code", device: "mobile", source: "instagram", createdMs: nowMs - 15 * 60 * 1000 },
      { type: "social_click", targetId: "Instagram", targetLabel: "Instagram", device: "mobile", source: "direct", createdMs: nowMs - 24 * 60 * 1000 }
    ],
    sampledCount: 534
  };
}

export async function subscribeLivePresence(onUpdate, onError) {
  const ctx = await getFirebaseContext();
  if (!ctx) {
    onUpdate(buildDemoLivePresence());
    return () => {};
  }
  const user = ctx.auth.currentUser;
  if (!user || !isAdminEmail(user.email)) return () => {};

  const { collection, onSnapshot } = ctx.firestoreMod;
  let latestDocs = [];

  const emit = () => {
    const now = Date.now();
    const active = [];
    const byDevice = { mobile: 0, tablet: 0, desktop: 0 };
    const bySource = {};

    for (const item of latestDocs) {
      const tsMs = item.lastSeenMs || 0;
      if (now - tsMs <= ONLINE_WINDOW_MS) {
        active.push(item);
        const dev = DEVICE_LABELS[item.device] ? item.device : "desktop";
        byDevice[dev] = (byDevice[dev] || 0) + 1;
        const src = SOURCE_LABELS[item.source] ? item.source : "other";
        bySource[src] = (bySource[src] || 0) + 1;
      }
    }

    onUpdate({
      onlineCount: active.length,
      byDevice,
      bySource,
      activeVisitors: active,
      updatedAt: now
    });
  };

  const unsubSnapshot = onSnapshot(
    collection(ctx.db, PRESENCE_COLLECTION),
    (snap) => {
      latestDocs = snap.docs.map((d) => {
        const data = d.data() || {};
        const lastSeenMs = data.lastSeen?.toMillis ? data.lastSeen.toMillis() : 0;
        return {
          id: d.id,
          device: data.device || "desktop",
          source: data.source || "direct",
          referrerHost: data.referrerHost || "",
          section: data.section || "hero-section",
          lastSeenMs
        };
      });
      emit();
    },
    (err) => {
      if (typeof onError === "function") onError(err);
    }
  );

  // 定時重新過濾超時訪客（就算沒有新寫入也能即時降回 0）
  const sweepTimer = setInterval(emit, 15000);

  return () => {
    clearInterval(sweepTimer);
    unsubSnapshot();
  };
}

export async function fetchAnalyticsSummary(days = 14) {
  const ctx = await getFirebaseContext();
  if (!ctx) {
    return buildDemoAnalyticsSummary(days);
  }
  const user = ctx.auth.currentUser;
  if (!user || !isAdminEmail(user.email)) {
    throw new Error("需要管理員權限才能讀取網站分析資料。");
  }

  const { collection, query, orderBy, limit, getDocs } = ctx.firestoreMod;
  const q = query(
    collection(ctx.db, EVENTS_COLLECTION),
    orderBy("createdAt", "desc"),
    limit(2500)
  );
  const snap = await getDocs(q);

  const now = new Date();
  const todayKey = getTaiwanDateKey(now);
  const yesterdayKey = getTaiwanDateKey(new Date(now.getTime() - 24 * 60 * 60 * 1000));

  // 建立最近 N 天骨架
  const dailyMap = new Map();
  const dayKeys = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = getTaiwanDateKey(d);
    dayKeys.push(key);
    dailyMap.set(key, {
      dateKey: key,
      label: key.slice(5).replace("-", "/"),
      views: 0,
      uidSet: new Set()
    });
  }

  let totalPageviews = 0;
  let todayPageviews = 0;
  let yesterdayPageviews = 0;
  let lastNDaysPageviews = 0;
  let qrOpenCount = 0;
  let socialClickCount = 0;
  let contactClickCount = 0;

  const allUids = new Set();
  const todayUids = new Set();
  const yesterdayUids = new Set();
  const lastNDaysUids = new Set();
  const qrUids = new Set();

  let homePageviews = 0;
  let cardPageviews = 0;
  const homeUids = new Set();
  const cardUids = new Set();
  let cardVcfCount = 0;
  const cardVcfUids = new Set();
  let cardFlipCount = 0;
  let cardSpotlightCount = 0;
  let cardShareCount = 0;

  const sourceStats = {};
  const deviceViewCounts = { mobile: 0, tablet: 0, desktop: 0 };
  const deviceUidSets = { mobile: new Set(), tablet: new Set(), desktop: new Set() };
  const projectClicks = new Map();
  const recentEvents = [];

  snap.docs.forEach((docSnap) => {
    const ev = docSnap.data() || {};
    const type = ev.type || "pageview";
    const targetId = ev.targetId || "";
    const uid = ev.uid || "";
    const device = DEVICE_LABELS[ev.device] ? ev.device : "desktop";
    const source = SOURCE_LABELS[ev.source] ? ev.source : "other";
    const createdMs = ev.createdAt?.toMillis ? ev.createdAt.toMillis() : 0;
    const dateKey = createdMs > 0 ? getTaiwanDateKey(new Date(createdMs)) : "";

    if (recentEvents.length < 12) {
      recentEvents.push({
        type,
        targetId,
        targetLabel: ev.targetLabel || "",
        device,
        source,
        createdMs
      });
    }

    if (type === "pageview") {
      totalPageviews += 1;
      if (uid) allUids.add(uid);

      if (targetId === "card") {
        cardPageviews += 1;
        if (uid) cardUids.add(uid);
      } else {
        homePageviews += 1;
        if (uid) homeUids.add(uid);
      }

      if (!sourceStats[source]) {
        sourceStats[source] = { views: 0, uidSet: new Set() };
      }
      sourceStats[source].views += 1;
      if (uid) sourceStats[source].uidSet.add(uid);

      deviceViewCounts[device] = (deviceViewCounts[device] || 0) + 1;
      if (uid) deviceUidSets[device].add(uid);

      if (dateKey === todayKey) {
        todayPageviews += 1;
        if (uid) todayUids.add(uid);
      } else if (dateKey === yesterdayKey) {
        yesterdayPageviews += 1;
        if (uid) yesterdayUids.add(uid);
      }

      const bucket = dailyMap.get(dateKey);
      if (bucket) {
        bucket.views += 1;
        if (uid) {
          bucket.uidSet.add(uid);
          lastNDaysUids.add(uid);
        }
        lastNDaysPageviews += 1;
      }
    } else if (type === "project_click") {
      const key = targetId || ev.targetLabel || "unknown";
      const prev = projectClicks.get(key) || {
        id: key,
        label: ev.targetLabel || key,
        clicks: 0,
        uidSet: new Set()
      };
      prev.clicks += 1;
      if (uid) prev.uidSet.add(uid);
      if (ev.targetLabel) prev.label = ev.targetLabel;
      projectClicks.set(key, prev);
    } else if (type === "qr_open") {
      qrOpenCount += 1;
      if (uid) qrUids.add(uid);
      if (targetId === "card_flip_qr" || targetId === "modal_flip_qr") {
        cardFlipCount += 1;
      } else if (targetId === "card_spotlight" || targetId === "modal_spotlight") {
        cardSpotlightCount += 1;
      } else if (targetId === "card_share" || targetId === "modal_share") {
        cardShareCount += 1;
      }
    } else if (type === "social_click") {
      socialClickCount += 1;
    } else if (type === "contact_click") {
      contactClickCount += 1;
      if (targetId === "card_vcf" || targetId === "modal_vcf") {
        cardVcfCount += 1;
        if (uid) cardVcfUids.add(uid);
      }
    }
  });

  const dailySeries = dayKeys.map((k) => {
    const b = dailyMap.get(k);
    return {
      dateKey: b.dateKey,
      label: b.label,
      views: b.views,
      uniques: b.uidSet.size,
      isToday: k === todayKey
    };
  });

  const sourceViewTotal = Object.values(sourceStats).reduce((acc, s) => acc + s.views, 0) || 1;
  const sourceUniqueTotal = Object.values(sourceStats).reduce((acc, s) => acc + s.uidSet.size, 0) || 1;
  const sourceBreakdown = Object.entries(sourceStats)
    .map(([key, stat]) => ({
      key,
      label: SOURCE_LABELS[key] || key,
      views: stat.views,
      viewPct: Math.round((stat.views / sourceViewTotal) * 100),
      uniques: stat.uidSet.size,
      uniquePct: Math.round((stat.uidSet.size / sourceUniqueTotal) * 100)
    }))
    .sort((a, b) => b.uniques - a.uniques || b.views - a.views);

  const uniqueMobile = deviceUidSets.mobile.size;
  const uniqueDesktop = deviceUidSets.desktop.size;
  const uniqueTablet = deviceUidSets.tablet.size;
  const deviceUniqueTotal = uniqueMobile + uniqueDesktop + uniqueTablet;
  const deviceUniqueDenom = deviceUniqueTotal || 1;

  const deviceViewTotal = deviceViewCounts.mobile + deviceViewCounts.desktop + deviceViewCounts.tablet;
  const deviceViewDenom = deviceViewTotal || 1;

  const deviceBreakdown = {
    byUnique: {
      total: deviceUniqueTotal,
      mobile: { count: uniqueMobile, pct: Math.round((uniqueMobile / deviceUniqueDenom) * 100) },
      desktop: { count: uniqueDesktop, pct: Math.round((uniqueDesktop / deviceUniqueDenom) * 100) },
      tablet: { count: uniqueTablet, pct: Math.round((uniqueTablet / deviceUniqueDenom) * 100) }
    },
    byViews: {
      total: deviceViewTotal,
      mobile: { count: deviceViewCounts.mobile, pct: Math.round((deviceViewCounts.mobile / deviceViewDenom) * 100) },
      desktop: { count: deviceViewCounts.desktop, pct: Math.round((deviceViewCounts.desktop / deviceViewDenom) * 100) },
      tablet: { count: deviceViewCounts.tablet, pct: Math.round((deviceViewCounts.tablet / deviceViewDenom) * 100) }
    }
  };

  const topProjects = Array.from(projectClicks.values())
    .map((p) => ({
      id: p.id,
      label: p.label,
      clicks: p.clicks,
      uniques: p.uidSet.size
    }))
    .sort((a, b) => b.clicks - a.clicks || b.uniques - a.uniques)
    .slice(0, 8);

  return {
    configured: true,
    empty: totalPageviews === 0 && topProjects.length === 0 && qrOpenCount === 0,
    totalPageviews,
    totalUniques: allUids.size,
    todayPageviews,
    todayUniques: todayUids.size,
    yesterdayPageviews,
    yesterdayUniques: yesterdayUids.size,
    lastNDaysPageviews,
    lastNDaysUniques: lastNDaysUids.size,
    days,
    dailySeries,
    sourceBreakdown,
    deviceBreakdown,
    topProjects,
    qrOpenCount,
    qrOpenUniques: qrUids.size,
    socialClickCount,
    contactClickCount,
    pageBreakdown: {
      home: { views: homePageviews, uniques: homeUids.size },
      card: { views: cardPageviews, uniques: cardUids.size }
    },
    cardStats: {
      vcfCount: cardVcfCount,
      vcfUniques: cardVcfUids.size,
      flipCount: cardFlipCount,
      spotlightCount: cardSpotlightCount,
      shareCount: cardShareCount
    },
    recentEvents,
    fetchedAt: Date.now()
  };
}
