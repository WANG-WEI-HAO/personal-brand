/**
 * 個人品牌網站資料範本
 * - DEFAULT_SITE_CONTENT：乾淨的空白引導範本（方便客戶直接從零填入自己的品牌資料）
 * - SAMPLE_DEMO_CONTENT：完整的模擬示範資料（一鍵體驗完整個人品牌官網與 3D 數位名片效果）
 */
export const DEFAULT_SITE_CONTENT = {
  sectionOrder: [
    "hero-section",
    "about",
    "expertise",
    "projects",
    "trust-section",
    "credentials",
    "philosophy-section",
    "cooperation-section",
    "contact"
  ],
  hiddenSections: {},
  hiddenSubBlocks: {
    "contact.form": true
  },
  customBlocks: [],
  qrCard: {
    url: "",
    phone: "",
    lineId: "",
    fgColor: "#1f6b63",
    fgColor2: "#c75b39",
    useGradient: true,
    gradientType: "linear",
    bgColor: "#ffffff",
    bodyStyle: "rounded",
    eyeFrameStyle: "rounded",
    eyeBallStyle: "circle",
    logoMode: "brand",
    customLogoUrl: "",
    cardStyle: "brand",
    badgeText: "",
    cardLead: "",
    backHint: "掃描 QR Code 收藏我的數位名片",
    showHeroButton: true,
    showProjectsOnCard: true,
    showSocialsOnCard: true,
    showSpotlightBtn: true,
    defaultFlipBack: false
  },
  theme: {
    preset: "warm-edu",
    primaryColor: "#1f6b63",
    accentColor: "#c75b39",
    pageBgColor: "#faf8f4",
    tintBgColor: "#eef5f3",
    radiusStyle: "rounded",
    bannerHeight: 420,
    bannerScrim: "medium",
    loader: {
      enabled: false,
      style: "orbit",
      bgMode: "brand-dark",
      title: "您的品牌名稱",
      subtitle: "Personal Brand · 專屬個人品牌官網",
      duration: "fast",
      showLogo: true
    }
  },
  mediaLibrary: {
    driveFolderUrl: "",
    items: [
      {
        id: "default-avatar",
        label: "個人形象大頭貼（預設示意圖）",
        role: "avatar",
        url: "assets/avatar.jpg",
        fallbackUrl: "assets/avatar.jpg"
      },
      {
        id: "default-cover",
        label: "首頁封面橫幅（預設漸層圖）",
        role: "cover",
        url: "assets/cover-banner.jpg",
        fallbackUrl: "assets/cover-banner.jpg"
      },
      {
        id: "default-story",
        label: "關於我插畫（預設示意圖）",
        role: "story",
        url: "assets/story-banner.jpg",
        fallbackUrl: "assets/story-banner.jpg"
      },
      {
        id: "default-philosophy",
        label: "品牌理念橫幅（預設示意圖）",
        role: "banner",
        url: "assets/philosophy.jpg",
        fallbackUrl: "assets/philosophy.jpg"
      },
      {
        id: "default-logo",
        label: "品牌縮圖 Logo（預設圖示）",
        role: "logo",
        url: "assets/icon-512.png",
        fallbackUrl: "assets/icon-512.png"
      }
    ]
  },
  hero: {
    name: "您的品牌",
    kicker: "Personal Brand · Your Role · Your Specialty",
    title: "您的姓名｜請填入一句話專業定位",
    lead: "在這裡寫下最能代表您的核心價值主張或個人標語。",
    description:
      "點擊右上角「進入 CMS 試玩」即可直接編輯這段自我介紹、更換配色與圖片，或一鍵載入「模擬示範資料」預覽完整個人品牌成品效果。",
    primaryCtaText: "瀏覽代表作品",
    secondaryCtaText: "合作與諮詢",
    services: [
      "✨ 核心服務項目一",
      "🎯 核心服務項目二",
      "💡 核心服務項目三"
    ],
    avatarUrl: "assets/avatar.jpg",
    coverUrl: "assets/cover-banner.jpg",
    portraitName: "您的姓名 Your Name",
    portraitRole: "專業職稱 / 品牌定位",
    socialLinks: [
      {
        platform: "email",
        label: "Email 聯絡",
        url: "mailto:hello@example.com",
        style: "brand"
      },
      {
        platform: "website",
        label: "個人連結",
        url: "https://example.com",
        style: "brand"
      }
    ]
  },
  about: {
    label: "About Me",
    title: "關於我｜您的品牌故事標題",
    subtitle: "簡短說明您的專業起點、累積的實戰經歷，以及您最在意的工作原則。",
    bannerUrl: "assets/story-banner.jpg",
    items: [
      {
        title: "經歷亮點一（例如：起步與專業養成）",
        description: "在 CMS 後台點擊此區塊，即可直接修改標題與敘述，記錄您最值得分享的成長轉折。"
      },
      {
        title: "經歷亮點二（例如：跨領域實戰累積）",
        description: "可自由新增、刪除或調整故事卡片順序，呈現您與眾不同的服務視角。"
      }
    ]
  },
  expertise: {
    label: "Core Expertise",
    title: "專業領域與服務項目",
    subtitle: "列出您最拿手的 2～4 項核心服務，讓潛在客戶一眼看懂能找您合作什麼。",
    items: [
      {
        code: "01 / SERVICE ONE",
        title: "專業服務項目一",
        description: "描述這項服務能幫客戶解決什麼問題、交付成果包含哪些內容。"
      },
      {
        code: "02 / SERVICE TWO",
        title: "專業服務項目二",
        description: "說明您的執行方法、工具或特色優勢，建立訪客對您的專業信任。"
      },
      {
        code: "03 / SERVICE THREE",
        title: "專業服務項目三",
        description: "適合補充顧問諮詢、課程講座、長期維護或客製化專案服務。"
      }
    ]
  },
  projects: [
    {
      id: "sample-project-1",
      title: "代表作品一（請填入專案名稱）",
      category: "edu",
      tag: "類別標籤",
      host: "example.com",
      url: "https://example.com",
      linkText: "查看詳情 ↗",
      description: "簡述專案背景、您負責的角色與實際成效，可附上作品網址或展示連結。"
    },
    {
      id: "sample-project-2",
      title: "代表作品二（請填入專案名稱）",
      category: "automation",
      tag: "精選案例",
      host: "example.com",
      url: "https://example.com",
      linkText: "查看詳情 ↗",
      description: "可在 CMS 後台自由新增更多作品卡片，並透過分類標籤讓訪客快速篩選。"
    }
  ],
  videos: [],
  socialProof: {
    label: "Trust & Collaborations",
    title: "合作足跡與客戶回饋",
    subtitle: "放上合作單位名稱與真實好評，讓新訪客更有信心與您聯繫。",
    partners: ["合作夥伴 A", "合作夥伴 B", "合作夥伴 C"],
    testimonials: [
      {
        quote: "「在這裡填入客戶或合作夥伴的真實回饋，具體描述與您合作後的收穫與感受。」",
        author: "客戶稱謂（例如：品牌創辦人）",
        context: "合作專案類型"
      }
    ]
  },
  credentials: {
    certifications: [
      {
        name: "專業證照或獲獎紀錄一",
        detail: "（年份或核發機構）"
      }
    ],
    experiences: [
      {
        title: "現職或主要頭銜",
        subtitle: "簡短說明目前服務的單位、團隊角色或獨立接案身分"
      },
      {
        title: "學歷或重要資歷",
        subtitle: "填入代表性學經歷、曾任職務或公開演講經驗"
      }
    ]
  },
  philosophy: {
    title: "品牌理念與信念",
    body: "寫下一段打動人心的核心理念——您為什麼做這份工作？希望透過專業為客戶帶來什麼樣的改變？",
    ctaText: "預約合作諮詢",
    imageUrl: "assets/philosophy.jpg"
  },
  cooperation: {
    label: "Process & FAQ",
    title: "合作流程與常見問題",
    subtitle: "提前說明合作步驟與常見疑問，減少來回溝通成本。",
    steps: [
      {
        step: "01",
        title: "初步洽談",
        description: "了解需求目標、時程與預算範圍。"
      },
      {
        step: "02",
        title: "提案報價",
        description: "確認專案規格、執行步驟與明確報價。"
      },
      {
        step: "03",
        title: "執行製作",
        description: "分階段回報進度並提供線上預覽調整。"
      },
      {
        step: "04",
        title: "驗收交付",
        description: "正式上線交付，並提供後續操作說明。"
      }
    ],
    faqs: [
      {
        q: "合作前需要先準備哪些資料？",
        a: "只要準備好您的基本介紹、想達成的目標與參考風格即可，其餘架構都可以一起討論規劃。"
      },
      {
        q: "專案交付後可以自行更新網站內容嗎？",
        a: "可以！透過這套視覺化 CMS 後台，隨時都能自己改文字、換圖片、調配色與更新作品。"
      }
    ]
  },
  contact: {
    title: "聯絡與合作方式",
    subtitle: "歡迎透過 Email 或社群連結與我聯繫，期待與您一起把好想法實現。",
    email: "hello@example.com",
    githubUrl: "",
    formEndpoint: "",
    topics: [
      "專案合作與客製開發諮詢",
      "品牌顧問、課程講座或工作坊邀約",
      "其他跨領域合作提案"
    ]
  },
  updatedAt: null
};

