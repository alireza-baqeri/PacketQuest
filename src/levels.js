(function (global) {
  'use strict';

  const P = {
    orange: '#f97316',
    emerald: '#10b981',
    amber: '#fbbf24',
    rose: '#f43f5e',
    violet: '#a855f7',
    indigo: '#818cf8',
    pink: '#ec4899'
  };

  const LEVELS = [
    /* =====================================================================
       LEG 1: HTTP (80) VS HTTPS (443) — CLEAR COMPARISON & ENCRYPTION PROOF
    ===================================================================== */
    {
      id: 0,
      name: 'لِگ ۱: HTTP (۸۰) در برابر HTTPS (۴۴۳)',
      shortTitle: 'HTTP و HTTPS',
      topic: 'مقایسهٔ ارسال باز و رمزنگاری',
      stampLabel: 'HTTPS ✓',
      parTime: 15,
      iconKey: 'lockClosed',
      zone: 'http',
      mapColor: P.orange,
      width: 3380,
      height: 900,
      introLine: 'دروازهٔ قرمز HTTP (۸۰) بدون رمز است و شنود می‌شود! از سکوهای بالا خودت را به گیت سبز HTTPS (۴۴۳) برسان تا نامه قفل شود.',
      learnLines: 'در <b>HTTP (پورت ۸۰)</b> اطلاعات به‌صورت متن باز روی سیم می‌روند و شنودگرها رمزت را می‌خوانند؛ اما <b>HTTPS (پورت ۴۴۳)</b> با گواهی معتبر محتوا را در مبدأ قفل می‌کند.',
      runwayStartX: 2700,
      runwaySummary: 'نتیجه: HTTP (۸۰) نامه را باز رها می‌کند؛ HTTPS (۴۴۳) رمزنگاری می‌کند تا شنودگر بی‌اثر شود.',
      spawn: { x: 80, y: 590 },
      goal: { x: 3200, y: 588, w: 72, h: 74, label: 'تحویل', portLabel: 'PORT 443' },
      hasVpn: false,
      hasProto: false,
      hasLeak: true,
      platforms: [
        { x: 0, y: 660, w: 920, h: 240, type: 'solid' },
        { x: 310, y: 565, w: 210, h: 16, type: 'oneway' },
        { x: 585, y: 565, w: 175, h: 16, type: 'oneway' },

        { x: 920, y: 810, w: 490, h: 90, type: 'solid' },
        { x: 1030, y: 735, w: 130, h: 16, type: 'oneway' },
        { x: 1035, y: 660, w: 260, h: 20, type: 'oneway' },

        { x: 760, y: 570, w: 140, h: 16, type: 'oneway' },
        { x: 915, y: 485, w: 165, h: 16, type: 'oneway' },
        { x: 1095, y: 400, w: 325, h: 22, type: 'solid' },
        { x: 1455, y: 495, w: 150, h: 16, type: 'oneway' },

        { x: 1410, y: 660, w: 1120, h: 240, type: 'solid' },
        { x: 1760, y: 575, w: 180, h: 16, type: 'oneway' },
        { x: 2080, y: 555, w: 180, h: 16, type: 'oneway' },

        // Long quiet finish runway (2640 .. 3380)
        { x: 2640, y: 660, w: 740, h: 240, type: 'solid' }
      ],
      pits404: [
        { x: 2530, y: 655, w: 110 }
      ],
      gates: [
        { id: 'l1_https', kind: 'httpsValid', x: 1245, y: 322, w: 56, h: 78, label: 'HTTPS 443', sub: 'HTTPS (443) • رمزنگاری معتبر' },
        { id: 'l1_fake', kind: 'httpsFake', x: 1135, y: 584, w: 56, h: 76, label: 'HTTP 80', sub: 'HTTP (80) • بدون رمز (ناامن)' }
      ],
      sniffers: [
        { id: 's1', x: 460, y: 660, minX: 300, maxX: 650, speed: 65, range: 135, dir: 1 },
        { id: 's2', x: 1700, y: 660, minX: 1520, maxX: 1920, speed: 70, range: 150, dir: 1 },
        { id: 's3', x: 2140, y: 660, minX: 1980, maxX: 2360, speed: 76, range: 150, dir: -1 }
      ],
      dataBits: [
        { x: 415, y: 525 },
        { x: 1175, y: 770 },
        { x: 1365, y: 355 },
        { x: 2170, y: 515 },
        { x: 2585, y: 585 }
      ],
      checkpoints: [
        { id: 'l1_cp1', x: 810, y: 570 },
        { id: 'l1_cp2', x: 1475, y: 660 }
      ],
      signs: [
        { x: 205, y: 660, text: 'پورت ۸۰ (HTTP): نامه باز است و خوانده می‌شود', color: P.rose },
        { x: 850, y: 660, text: 'بالای برج: گیت سبز HTTPS (۴۴۳)', color: P.emerald },
        { x: 1620, y: 660, text: 'اگر قفل ۴۴۳ داری، از میان شنودگرها رد شو!', color: P.emerald }
      ]
    },

    /* =====================================================================
       LEG 2: DNS (NAME -> IP) & 301 MOVED PERMANENTLY REDIRECT
    ===================================================================== */
    {
      id: 1,
      name: 'لِگ ۲: ترجمهٔ DNS و ریدایرکت ۳۰۱',
      shortTitle: 'DNS و ریدایرکت ۳۰۱',
      topic: 'ترجمه نام به IP و نشانی جدید',
      stampLabel: 'ROUTE ✓',
      parTime: 25,
      iconKey: 'compass',
      zone: 'dns',
      mapColor: P.violet,
      width: 3350,
      height: 900,
      introLine: 'پیک فقط «نام» مقصد را دارد نه آدرس IP را! بالای برج IP را از DNS بگیر تا پل وصل شود، سپس پورتال ۳۰۱ تو را به نشانی جدید می‌برد.',
      learnLines: '<b>DNS</b> نام سایت را به نشانی عددی <b>IP</b> ترجمه می‌کند تا مسیر پیدا شود؛ وقتی نشانی سرور جابه‌جا شده باشد، کد <b>۳۰۱ (انتقال دائمی)</b> بسته را خودکار به مقصد جدید هدایت می‌کند.',
      runwayStartX: 2660,
      runwaySummary: 'نتیجه: DNS نام را به آدرس IP تبدیل کرد و پورتال ۳۰۱ نشانی جابه‌جاشده را به مسیر جدید رساند.',
      spawn: { x: 75, y: 590 },
      goal: { x: 3175, y: 588, w: 72, h: 74, label: 'تحویل', portLabel: 'IP ROUTE' },
      hasVpn: false,
      hasProto: false,
      hasLeak: false,
      platforms: [
        { x: 0, y: 660, w: 740, h: 240, type: 'solid' },
        { x: 740, y: 660, w: 280, h: 20, type: 'routerBridge', switchId: 'sw_dns1' },
        { x: 1020, y: 660, w: 560, h: 240, type: 'solid' },
        { x: 1550, y: 420, w: 34, h: 240, type: 'solid' },

        { x: 470, y: 480, w: 145, h: 16, type: 'oneway' },
        { x: 640, y: 400, w: 290, h: 22, type: 'solid' },

        // New Address Island after 301 Redirect
        { x: 1580, y: 340, w: 690, h: 24, type: 'solid' },
        { x: 1760, y: 255, w: 150, h: 16, type: 'oneway' },

        // Ground after 301 return -> long quiet exit runway
        { x: 1760, y: 660, w: 1590, h: 240, type: 'solid' },
        { x: 2080, y: 575, w: 135, h: 16, type: 'oneway' }
      ],
      pits404: [
        { x: 740, y: 655, w: 280 },
        { x: 1580, y: 655, w: 180 }
      ],
      elevators: [
        { x: 310, y: 635, w: 116, h: 18, startX: 310, startY: 635, endY: 482, speed: 105 }
      ],
      portals301: [
        { id: 'p_up', x: 1490, y: 584, targetX: 1650, targetY: 270, label: '۳۰۱ انتقال دائمی ▲', color: P.violet },
        { id: 'p_down', x: 2190, y: 264, targetX: 1850, targetY: 590, label: 'مسیر خروجی به سرور ▼', color: P.amber }
      ],
      routerSwitches: [
        { id: 'sw_dns1', x: 830, y: 386, targetGateId: null, label: 'DNS: دریافت آدرس IP' },
        { id: 'sw_dns2', x: 2030, y: 326, targetGateId: 'l2_exit_lock', label: 'تأیید نشانی جدید (Routing)' }
      ],
      gates: [
        { id: 'l2_exit_lock', kind: 'switchGate', switchId: 'sw_dns2', x: 2380, y: 260, w: 34, h: 400, label: 'بسته', sub: 'نشانی جدید هنوز ثبت نشده' }
      ],
      dataBits: [
        { x: 540, y: 440 },
        { x: 880, y: 615 },
        { x: 1835, y: 215 },
        { x: 1945, y: 295 },
        { x: 2145, y: 535 }
      ],
      checkpoints: [
        { id: 'l2_cp1', x: 1080, y: 660 },
        { id: 'l2_cp2', x: 1890, y: 660 }
      ],
      signs: [
        { x: 205, y: 660, text: '۴۰۴: IP مقصد نامعلوم است! از برج DNS بگیر', color: P.orange },
        { x: 1320, y: 660, text: 'این سرور جابه‌جا شده ← پورتال ۳۰۱ می‌فرستد بالا', color: P.violet },
        { x: 1700, y: 340, text: 'نشانی جدید ۳۰۱: مسیر را تایید کن و پایین برو', color: P.amber }
      ]
    },

    /* =====================================================================
       LEG 3: VPN TUNNEL (GEO-BLOCK 403 & REAL 195PX SPEED PENALTY)
    ===================================================================== */
    {
      id: 2,
      name: 'لِگ ۳: تونل VPN و محدودیت ۴۰۳',
      shortTitle: 'VPN و لباس عربی',
      topic: 'تغییر IP ظاهری و افت سرعت',
      stampLabel: 'VPN ✓',
      parTime: 30,
      iconKey: 'shield',
      zone: 'vpn',
      mapColor: P.amber,
      width: 3540,
      height: 900,
      introLine: 'سرور مسیر ۴۰۳ را برای IP فعلی بسته است! با V تونل VPN (لباس عربی) را روشن کن، اما سر شکاف‌های پهن خاموشش کن تا سرعت برگردد.',
      learnLines: '<b>VPN</b> ترافیک را از یک تونل رمزنگاری‌شده به کشور دیگر می‌فرستد تا محدودیت <b>۴۰۳</b> را دور بزند و شنودگران را گمراه کند، اما مسیر طولانی‌تر باعث <b>افت سرعت</b> می‌شود.',
      runwayStartX: 2860,
      runwaySummary: 'نتیجه: VPN با تغییر IP ظاهری محدودیت‌های ۴۰۳ را باز کرد، اما افت سرعتش را سر پرش‌های پهن دیدی.',
      spawn: { x: 75, y: 590 },
      goal: { x: 3360, y: 594, w: 72, h: 74, label: 'تحویل', portLabel: 'VPN TUNNEL' },
      hasVpn: true,
      hasProto: false,
      hasLeak: true,
      platforms: [
        { x: 0, y: 660, w: 860, h: 240, type: 'solid' },
        { x: 755, y: 460, w: 165, h: 20, type: 'solid' },
        // Gap 1: 920 -> 1115 (195px wide, +8px lower -> IMPOSSIBLE at 80% VPN, reliable at 100%)
        { x: 1115, y: 468, w: 325, h: 24, type: 'solid' },

        { x: 1235, y: 660, w: 625, h: 240, type: 'solid' },
        { x: 1475, y: 550, w: 175, h: 16, type: 'oneway' },

        { x: 1970, y: 660, w: 460, h: 240, type: 'solid' },
        // Gap 2: 2430 -> 2625 (195px wide, +6px lower -> IMPOSSIBLE at 80% VPN) + long finish runway
        { x: 2625, y: 666, w: 915, h: 234, type: 'solid' }
      ],
      pits404: [
        { x: 860, y: 655, w: 375 },
        { x: 1860, y: 655, w: 110 },
        { x: 2430, y: 655, w: 195 }
      ],
      elevators: [
        { x: 625, y: 635, w: 116, h: 18, startX: 625, startY: 635, endY: 462, speed: 110 }
      ],
      gates: [
        { id: 'l3_403_a', kind: 'gate403', x: 560, y: 420, w: 34, h: 240, label: '۴۰۳', sub: '۴۰۳ • مسدود برای IP فعلی' },
        { id: 'l3_freevpn', kind: 'freeVpn', x: 1535, y: 584, w: 58, h: 76, label: 'VPN رایگان', sub: 'VPN رایگان ناشناس (خطر شنود!)' },
        { id: 'l3_403_b', kind: 'gate403', x: 2230, y: 420, w: 34, h: 240, label: '۴۰۳', sub: '۴۰۳ • فیلتر جغرافیایی مقصد' }
      ],
      sniffers: [
        { id: 'l3_s1', x: 365, y: 660, minX: 255, maxX: 490, speed: 68, range: 135, dir: 1 },
        { id: 'l3_s2', x: 2080, y: 660, minX: 1990, maxX: 2180, speed: 70, range: 135, dir: 1 }
      ],
      dataBits: [
        { x: 420, y: 580 },
        { x: 1018, y: 390 },
        { x: 1560, y: 505 },
        { x: 1915, y: 585 },
        { x: 2527, y: 586 }
      ],
      checkpoints: [
        { id: 'l3_cp1', x: 1175, y: 468 },
        { id: 'l3_cp2', x: 2015, y: 660 }
      ],
      signs: [
        { x: 440, y: 660, text: 'با V هویت VPN را روشن کن تا ۴۰۳ باز شود', color: P.violet },
        { x: 830, y: 460, text: 'پرش پهن: VPN را خاموش کن تا سرعت کامل برگردد', color: P.amber },
        { x: 2335, y: 660, text: 'افت سرعت VPN مانع پرش می‌شود — خاموشش کن!', color: P.amber }
      ]
    },

    /* =====================================================================
       LEG 4: TCP (RELIABLE RECOVERY) VS UDP (HIGH SPEED, NO RECOVERY)
    ===================================================================== */
    {
      id: 3,
      name: 'لِگ ۴: TCP (مطمئن) در برابر UDP (پرسرعت)',
      shortTitle: 'TCP و UDP',
      topic: 'بازارسال مطمئن در برابر سرعت',
      stampLabel: 'TCP/UDP ✓',
      parTime: 22,
      iconKey: 'packet',
      zone: 'loss',
      mapColor: P.rose,
      width: 3780,
      height: 900,
      introLine: 'در بخش اول مسیر با TCP (۸۵٪) بسته‌های گمشده را در ایستگاه سبز برگردان؛ سر دروازهٔ زمانی با T برو روی UDP (۱۱۵٪ سرعت) ولی بدون بازیابی!',
      learnLines: '<b>TCP</b> کندتر است چون رسیدن تک‌تک بسته‌ها را چک و گمشده‌ها را دوباره ارسال می‌کند؛ <b>UDP</b> بسیار سریع است و معطل نمی‌ماند، ولی بستهٔ افتاده دیگر برنمی‌گردد.',
      runwayStartX: 3100,
      runwaySummary: 'نتیجه: TCP با صبر و بازارسال خطا را جبران کرد؛ UDP با سرعت بالایش درِ زمان‌دار را فتح کرد.',
      spawn: { x: 75, y: 590 },
      goal: { x: 3600, y: 416, w: 72, h: 74, label: 'تحویل', portLabel: 'TRANSPORT' },
      hasVpn: false,
      hasProto: true,
      followerCount: 5,
      requireOneFollower: true,
      hasLeak: false,
      platforms: [
        { x: 0, y: 660, w: 510, h: 240, type: 'solid' },
        { x: 510, y: 660, w: 130, h: 20, type: 'crumble' },
        { x: 710, y: 646, w: 130, h: 20, type: 'crumble' },

        { x: 910, y: 660, w: 540, h: 240, type: 'solid' },
        { x: 1450, y: 652, w: 130, h: 20, type: 'crumble' },
        { x: 1650, y: 660, w: 300, h: 240, type: 'solid' },

        // Spacious Act 2 Sky Track + Long Quiet Finish Runway (2920 .. 3780)
        { x: 1920, y: 490, w: 1860, h: 28, type: 'solid' },
        { x: 2230, y: 444, w: 90, h: 14, type: 'oneway' },
        { x: 2520, y: 444, w: 90, h: 14, type: 'oneway' }
      ],
      pits404: [
        { x: 640, y: 655, w: 70 },
        { x: 840, y: 655, w: 70 },
        { x: 1580, y: 655, w: 70 }
      ],
      elevators: [
        { x: 1790, y: 635, w: 116, h: 18, startX: 1790, startY: 635, endY: 494, speed: 110 }
      ],
      tcpStations: [
        { id: 'tcp_1', x: 1310, y: 586, w: 58, h: 74 },
        { id: 'tcp_2', x: 1690, y: 586, w: 58, h: 74 }
      ],
      zappers: [
        { id: 'zap_1', x: 1090, y: 624, w: 28, h: 36, period: 2.2, activeDur: 0.75, phase: 0.2 },
        { id: 'zap_2', x: 1515, y: 616, w: 28, h: 36, period: 2.2, activeDur: 0.75, phase: 1.0 }
      ],
      timedRun: {
        sensorX: 2010,
        sensorY: 490,
        gateX: 2830,
        gateY: 270,
        gateH: 220,
        duration: 3.35,
        resetPadX: 2740,
        returnX: 1960
      },
      dataBits: [
        { x: 675, y: 585 },
        { x: 1095, y: 565 },
        { x: 1615, y: 585 },
        { x: 2275, y: 403 },
        { x: 2565, y: 403 }
      ],
      checkpoints: [
        { id: 'l4_cp1', x: 1340, y: 660 },
        { id: 'l4_cp2', x: 1945, y: 490 }
      ],
      signs: [
        { x: 290, y: 660, text: 'TCP (کند ولی مطمئن): ایستگاه سبز پاکت گمشده را برمی‌گرداند', color: P.emerald },
        { x: 1160, y: 660, text: 'اگر پاکت افتاد، با TCP روی ایستگاه سبز بازیابی کن', color: P.emerald },
        { x: 2140, y: 490, text: 'UDP (سریع اما بی‌تضمین): برای درِ زمان‌دار کلید T را بزن', color: P.amber }
      ]
    },

    /* =====================================================================
       LEG 5: BANDWIDTH VS PING (ARMED ONLINE ENEMY & DASHED SILHOUETTE)
    ===================================================================== */
    {
      id: 4,
      name: 'لِگ ۵: آزمایشگاه سرعت و پینگ',
      shortTitle: 'سرعت و پینگ',
      topic: 'پهنای باند در برابر تأخیر پینگ',
      stampLabel: 'PING ✓',
      parTime: 17,
      iconKey: 'gauge',
      zone: 'ping',
      mapColor: P.indigo,
      width: 3720,
      height: 900,
      introLine: 'در لولهٔ تنگ سرعت کم می‌شود؛ در پینگ ۴۸۰ms مثل بازی‌های آنلاین تصویر دشمن مسلح و پاسخ دکمه با تأخیر می‌رسند!',
      learnLines: '<b>سرعت اینترنت (پهنای باند)</b> حجم حرکت را مشخص می‌کند؛ اما <b>پینگ بالا</b> باعث می‌شود مکان واقعی دشمن مسلح و پاسخ سرور با تأخیر دیده شوند.',
      runwayStartX: 3020,
      runwaySummary: 'نتیجه: پهنای باند یعنی سرعت حرکت؛ پینگ بالا تصویر دشمن مسلح و پاسخ پل را عقب می‌اندازد.',
      spawn: { x: 75, y: 590 },
      goal: { x: 3540, y: 586, w: 72, h: 74, label: 'تحویل', portLabel: 'LOW PING' },
      hasVpn: false,
      hasProto: false,
      hasLeak: false,
      platforms: [
        { x: 0, y: 660, w: 360, h: 240, type: 'solid' },
        { x: 440, y: 660, w: 180, h: 240, type: 'solid' },
        { x: 700, y: 660, w: 200, h: 240, type: 'solid' },
        { x: 900, y: 660, w: 940, h: 240, type: 'solid' },
        { x: 925, y: 560, w: 230, h: 16, type: 'oneway' },
        { x: 1350, y: 575, w: 140, h: 16, type: 'oneway' },
        { x: 1840, y: 660, w: 215, h: 20, type: 'latencyBridge', bridgeId: 'b1' },
        // Floor extends cleanly through ld4 (2745) + long quiet finish runway (3000..3720)
        { x: 2055, y: 660, w: 1665, h: 240, type: 'solid' },
        { x: 2260, y: 575, w: 120, h: 16, type: 'oneway' },
        { x: 2410, y: 495, w: 380, h: 20, type: 'oneway' }
      ],
      pits404: [
        { x: 360, y: 655, w: 80 },
        { x: 620, y: 655, w: 80 },
        { x: 1840, y: 655, w: 215 }
      ],
      slowZones: [
        { x: 180, w: 700, mult: 0.65, label: 'مسیر تنگ • سرعت ۶۵٪' }
      ],
      pingZones: [
        { x: 900, w: 1980, pingMs: 480 }
      ],
      expressLane: { x: 2395, y: 442, w: 410, h: 68, triggerX: 2380, maxY: 510 },
      lagDrones: [
        { id: 'ld1', x: 1020, y: 618, w: 42, h: 42, minX: 940, maxX: 1140, speed: 150, dir: 1 },
        { id: 'ld2', x: 1400, y: 618, w: 42, h: 42, minX: 1260, maxX: 1560, speed: 165, dir: -1 },
        { id: 'ld3', x: 2120, y: 618, w: 42, h: 42, minX: 2065, maxX: 2215, speed: 155, dir: 1 },
        { id: 'ld4', x: 2520, y: 618, w: 42, h: 42, minX: 2340, maxX: 2745, speed: 175, dir: -1 }
      ],
      latencySwitches: [
        { id: 'sw1', x: 1750, y: 646, w: 40, h: 14, bridgeId: 'b1', bridgeX: 1840, delay: 0.48, openDuration: 5.5 }
      ],
      dataBits: [
        { x: 400, y: 595 },
        { x: 660, y: 595 },
        { x: 1040, y: 520 },
        { x: 1420, y: 535 },
        { x: 2600, y: 455 }
      ],
      checkpoints: [
        { id: 'l5_cp1', x: 915, y: 660 },
        { id: 'l5_cp2', x: 2205, y: 660 }
      ],
      signs: [
        { x: 250, y: 660, text: 'پهنای کم = حرکت آهسته', color: P.amber },
        { x: 990, y: 560, text: 'کاراکتر خط‌چین = جای واقعی دشمن مسلح!', color: P.orange },
        { x: 1735, y: 660, text: 'دکمهٔ پل (تأخیر ۴۸۰ms)', color: P.amber },
        { x: 2550, y: 495, text: 'مسیر خلوت مستقیم • پینگ ۲۰ms', color: P.emerald }
      ]
    },

    /* =====================================================================
       LEG 6: SPACIOUS 5050PX DDOS SERVER CITADEL (LONG ENTRY + 3-WING FLOW)
    ===================================================================== */
    {
      id: 5,
      name: 'لِگ ۶: دژ سرور / نبرد با DDoS',
      shortTitle: 'دژ سرور ۵۰۳',
      topic: '۳ سپر مهار طوفان DDoS',
      stampLabel: '200 OK ✓',
      parTime: 25,
      iconKey: 'server',
      zone: 'ddos',
      mapColor: P.pink,
      width: 5050,
      height: 900,
      introLine: 'طوفان درخواست‌های جعلی (DDoS) سرور مرکزی را ۵۰۳ کرده! در مسیر روبه‌رو ۳ سپر پالایش، کنترل ۴۰۳ (با VPN) و پخش بار را فعال کن.',
      learnLines: 'در حملهٔ <b>DDoS</b> هزاران درخواست تقلبی سرور را <b>۵۰۳</b> می‌کنند؛ با ترکیب رمزنگاری (HTTPS)، فیلتر دسترسی (VPN/403) و پخش بار (Load Balancer)، طوفان مهار و وضعیت <b>۲۰۰ OK</b> برقرار می‌شود.',
      runwayStartX: 4420,
      runwaySummary: 'نتیجه: با رمزنگاری، کنترل دسترسی و پخش بار سرور از ۵۰۳ آزاد شد و پاسخ ۲۰۰ OK داد.',
      spawn: { x: 85, y: 590 },
      goal: { x: 4880, y: 584, w: 78, h: 76, label: '۲۰۰ OK', portLabel: 'SERVER CORE', isServerCore: true, requiresNodes: 3 },
      hasVpn: true,
      hasProto: false,
      followerCount: 3,
      requireOneFollower: false,
      hasLeak: true,
      platforms: [
        // Long Quiet Entry + Sector 1: HTTPS & Traffic Filter (0 .. 2240)
        { x: 0, y: 660, w: 2240, h: 240, type: 'solid' },
        { x: 640, y: 572, w: 170, h: 16, type: 'oneway' },
        { x: 850, y: 485, w: 260, h: 22, type: 'solid' },
        { x: 1650, y: 572, w: 150, h: 16, type: 'oneway' },
        { x: 1790, y: 486, w: 220, h: 22, type: 'solid' },

        // Sector 2: Spacious Upper VIP Access Deck (2285 .. 3345)
        { x: 2285, y: 420, w: 1060, h: 24, type: 'solid' },
        { x: 2460, y: 335, w: 185, h: 16, type: 'oneway' },

        // Sector 3: East Load Balancer + Crumble Bridge + Victory Runway (3120 .. 5050)
        { x: 3120, y: 660, w: 460, h: 240, type: 'solid' },
        { x: 3622, y: 652, w: 136, h: 20, type: 'crumble' },
        { x: 3800, y: 660, w: 1250, h: 240, type: 'solid' },
        { x: 3985, y: 560, w: 185, h: 16, type: 'oneway' }
      ],
      pits404: [
        { x: 3580, y: 655, w: 220 }
      ],
      elevators: [
        { x: 2140, y: 635, w: 120, h: 18, startX: 2140, startY: 635, endY: 424, speed: 115 }
      ],
      gates: [
        { id: 'l6_https', kind: 'httpsValid', x: 950, y: 407, w: 56, h: 78, label: 'HTTPS 443', sub: 'HTTPS امن • پیش از شنودگر' },
        { id: 'l6_403', kind: 'gate403', x: 2740, y: 200, w: 34, h: 220, label: '۴۰۳', sub: '۴۰۳ • ورود مدیر با VPN' }
      ],
      sniffers: [
        { id: 'l6_s1', x: 1180, y: 660, minX: 980, maxX: 1380, speed: 74, range: 140, dir: 1 }
      ],
      ddosNodes: [
        { id: 'node_west', x: 1895, y: 428, label: 'سپر ۱: پالایش ترافیک جعلی', shortName: 'پالایش' },
        { id: 'node_sky', x: 3200, y: 362, label: 'سپر ۲: کنترل دسترسی', shortName: 'دسترسی ۴۰۳' },
        { id: 'node_east', x: 4330, y: 602, label: 'سپر ۳: پخش‌کنندهٔ بار', shortName: 'پخش بار' }
      ],
      ddosSpawners: [
        { id: 'dd1', kind: 'rain', x: 1490, yTop: 220, yBot: 660, w: 58, period: 2.4, warnDur: 0.82, fireDur: 0.55, phase: 0.0 },
        { id: 'dd2', kind: 'rain', x: 2940, yTop: 140, yBot: 420, w: 56, period: 2.4, warnDur: 0.82, fireDur: 0.55, phase: 0.8 },
        { id: 'dd3', kind: 'sweep', y: 618, minX: 3930, maxX: 4210, period: 2.5, warnDur: 0.82, fireDur: 0.65, phase: 0.4 }
      ],
      dataBits: [
        { x: 980, y: 440 },
        { x: 1725, y: 530 },
        { x: 2552, y: 295 },
        { x: 3090, y: 376 },
        { x: 3690, y: 585 }
      ],
      checkpoints: [
        { id: 'l6_cp_mid', x: 2050, y: 660 },
        { id: 'l6_cp_east', x: 3380, y: 660 }
      ],
      signs: [
        { x: 310, y: 660, text: 'دژ ۵۰۳: ۳ سپر پالایش، دسترسی و پخش بار را روشن کن ← ۲۰۰ OK', color: P.orange },
        { x: 960, y: 660, text: 'اول بالای سکو قفل HTTPS (۴۴۳) را بگیر تا شنودگر بی‌اثر شود', color: P.emerald },
        { x: 2450, y: 420, text: 'با لباس VPN (V) از درِ ۴۰۳ عبور کن', color: P.violet },
        { x: 3890, y: 660, text: 'آخر مسیر: سپر توزیع بار (Load Balancer)', color: P.pink }
      ]
    }
  ];

  // Give Legs 1..5 a longer smooth opening runway (+380px) before the first obstacle
  function extendOpeningRunway(lvl, dx) {
    lvl.width += dx;
    if (typeof lvl.runwayStartX === 'number') lvl.runwayStartX += dx;
    if (lvl.goal) lvl.goal.x += dx;
    if (lvl.expressLane) {
      lvl.expressLane.x += dx;
      lvl.expressLane.triggerX += dx;
    }
    (lvl.platforms || []).forEach((pl, i) => {
      if (i === 0 && pl.x === 0) pl.w += dx;
      else pl.x += dx;
    });
    (lvl.pits404 || []).forEach((p) => { p.x += dx; });
    (lvl.elevators || []).forEach((el) => { el.x += dx; el.startX += dx; });
    (lvl.portals301 || []).forEach((pt) => { pt.x += dx; pt.targetX += dx; });
    (lvl.routerSwitches || []).forEach((sw) => { sw.x += dx; });
    (lvl.gates || []).forEach((g) => { g.x += dx; });
    (lvl.sniffers || []).forEach((s) => { s.x += dx; s.minX += dx; s.maxX += dx; });
    (lvl.dataBits || []).forEach((b) => { b.x += dx; });
    (lvl.checkpoints || []).forEach((cp) => { cp.x += dx; });
    (lvl.signs || []).forEach((sg) => { sg.x += dx; });
    (lvl.tcpStations || []).forEach((st) => { st.x += dx; });
    (lvl.zappers || []).forEach((z) => { z.x += dx; });
    if (lvl.timedRun) {
      lvl.timedRun.sensorX += dx;
      lvl.timedRun.gateX += dx;
      lvl.timedRun.resetPadX += dx;
      lvl.timedRun.returnX += dx;
    }
    (lvl.slowZones || []).forEach((z) => { z.x += dx; });
    (lvl.pingZones || []).forEach((pz) => { pz.x += dx; });
    (lvl.lagDrones || []).forEach((d) => { d.x += dx; d.minX += dx; d.maxX += dx; });
    (lvl.latencySwitches || []).forEach((sw) => { sw.x += dx; sw.bridgeX += dx; });
  }

  for (let i = 0; i < 5; i++) extendOpeningRunway(LEVELS[i], 380);

  global.PacketLevels = LEVELS;
})(window);
