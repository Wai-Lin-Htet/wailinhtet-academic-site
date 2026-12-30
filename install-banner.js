/* SrWL Learning — PWA install banner
   Dismissible. Hidden when already installed (standalone) or dismissed.
   iOS Safari: shows Share -> Add to Home Screen instructions.
   Android/Chrome: captures beforeinstallprompt and shows an Install button.
   Other browsers: hidden. No external dependencies. */
(function () {
  'use strict';

  var STORAGE_KEY = 'srwl-install-dismissed';

  function isStandalone() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function isDismissed() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch (e) { /* storage unavailable; banner just closes for this view */ }
    var el = document.getElementById('srwl-install-banner');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function isIOS() {
    var ua = window.navigator.userAgent || '';
    // iPhone/iPad/iPod, plus iPadOS 13+ which reports as Mac with touch.
    return /iPhone|iPad|iPod/i.test(ua) ||
      (/Macintosh/i.test(ua) && 'ontouchend' in document);
  }

  function isIOSSafari() {
    if (!isIOS()) return false;
    var ua = window.navigator.userAgent || '';
    // Exclude in-app/other iOS browsers that cannot Add to Home Screen the same way.
    return /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/i.test(ua);
  }

  var deferredPrompt = null;

  function buildBanner(mode) {
    if (document.getElementById('srwl-install-banner')) return;

    var banner = document.createElement('div');
    banner.id = 'srwl-install-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Install SrWL Learning app');
    banner.style.cssText = [
      'position:fixed', 'left:12px', 'right:12px', 'bottom:12px', 'z-index:9999',
      'max-width:520px', 'margin:0 auto', 'box-sizing:border-box',
      'background:#172B63', 'color:#ffffff', 'border-radius:14px',
      'padding:14px 16px', 'box-shadow:0 8px 28px rgba(0,0,0,0.35)',
      'font-family:Arial, Helvetica, sans-serif', 'font-size:15px', 'line-height:1.45',
      'display:flex', 'align-items:center', 'gap:12px'
    ].join(';');

    var text = document.createElement('div');
    text.style.cssText = 'flex:1 1 auto;min-width:0';

    var title = document.createElement('div');
    title.textContent = 'Install SrWL Learning app';
    title.style.cssText = 'font-weight:bold;color:#FFD54F;margin-bottom:2px';
    text.appendChild(title);

    var detail = document.createElement('div');
    if (mode === 'ios') {
      detail.textContent = 'Tap Share, then "Add to Home Screen".';
    } else {
      detail.textContent = 'Add SrWL to your home screen for quick access.';
    }
    text.appendChild(detail);
    banner.appendChild(text);

    if (mode === 'prompt') {
      var installBtn = document.createElement('button');
      installBtn.type = 'button';
      installBtn.textContent = 'Install';
      installBtn.style.cssText = [
        'flex:0 0 auto', 'background:#FFD54F', 'color:#172B63', 'border:0',
        'border-radius:10px', 'padding:10px 16px', 'font-family:inherit',
        'font-size:15px', 'font-weight:bold', 'cursor:pointer'
      ].join(';');
      installBtn.addEventListener('click', function () {
        if (!deferredPrompt) { dismiss(); return; }
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () {
          deferredPrompt = null;
          dismiss();
        }).catch(function () {
          deferredPrompt = null;
          dismiss();
        });
      });
      banner.appendChild(installBtn);
    }

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '\u00D7';
    closeBtn.setAttribute('aria-label', 'Dismiss');
    closeBtn.style.cssText = [
      'flex:0 0 auto', 'background:transparent', 'color:#ffffff', 'border:0',
      'font-size:22px', 'line-height:1', 'padding:6px 4px', 'cursor:pointer',
      'font-family:inherit'
    ].join(';');
    closeBtn.addEventListener('click', dismiss);
    banner.appendChild(closeBtn);

    document.body.appendChild(banner);
  }

  function init() {
    if (isStandalone() || isDismissed()) return;
    if (isIOSSafari()) {
      buildBanner('ios');
    }
    // Android/Chrome path is driven by beforeinstallprompt below;
    // all other browsers stay hidden.
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    if (!isStandalone() && !isDismissed()) {
      buildBanner('prompt');
    }
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    dismiss();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
