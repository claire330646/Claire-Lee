/**
 * 廣告設定。只放占位發布商編號與 Google 公開的測試廣告單元。
 * 編號不是 16 位數字時，瀏覽器會改用示範廣告，不會載入 adsbygoogle.js。
 * 正式上線前請換成自己的編號，並把 adbreakTest 設為 false。
 */
(function (root, factory) {
  var cfg = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = cfg;
  root.ADS_CONFIG = cfg;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return {
    enabled: true,
    /**
     * auto：有合法 AdSense 發布商編號且在瀏覽器中，就用 AdSense；
     * 否則用 mock。原生 App 以後改成 admob（見 README），這個檔案不用改介面。
     */
    adapter: 'auto',
    /** 占位。合法格式應為 ca-pub- 加 16 位數字；現在故意不是。 */
    publisherId: 'ca-pub-XXXXXXXXXXXXXXXX',
    /** Ad Placement API 的 data-adbreak-test。正式投放前記得關掉。 */
    adbreakTest: true,
    /** 橫幅單元。留空表示繼續用示範連結，不渲染真實 AdSense 展示廣告。 */
    displaySlot: '',
    rewarded: { countdownSeconds: 3 },
    interstitial: {
      enabled: true,
      everyNLevels: 2,
      minSecondsBetween: 45,
      countdownSeconds: 3
    },
    banners: {
      home: { href: 'https://example.com/', label: '示範廣告連結 · 首頁' },
      game: { href: 'https://example.com/', label: '示範廣告連結 · 遊戲' },
      complete: { href: 'https://example.com/', label: '示範廣告連結 · 過關' }
    },
    /**
     * Google 官方公開的 AdMob 測試編號（不是這個專案的帳號）。
     * 原生套件尚未接入；瀏覽器不會使用這組編號。
     */
    admob: {
      androidAppId: 'ca-app-pub-3940256099942544~3347511713',
      iosAppId: 'ca-app-pub-3940256099942544~1458002511',
      android: {
        banner: 'ca-app-pub-3940256099942544/6300978111',
        interstitial: 'ca-app-pub-3940256099942544/1033173712',
        rewarded: 'ca-app-pub-3940256099942544/5224354917'
      },
      ios: {
        banner: 'ca-app-pub-3940256099942544/2934735716',
        interstitial: 'ca-app-pub-3940256099942544/4411468910',
        rewarded: 'ca-app-pub-3940256099942544/1712485313'
      }
    },
    storageKey: 'puzzle10:ads'
  };
});