/**
 * 完整模擬示範資料（點選「套用示範範例」即可一鍵預覽成品級個人品牌官網）
 */
export const SAMPLE_DEMO_CONTENT = {
  sectionOrder: [
    "hero-section",
    "about",
    "expertise",
    "projects",
    "trust-section",
    "credentials",
    "philosophy-section",
    "cooperation-section",
    "contact"
  ],
  hiddenSections: {},
  hiddenSubBlocks: {
    "contact.form": true
  },
  customBlocks: [],
  qrCard: {
    url: "",
    phone: "0912-345-678",
    lineId: "@alexlin.studio",
    fgColor: "#1f6b63",
    fgColor2: "#c75b39",
    useGradient: true,
    gradientType: "linear",
    bgColor: "#ffffff",
    bodyStyle: "rounded",
    eyeFrameStyle: "rounded",
    eyeBallStyle: "circle",
    logoMode: "brand",
    customLogoUrl: "",
    cardStyle: "brand",
    badgeText: "品牌策略 × 數位體驗",
    cardLead: "把好產品說成好故事，讓每個品牌都有記憶點。",
    backHint: "掃描 QR Code 收藏林星辰數位名片",
    showHeroButton: true,
    showProjectsOnCard: true,
    showSocialsOnCard: true,
    showSpotlightBtn: true,
    defaultFlipBack: false
  },
  theme: {
    preset: "warm-edu",
    primaryColor: "#1f6b63",
    accentColor: "#c75b39",
    pageBgColor: "#faf8f4",
    tintBgColor: "#eef5f3",
    radiusStyle: "rounded",
    bannerHeight: 440,
    bannerScrim: "medium",
    loader: {
      enabled: true,
      style: "orbit",
      bgMode: "brand-dark",
      title: "林星辰 Alex Lin",
      subtitle: "品牌策略 · 數位體驗 · 顧問陪跑",
      duration: "fast",
      showLogo: true
    }
  },
  mediaLibrary: {
    driveFolderUrl: "",
    items: [
      {
        id: "demo-avatar",
        label: "個人形象照（示範圖）",
        role: "avatar",
        url: "assets/avatar.jpg",
        fallbackUrl: "assets/avatar.jpg"
      },
      {
        id: "demo-cover",
        label: "首頁品牌封面（示範圖）",
        role: "cover",
        url: "assets/cover-banner.jpg",
        fallbackUrl: "assets/cover-banner.jpg"
      },
      {
        id: "demo-story",
        label: "關於我品牌插畫（示範圖）",
        role: "story",
        url: "assets/story-banner.jpg",
        fallbackUrl: "assets/story-banner.jpg"
      },
      {
        id: "demo-philosophy",
        label: "品牌理念橫幅（示範圖）",
        role: "banner",
        url: "assets/philosophy.jpg",
        fallbackUrl: "assets/philosophy.jpg"
      },
      {
        id: "demo-logo",
        label: "品牌 Logo 圖示（示範圖）",
        role: "logo",
        url: "assets/icon-512.png",
        fallbackUrl: "assets/icon-512.png"
      }
    ]
  },
  hero: {
    name: "林星辰",
    kicker: "Alex Lin · Brand Strategy · Digital Product · Creative Workshop",
    title: "林星辰｜品牌策略師 × 數位體驗顧問",
    lead: "把好產品說成好故事，用設計與系統幫品牌放大影響力。",
    description:
      "擁有 8 年品牌定位、形象官網規劃與數位工作流導入經驗，已協助超過 40 位創業者、講師與中小企業打造兼具美感與轉換率的個人品牌官網與自動化接待流程。",
    primaryCtaText: "瀏覽精選案例",
    secondaryCtaText: "預約品牌諮詢",
    services: [
      "🎨 個人品牌官網建置",
      "🧭 品牌定位與視覺策略",
      "⚡ 預約與客服自動化",
      "🎤 企業內訓與工作坊"
    ],
    avatarUrl: "assets/avatar.jpg",
    coverUrl: "assets/cover-banner.jpg",
    portraitName: "林星辰 Alex Lin",
    portraitRole: "品牌策略 × 數位體驗",
    socialLinks: [
      {
        platform: "instagram",
        label: "Instagram",
        url: "https://instagram.com",
        style: "brand"
      },
      {
        platform: "linkedin",
        label: "LinkedIn",
        url: "https://linkedin.com",
        style: "brand"
      },
      {
        platform: "youtube",
        label: "YouTube",
        url: "https://youtube.com",
        style: "brand"
      },
      {
        platform: "email",
        label: "Email 聯絡",
        url: "mailto:alex.lin@example.com",
        style: "brand"
      }
    ]
  },
  about: {
    label: "About Me",
    title: "讓專業被看見，讓價值自然發光",
    subtitle:
      "很多優秀的職人與團隊有極佳的實力，卻常因為缺乏清楚的線上門面而錯失機會。我擅長把複雜的專業整理成好懂、好看、好聯絡的數位體驗。",
    bannerUrl: "assets/story-banner.jpg",
    items: [
      {
        title: "從品牌視覺出發，理解受眾的第一眼感受",
        description:
          "早年於設計事務所擔任資深視覺設計師，操刀超過 30 件品牌識別與活動主視覺，養成從受眾視角梳理資訊層級的敏銳度。"
      },
      {
        title: "跨足數位產品與無痛維運 CMS 架構",
        description:
          "發現多數業主上線後最困擾的是「改一個字都要找工程師」，因而專注打造直覺好用的視覺化 CMS 與 3D 數位名片系統，讓業主 3 分鐘就能自己更新內容。"
      },
      {
        title: "陪伴創業者建立長期的數位資產",
        description:
          "不只交出一個網站，而是協助梳理合作流程、FAQ、客戶見證與數據分析，讓官網成為 24 小時不打烊的業務與名片。"
      }
    ]
  },
  expertise: {
    label: "Core Expertise",
    title: "三大核心顧問與建置服務",
    subtitle: "結合品牌思維、介面設計與自動化工具，為個人創業者與成長型團隊提供一站式數位門面升級。",
    items: [
      {
        code: "01 / BRAND WEBSITE",
        title: "個人品牌官網與視覺化 CMS",
        description:
          "從架構訪談、文案梳理到手機版響應式設計與專屬後台一次到位，內建 3D 互動數位名片與即時流量分析。"
      },
      {
        code: "02 / DIGITAL WORKFLOW",
        title: "預約報名與行政流程自動化",
        description:
          "串接線上諮詢表單、自動回信、行事曆同步與社群排程，幫一人公司與小團隊省下每週 6 小時重複行政時間。"
      },
      {
        code: "03 / ADVISORY & WORKSHOP",
        title: "品牌定位陪跑與實戰工作坊",
        description:
          "提供 1 對 1 品牌健檢、簡報敘事重構與企業實作培訓，協助團隊快速建立一致且具說服力的對外溝通語言。"
      }
    ]
  },
  projects: [
    {
      id: "demo-case-1",
      title: "沐光心理諮商所｜品牌重塑與預約官網",
      category: "community",
      tag: "品牌官網",
      host: "muguang-demo.example.com",
      url: "https://example.com",
      linkText: "瀏覽案例 ↗",
      description:
        "以溫暖低壓的色彩與清楚的諮商師篩選動線，讓初訪者 2 分鐘找到合適對象，上線三個月線上預約率提升 62%。"
    },
    {
      id: "demo-case-2",
      title: "星曜創客學院｜課程入口與視覺化 CMS",
      category: "edu",
      tag: "教育品牌",
      host: "academy-demo.example.com",
      url: "https://example.com",
      linkText: "瀏覽案例 ↗",
      description:
        "整合梯次課程介紹、師資陣容與家長常見問題，讓行政人員免寫程式即可即時更新開課資訊與營隊花絮。"
    },
    {
      id: "demo-case-3",
      title: "職人咖啡烘焙坊｜會員回購與推播自動化",
      category: "automation",
      tag: "流程自動化",
      host: "roastery-demo.example.com",
      url: "https://example.com",
      linkText: "瀏覽案例 ↗",
      description:
        "串接試算表訂單與每週豆單推播流程，將原本每週耗時 4 小時的手動整單與通知縮短至 10 分鐘完成。"
    },
    {
      id: "demo-case-4",
      title: "拾光室內設計｜行動 3D 數位名片與作品集",
      category: "community automation",
      tag: "數位名片",
      host: "studio-demo.example.com",
      url: "https://example.com",
      linkText: "瀏覽案例 ↗",
      description:
        "搭配 NFC 感應名片與獨立行動名片頁，展場與丈量現場輕碰手機即可收藏聯絡人並即時展示最新完工案例。"
    }
  ],
  videos: [],
  socialProof: {
    label: "Trust & Collaborations",
    title: "合作足跡與客戶真實回饋",
    subtitle: "橫跨專業顧問、設計工作室、教育機構與在地品牌的實戰口碑。",
    partners: ["沐光心理諮商所", "星曜創客學院", "拾光室內設計", "職人咖啡烘焙坊"],
    testimonials: [
      {
        quote: "「原本對官網架構毫無頭緒，星辰一步步幫我們把服務與流程講清楚，最棒的是後台真的超好上手，換圖改字完全不求人！」",
        author: "陳院長",
        context: "品牌官網與預約動線建置"
      },
      {
        quote: "「3D 互動數位名片在商務交流場合非常吸睛，對方掃一下就能存聯絡人、看作品，後續加 LINE 詢問的比例明顯變高。」",
        author: "周總監",
        context: "個人品牌形象與數位名片導入"
      },
      {
        quote: "「工作坊內容非常務實，當天結束團隊就做出自己的品牌頁雛形，大家對建立線上資產都變得超有動力。」",
        author: "林執行長",
        context: "企業品牌數位轉型工作坊"
      }
    ]
  },
  credentials: {
    certifications: [
      {
        name: "Google UX Design 專業認證",
        detail: "（數位體驗與介面設計）"
      },
      {
        name: "台灣年度數位品牌設計獎",
        detail: "（中小企業形象組優選）"
      },
      {
        name: "企業數位轉型與自動化特約講師",
        detail: "（累計授課超過 80 場）"
      }
    ],
    experiences: [
      {
        title: "星辰品牌體驗工作室｜創辦人暨首席顧問",
        subtitle: "專注個人品牌官網、視覺化 CMS 建置與數位流程導入"
      },
      {
        title: "知名數位代理商｜資深互動設計主管",
        subtitle: "曾主導 20+ 品牌旗艦官網改版與轉換率優化專案"
      },
      {
        title: "多所大專院校與青創基地｜業師與評審",
        subtitle: "輔導新創團隊進行品牌定位、募資簡報與數位門面規劃"
      }
    ]
  },
  philosophy: {
    title: "我相信：好的網站不是炫技，而是讓對的人更快信任你",
    body: "每一次品牌升級，都是重新認識自己價值的過程。我希望透過溫暖清晰的視覺敘事，搭配人人都能輕鬆維護的後台工具，陪你打造一個真正為你工作的個人品牌基地。",
    ctaText: "預約 30 分鐘免費品牌健檢",
    imageUrl: "assets/philosophy.jpg"
  },
  cooperation: {
    label: "Process & FAQ",
    title: "合作流程與常見問題",
    subtitle: "清楚透明的四階段節奏，從想法到正式上線每一步都安心掌握。",
    steps: [
      {
        step: "01",
        title: "深度定位訪談",
        description: "釐清目標受眾、核心服務優勢與期望達成的轉換目標。"
      },
      {
        step: "02",
        title: "架構提案與風格定調",
        description: "規劃頁面資訊動線、配色系統與專案時程報價，確認後開工。"
      },
      {
        step: "03",
        title: "視覺開發與互動微調",
        description: "提供線上測試網址，逐一打磨桌機與手機體驗與 3D 數位名片細節。"
      },
      {
        step: "04",
        title: "交付上線與 CMS 教學",
        description: "完成專屬網址部署並提供後台操作教學，讓你後續自由維護更新。"
      }
    ],
    faqs: [
      {
        q: "從零開始打造個人品牌官網需要多久？",
        a: "標準個人品牌官網＋視覺化 CMS＋3D 數位名片約 1～2 週可完成上線；若需整合預約自動化或客製功能則約 2～4 週。"
      },
      {
        q: "我完全不會寫程式，交付後也能自己改版嗎？",
        a: "完全沒問題！只要登入專屬 CMS 後台，改文字、換照片、調整區塊順序、切換卡面風格都能用滑鼠即時預覽並一鍵發佈。"
      },
      {
        q: "數位名片可以搭配 NFC 卡片或簡報 QR 使用嗎？",
        a: "可以！網站內建獨立行動名片頁，直接寫入空白 NFC 卡就能讓對方靠手機秒開，也支援一鍵高亮度亮碼與下載 .vcf 聯絡人。"
      },
      {
        q: "如何知道有多少人看過我的網站與數位名片？",
        a: "後台內建即時網站分析，可查看目前在線人數、不重複裝置數 vs 瀏覽人次、首頁與名片頁分流成效及熱門作品排行。"
      }
    ]
  },
  contact: {
    title: "開啟你的品牌升級對話",
    subtitle: "歡迎洽談個人品牌官網建置、視覺化 CMS 導入、數位流程自動化或企業工作坊邀約。",
    email: "alex.lin@example.com",
    githubUrl: "",
    formEndpoint: "",
    topics: [
      "個人品牌官網與視覺化 CMS 客製建置",
      "3D 互動數位名片與 NFC 商務應用導入",
      "品牌定位顧問陪跑與企業數位實作工作坊"
    ]
  },
  updatedAt: null
};
