/* Locked loss-screen & heart-refill continuation flow (Claire 2027-01-01 P0 lock).
 * Add-only lock: never remove or loosen without Claire's explicit words.
 * - Activating ANY heart source (15m, 30m gift, ad, $0.99, coins, friend heart) immediately
 *   leaves the fail/heart modal and restarts/enters the level when playable.
 * - Closing an out-of-hearts modal via X from a failed round exits cleanly to Home
 *   (never strands on a dead board and never loops back to the fail screen).
 */
(function (root) {
  'use strict';

  function continueIfPlayable(api, closeModalFn, afterFn, fallbackReopenFn) {
    if (api && api.canPlay && api.canPlay()) {
      if (closeModalFn) closeModalFn();
      if (afterFn) {
        afterFn();
        return true;
      }
    }
    if (fallbackReopenFn) fallbackReopenFn();
    return false;
  }

  function renderFreeCardsHtml(api) {
    if (!api) return '';
    var html = '';
    if (api.renderDailyFree15Html) html += api.renderDailyFree15Html();
    if (api.dailyFree30Used && !api.dailyFree30Used()) {
      var lang = (root.I18n && root.I18n.lang) ? root.I18n.lang() : 'zh-TW';
      var t30 = {
        'zh-TW': ['今日贈送 30 分鐘無限愛心', '點擊立刻啟用並繼續闖關', '啟用'],
        'zh-CN': ['今日赠送 30 分钟无限爱心', '点击立刻启用并继续闯关', '启用'],
        en: ['Today\'s Free 30m Unlimited Hearts', 'Tap to activate and keep playing', 'Activate'],
        ja: ['本日の無料30分無限ハート', 'タップしてすぐに再開', '有効にする'],
        ko: ['오늘의 무료 30분 무한 하트', '탭해서 바로 이어하기', '사용']
      }[lang] || ['今日贈送 30 分鐘無限愛心', '點擊立刻啟用並繼續闖關', '啟用'];
      var ico = (root.HamsterV25 && root.HamsterV25.infHeartHtml) ? root.HamsterV25.infHeartHtml(36) : '∞';
      html += '<div class="ham-dfh-card is-gift30" id="ham-dfh30-card">' +
        '<div class="ham-dfh-ico">' + ico + '<em>30m</em></div>' +
        '<div class="ham-dfh-txt"><b>' + t30[0] + '</b><small>' + t30[1] + '</small></div>' +
        '<button type="button" class="ham-dfh-btn" id="ham-dfh30-go">' + t30[2] + '</button>' +
      '</div>';
    }
    return html;
  }

  function bindFreeCards(rootEl, api, closeModalFn, afterFn, reopenFn) {
    if (!rootEl || !api) return;
    var dfh = rootEl.querySelector('#ham-dfh-go');
    if (dfh && api.claimDailyFree15) {
      dfh.onclick = function () {
        if (api.claimDailyFree15(function () {
          continueIfPlayable(api, closeModalFn, afterFn, reopenFn);
        })) return;
      };
    }
    var dfh30 = rootEl.querySelector('#ham-dfh30-go');
    if (dfh30 && api.activateDailyFree30) {
      dfh30.onclick = function () {
        if (api.activateDailyFree30(function () {
          continueIfPlayable(api, closeModalFn, afterFn, reopenFn);
        })) return;
      };
    }
  }

  function wireDismissExit(hostEl, onDismissFn) {
    if (!hostEl || !onDismissFn) return;
    var xBtn = hostEl.querySelector('.ham-pop-x');
    if (xBtn) {
      xBtn.onclick = function () { onDismissFn(); };
    }
  }

  root.HamsterLossHeartFlow = {
    continueIfPlayable: continueIfPlayable,
    renderFreeCardsHtml: renderFreeCardsHtml,
    bindFreeCards: bindFreeCards,
    wireDismissExit: wireDismissExit
  };
})(typeof window !== 'undefined' ? window : globalThis);
