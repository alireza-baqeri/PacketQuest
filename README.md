# PacketQuest — مسیر بسته

<p align="center">
  <img src="assets/logo.jpg" alt="PacketQuest Logo" width="120" style="border-radius: 20px;" />
</p>

یک بازی جدی و پلتفرمر دوبعدیِ آموزشی (**Serious Game**) روی بستر وب برای آشنایی شهودی با مفاهیم پایهٔ شبکه و امنیت سایبری.

شما در نقش یک پیکِ شبکه باید بستهٔ کلیدیِ بازیابی سرور مرکزی را از میان شنودگرها، خطاهای مسیر، گمرک VPN، پل‌های شکننده، باتلاق پینگ و طوفان DDoS عبور دهید و با وضعیت `200 OK` سالم به سرور مقصد برسانید؛ بدون آنکه وسط بازی مجبور به خواندن متن‌های خشک درسی شوید.

<p align="center">
  <img src="screenshots/menu-screenshot.png" alt="منوی اصلی بازی مسیر بسته" width="760" />
</p>

---

## ایدهٔ اصلی بازی

اصلِ طراحی در **PacketQuest** این است که **هر مفهوم شبکه مستقیماً قوانین حرکت، دید و تعامل در بازی را عوض کند**، نه اینکه صرفاً در قالب متن یا آزمون توضیح داده شود:

<p align="center">
  <img src="screenshots/concepts.png" alt="مفاهیم پایه شبکه در بازی" width="700" />
</p>

### نقشهٔ توپولوژی و مراحل (۶ لِگ)

<p align="center">
  <img src="screenshots/levels.png" alt="نقشه توپولوژی ۶ مرحله بازی" width="720" />
</p>

| مرحله | موضوع آموزشی | مکانیک گیم‌پلی و چالش | زمان هدف (عالی) |
|---|---|---|---|
| **لِگ ۱** | **HTTP (80) در برابر HTTPS (443)** | در مسیر `HTTP 80` نامه باز است و شنودگرها نوار نشت را پر می‌کنند؛ عبور از دروازهٔ `HTTPS 443` نامه را رمزنگاری و ایمن می‌کند. | `15s` |
| **لِگ ۲** | **DNS و ریدایرکت ۳۰۱** | پیک فقط نام را دارد؛ با دکمه‌های `DNS` و `روت` مسیر و پل روتر فعال می‌شود و پورتال چرخان `301` پیک را به نشانی جدید منتقل می‌کند. | `25s` |
| **لِگ ۳** | **VPN و محدودیت ۴۰۳ (+ دام رایگان)** | کلید `V` با تغییر پوشش و IP ظاهری درِ `403` را باز می‌کند اما سرعت را به `۸۰٪` کاهش می‌دهد؛ پورتال `VPN رایگان` پس از `۵` ثانیه رمز را لو می‌دهد. | `30s` |
| **لِگ ۴** | **TCP در برابر UDP** | `TCP` (`T`, `۸۵٪`) بسته‌های گم‌شده را در ایستگاه سبز بازیابی می‌کند؛ `UDP` (`۱۱۵٪`) برای عبور از دروازهٔ زمان‌دار ضروری است. | `22s` |
| **لِگ ۵** | **پهنای باند در برابر پینگ (`480ms`)** | مسیر تنگ سرعت را `۶۵٪` می‌کند؛ در باتلاق پینگ دشمن مسلح با تأخیر دیده می‌شود و شبح خط‌چین محل واقعی را نشان می‌دهد. | `17s` |
| **لِگ ۶** | **دژ سرور ۵۰۳ و مهار DDoS** | فعال‌سازی ۳ ماژول دفاعی (**پالایش ترافیک WAF**، **کنترل دسترسی ۴۰۳** و **پخش‌کنندهٔ بار**) برای توقف طوفان و رسیدن به `200 OK`. | `25s` |

---

## گالری محیط و مکانیک‌های بازی

<table>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/man-in-the-middle.png" alt="شنودگر MITM در مسیر HTTP" height="170" /><br/>
      <b>شنودگرهای مسیر باز (MITM)</b>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/open%20the%20locked%20gates.png" alt="دروازه بسته ۴۰۳" height="170" /><br/>
      <b>دروازهٔ قفل ۴۰۳ و کنترل دسترسی</b>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="screenshots/use%20vpn%20to%20change%20your%20identity%20.png" alt="تغییر پوشش با VPN" height="170" /><br/>
      <b>تغییر هویت جغرافیایی با VPN (کلید V)</b>
    </td>
    <td align="center">
      <img src="screenshots/free%20%26%20sus%20vpn.png" alt="دام VPN رایگان" height="170" /><br/>
      <b>دام آموزشی VPN رایگان ناشناس</b>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="screenshots/what%20happens%20if%20you%20don%27t%20play%20safe.png" alt="افشای رمز در VPN رایگان" height="170" /><br/>
      <b>نتیجهٔ اعتماد به VPN رایگان مشکوک</b>
    </td>
    <td align="center">
      <img src="screenshots/deliver%20the%20packets.png" alt="انتقال گروهی پاکت ها در لِگ ۴" height="170" /><br/>
      <b>هدایت و حفاظت از بسته‌ها (TCP / UDP)</b>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="screenshots/eleveator.png" alt="آسانسور عمودی" height="170" /><br/>
      <b>سکوهای آسانسوری چندسطحی</b>
    </td>
    <td align="center">
      <img src="screenshots/whatch%20out%20for%20the%20errors%20and%20404%20.png" alt="چاله خطای 404" height="170" /><br/>
      <b>چاله‌های خطای ۴۰۴ و موانع محیطی</b>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="screenshots/orbs.png" alt="بیت طلایی و قفل HTTPS" height="170" /><br/>
      <b>بیت‌های طلایی (Orb) و حباب امنیت HTTPS</b>
    </td>
    <td align="center">
      <img src="screenshots/use-your%20alt%20to%20speed%20up.png" alt="جهش سریع (Dash)" height="170" /><br/>
      <b>جهش سریع (Dash) با دنبالهٔ سایه</b>
    </td>
  </tr>
