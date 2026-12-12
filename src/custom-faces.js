(function (global) {
  'use strict';

  /*
   * راهنمای چهره‌های قابل انتخاب کاراکتر:
   * ۱) از درون صفحه اول بازی با دکمهٔ «+ عکس دلخواه» می‌توانید هر تصویری را انتخاب کنید
   *    (به‌صورت امن در مرورگر ذخیره می‌شود و با دوبار کلیک روی index.html هم کار می‌کند).
   * ۲) یا اگر بازی را روی لوکال‌هاست / سرور اجرا می‌کنید، فایل‌های تصویری خودتان را داخل پوشهٔ
   *    assets/faces/ قرار دهید و مسیرش را در فیلد customFile بنویسید (مثلاً 'assets/faces/elliot.png').
   * ۳) همچنین می‌توانید Data URL (Base64) عکس دلخواه را مستقیم داخل فیلد dataUrl پایین بگذارید.
   */
  global.PacketFacePresets = [
    {
      id: 'default',
      label: 'کلاسیک',
      title: 'چهرهٔ پیش‌فرض بازطراحی‌شده',
      customFile: '',
      dataUrl: ''
    },
    {
      id: 'elliot',
      label: 'الیوت',
      title: 'الیوت (Mr. Robot)',
      customFile: '',
      dataUrl: ''
    },
    {
      id: 'snowden',
      label: 'اسنودن',
      title: 'ادوارد اسنودن',
      customFile: '',
      dataUrl: ''
    },
    {
      id: 'custom',
      label: 'عکس من',
      title: 'آپلود تصویر دلخواه شما',
      customFile: '',
      dataUrl: '',
      isUploadSlot: true
    }
  ];
})(window);
