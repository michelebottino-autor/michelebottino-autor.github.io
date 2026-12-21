/* mb-menu-mobile: menu principale autore a scomparsa su smartphone.
   Si attiva solo dove esiste la navigazione r17; mai sotto /adc/.
   Senza JavaScript il menu resta la griglia attuale. */
(function () {
  'use strict';
  if (/^\/adc(?:\/|$)/.test(location.pathname)) return;
  var CATENA = 'html.mb-r17-root body.mb-r17 :is(header.mb-r17-header,header.mb-r17-home-header) nav.mb-r17-nav';
  function init() {
    if (document.getElementById('mb-menu-mobile-style')) return;
    var navs = document.querySelectorAll(':is(header.mb-r17-header,header.mb-r17-home-header) nav.mb-r17-nav');
    if (!navs.length) return;
    var style = document.createElement('style');
    style.id = 'mb-menu-mobile-style';
    style.textContent =
      '.mb-menu-mobile-btn{display:none!important}' +
      '@media(max-width:760px){' +
      'body .mb-menu-mobile-btn{display:flex!important;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:8px 12px;border:1px solid #c8bfb2;border-radius:4px;background:transparent;color:inherit;font:600 .94rem/1.35 Georgia,serif;text-align:left;cursor:pointer;box-sizing:border-box}' +
      'body .mb-menu-mobile-btn:focus-visible{outline:2px solid currentColor;outline-offset:3px}' +
      'body .mb-menu-mobile-btn::after{content:"";width:24px;height:16px;background:repeating-linear-gradient(to bottom,currentColor 0 2px,transparent 2px 7px)}' +
      'body .mb-menu-mobile-btn[aria-expanded="true"]::after{background:repeating-linear-gradient(to bottom,#a12c23 0 2px,transparent 2px 7px)}' +
      CATENA + '.mb-menu-collapsed{display:none!important}' +
      CATENA + ':not(.mb-menu-collapsed){display:flex!important;flex-direction:column}' +
      '}';
    document.head.appendChild(style);
    var index = 0;
    navs.forEach(function (nav) {
      if (nav.dataset.mbMenuMobile) return;
      if (nav.querySelectorAll(':scope > a').length <= 5) return;
      nav.dataset.mbMenuMobile = '1';
      if (!nav.id) {
        do { nav.id = 'mb-menu-nav-' + (++index); } while (document.querySelectorAll('#' + nav.id).length > 1);
      }
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'mb-menu-mobile-btn';
      button.textContent = 'Menu';
      button.setAttribute('aria-controls', nav.id);
      var set = function (open) {
        button.setAttribute('aria-expanded', String(open));
        nav.classList.toggle('mb-menu-collapsed', !open);
      };
      button.addEventListener('click', function () { set(button.getAttribute('aria-expanded') !== 'true'); });
      nav.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && matchMedia('(max-width:760px)').matches && button.getAttribute('aria-expanded') === 'true') {
          e.preventDefault(); set(false); button.focus();
        }
      });
      button.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' && matchMedia('(max-width:760px)').matches) {
          e.preventDefault(); set(true);
          var first = nav.querySelector('a'); if (first) first.focus();
        }
      });
      nav.before(button);
      set(false);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