</table>

---

## کنترل‌ها

<p align="center">
  <img src="screenshots/controls.png" alt="کنترل های بازی" width="540" />
</p>

- **حرکت چپ و راست:** `A` / `D` یا کلیدهای جهت `←` / `→` (`↓` یا `S` برای پایین‌آمدن از سکوی یک‌طرفه)
- **پرش:** `Space`، `W` یا `↑` (پرش متغیر + Coyote Time و Jump Buffer)
- **جهش سریع (Dash):** `Shift`
- **تغییر وضعیت VPN (لِگ ۳ و ۶):** `V`
- **تغییر بین TCP و UDP (لِگ ۴):** `T`
- **نمایش موقت راهنماها (۵ ثانیه):** `I`
- **مکث / شروع مجدد / صدا:** `P` یا `Esc` برای مکث (شامل تنظیم میزان صدای آهنگ پس‌زمینه)، `R` برای ریستارت سریع مرحله، و `M` برای قطع و وصل صدا
- **موبایل و صفحات لمسی:** دکمه‌های لمسی به‌صورت خودکار یا از طریق دکمهٔ پایین منوی اول فعال می‌شوند.

---

## شخصی‌سازی، امتیازدهی و صدا

<p align="center">
  <img src="screenshots/choose-your-charachter.png" alt="انتخاب کاراکتر و برش چهره دلخواه" width="420" />
  <img src="screenshots/custom-character.png" alt="کاراکتر سفارشی در بازی" width="420" />
</p>

- **انتخاب کاراکتر و برش بیضی عمودی:** امکان انتخاب از میان چهره‌های آماده (کلاسیک، ادوارد اسنودن، الیوت از Mr. Robot، انانیموس، ایلان ماسک و جنسن هوانگ) با لباس اختصاصی، یا آپلود تصویر دلخواه و برش در قاب بیضی عمودی.
- **بیت‌های طلایی (`+۳۵`) و زمان هدف (`Par Time`):** جمع‌آوری بیت‌های طلایی (`orbs`)، حفظ حریم خصوصی و عبور زیر زمان هدف برای کسب ردهٔ **«زمان عالی!»** و ۳ ستاره.
- **موسیقی متن 8-bit Adventure:** سنتزگر زندهٔ چیپ‌تون با Web Audio API و کنترل ولوم از منوی عنوان و منوی مکث.
- **سکانس دو مرحله‌ای پایان بازی:** انیمیشن ۵ ثانیه‌ای تحویل بسته به هستهٔ سرور + پخش ویدئوی پایانی [`assets/game-finish.mp4`](assets/game-finish.mp4) و نمایش کارنامهٔ رسمی (`200 OK`).

---

## اجرا

پروژه هیچ نیازی به Build، نصب وابستگی یا اتصال اینترنت (CDN) ندارد؛ موتور **Phaser 3**، فونت فارسی **Vazirmatn** و سنتزگر صوتی (**Web Audio API**) همگی به‌صورت محلی درون پروژه قرار دارند و نسخهٔ آنلاین نیز روی **GitHub Pages** در دسترس است.

- **اجرای سریع محلی:** فایل `index.html` را مستقیماً در مرورگر باز کنید.
- **اجرا با سرور محلی (پیشنهادی):**

```bash
python -m http.server 8080
```

سپس در مرورگر آدرس `http://localhost:8080` را باز کنید.

---

## ساختار فایل‌ها

```text
.
├── index.html          # صفحه اصلی، HUD، کنترل صدای آهنگ و منوها
├── css/
│   ├── style.css       # استایل رابط کاربری، صفحه ورود، نقشه توپولوژی و کراپ بیضی
│   └── vazir-font.css  # فونت فارسی Vazirmatn به‌صورت آفلاین
├── libs/
│   └── phaser.min.js   # کتابخانه Phaser 3
├── src/
│   ├── game.js         # صحنه‌ها، فیزیک، دشمنان، UI، صفحه ورود، سکانس پایان و کراپ چهره
│   ├── levels.js       # داده‌ها و چیدمان ۶ مرحلهٔ بازی + زمان هدف (parTime)
│   ├── textures.js     # رسم رویه‌ای کاراکترها، لباس‌های اختصاصی، دشمنان و اشیا
│   ├── audio.js        # سنتزگر موسیقی 8-bit Adventure و افکت‌های صوتی
│   └── custom-faces.js # پیکربندی و تصاویر چهرهٔ کاراکترها
├── screenshots/        # تصاویر محیط و مکانیک‌های بازی برای README و مستندات
└── assets/
    ├── entrance.jpg    # تصویر صفحهٔ ورود (۴ ثانیه همراه با نوار بارگذاری)
    ├── logo.jpg        # لوگوی بازی در رابط کاربری و کارنامهٔ پایانی
    ├── favicon.png     # آیکون تب مرورگر
    ├── game-finish.mp4 # ویدئوی پایانی پخش‌شده پس از انیمیشن تکمیل مأموریت
    └── faces/          # تصاویر برش‌خورده و با پس‌زمینه شفاف چهرهٔ کاراکترها
```

---

**About (EN):** *PacketQuest* is a Persian-language 2D educational platformer (Serious Game) built with Phaser 3, zero external runtime dependencies, and Web Audio synthesis. It teaches networking and cybersecurity fundamentals directly through gameplay mechanics. Open `index.html` in a modern browser to play.
