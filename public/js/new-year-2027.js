(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__aprNy2027Loaded) return;
  window.__aprNy2027Loaded = true;

  // Auto-expire automatically after 15 January 2027 (23:59:59 IST)
  var EXPIRY_AT_MS = Date.parse('2027-01-15T23:59:59+05:30');
  var DURATION_MS = 5000;
  var STORAGE_KEY = 'apr_ny2027_wish_seen';
  var BANNER_PNG = '/images/happy-new-year-2027.png';
  var FLARE_PNG = '/images/new-year-flare.png';

  function getNowMs() {
    try {
      var override = window.localStorage && window.localStorage.getItem('__apr_ny2027_test_now');
      if (override) {
        var parsed = Date.parse(override);
        if (Number.isFinite(parsed)) return parsed;
      }
    } catch (e) {}
    return Date.now();
  }

  // Stop immediately after 15 Jan 2027 or on private /admin routes
  if (getNowMs() > EXPIRY_AT_MS) return;
  if (window.location && window.location.pathname && window.location.pathname.indexOf('/admin') === 0) return;

  try {
    if (window.sessionStorage && window.sessionStorage.getItem(STORAGE_KEY) === '1') return;
  } catch (e) {}

  function injectStyles() {
    if (document.getElementById('apr-ny2027-style')) return;
    var css = [
      '#apr-ny2027-overlay{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,27,48,0.74);backdrop-filter:blur(4px);opacity:0;transition:opacity 0.28s ease;overflow:hidden}',
      '#apr-ny2027-overlay.is-visible{opacity:1}',
      '#apr-ny2027-overlay.is-closing{opacity:0;pointer-events:none}',
      '.apr-ny-flares{position:absolute;inset:0;pointer-events:none;overflow:hidden}',
      '.apr-ny-flare{position:absolute;pointer-events:none;user-select:none;-webkit-user-drag:none;opacity:0;will-change:transform,opacity}',
      '@keyframes aprNyFlareFloat{0%{opacity:0;transform:translate3d(0,22px,0) scale(0.35) rotate(0deg)}18%{opacity:0.95;transform:translate3d(0,0,0) scale(1.05) rotate(45deg)}55%{opacity:0.85;transform:translate3d(0,-14px,0) scale(0.88) rotate(120deg)}85%{opacity:0.65;transform:translate3d(0,-24px,0) scale(1.0) rotate(170deg)}100%{opacity:0;transform:translate3d(0,-34px,0) scale(0.5) rotate(210deg)}}',
      '@keyframes aprNyCornerPulse{0%{opacity:0;transform:scale(0.45) rotate(0deg)}20%{opacity:0.98;transform:scale(1.1) rotate(35deg)}50%{opacity:0.88;transform:scale(0.95) rotate(90deg)}80%{opacity:0.95;transform:scale(1.06) rotate(145deg)}100%{opacity:0;transform:scale(0.6) rotate(180deg)}}',
      '.apr-ny-flare.particle{animation:aprNyFlareFloat 2.8s ease-in-out infinite}',
      '.apr-ny-flare.corner{width:96px;height:96px;z-index:3;animation:aprNyCornerPulse 5s ease-in-out forwards}',
      '.apr-ny-card{position:relative;width:min(520px,92vw);background:linear-gradient(165deg,#FFFFFF 0%,#F4F8FB 100%);border:2px solid rgba(255,215,115,0.85);border-radius:14px;box-shadow:0 22px 54px rgba(8,24,44,0.48),0 0 36px rgba(255,205,86,0.24);overflow:visible;transform:scale(0.92) translateY(10px);transition:transform 0.3s cubic-bezier(0.22,1,0.36,1)}',
      '#apr-ny2027-overlay.is-visible .apr-ny-card{transform:scale(1) translateY(0)}',
      '.apr-ny-close{position:absolute;top:10px;right:10px;z-index:5;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,0.55);background:rgba(12,40,71,0.78);color:#FFFFFF;font-size:17px;font-weight:700;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background-color 0.15s ease}',
      '.apr-ny-close:hover{background:#0C2847}',
      '.apr-ny-media{border-radius:12px 12px 0 0;overflow:hidden;background:#0C2847;aspect-ratio:760 / 428}',
      '.apr-ny-media img{width:100%;height:100%;object-fit:cover;display:block}',
      '.apr-ny-body{padding:16px 20px 14px;text-align:center}',
      '.apr-ny-badge{display:inline-block;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#0D5E63;background:#E6F4F4;border:1px solid #B6DFE0;padding:3px 10px;border-radius:999px;margin-bottom:8px}',
      '.apr-ny-title{margin:0 0 6px;color:#123B68;font-size:clamp(1.12rem,2.6vw,1.42rem);font-weight:700;line-height:1.3}',
      '.apr-ny-sub{margin:0 0 12px;color:#475569;font-size:13.5px;line-height:1.5}',
      '.apr-ny-timer-row{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;color:#526377;margin-bottom:6px;font-weight:600}',
      '.apr-ny-bar-wrap{width:100%;height:5px;background:#DCE7F2;border-radius:999px;overflow:hidden}',
      '.apr-ny-bar-fill{width:100%;height:100%;background:linear-gradient(90deg,#123B68 0%,#2785A8 50%,#168C91 100%);transform-origin:left center;transition:width 5s linear}',
      '@media (max-width:480px){.apr-ny-flare.corner{width:70px;height:70px}.apr-ny-body{padding:14px 14px 12px}}',
      '@media (prefers-reduced-motion:reduce){.apr-ny-flare.particle,.apr-ny-flare.corner{animation:none !important;opacity:0.85}}'
    ].join('\n');
    var style = document.createElement('style');
    style.id = 'apr-ny2027-style';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function showPopup() {
    if (document.getElementById('apr-ny2027-overlay')) return;
    injectStyles();

    try {
      if (window.sessionStorage) window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {}

    var overlay = document.createElement('div');
    overlay.id = 'apr-ny2027-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'apr-ny2027-heading');

    // Floating celebration flare PNG container
    var flaresLayer = document.createElement('div');
    flaresLayer.className = 'apr-ny-flares';
    flaresLayer.setAttribute('aria-hidden', 'true');
    var flareCoords = [
      { top: '8%', left: '8%', size: 84, delay: '0s' },
      { top: '12%', left: '82%', size: 92, delay: '0.25s' },
      { top: '24%', left: '18%', size: 62, delay: '0.55s' },
      { top: '20%', left: '72%', size: 68, delay: '0.15s' },
      { top: '44%', left: '5%', size: 74, delay: '0.4s' },
      { top: '48%', left: '88%', size: 76, delay: '0.7s' },
      { top: '74%', left: '10%', size: 88, delay: '0.2s' },
      { top: '78%', left: '82%', size: 86, delay: '0.45s' },
      { top: '86%', left: '34%', size: 58, delay: '0.6s' },
      { top: '84%', left: '62%', size: 64, delay: '0.1s' }
    ];
    for (var i = 0; i < flareCoords.length; i++) {
      var cfg = flareCoords[i];
      var fImg = document.createElement('img');
      fImg.src = FLARE_PNG;
      fImg.alt = '';
      fImg.className = 'apr-ny-flare particle';
      fImg.style.top = cfg.top;
      fImg.style.left = cfg.left;
      fImg.style.width = cfg.size + 'px';
      fImg.style.height = cfg.size + 'px';
      fImg.style.animationDelay = cfg.delay;
      flaresLayer.appendChild(fImg);
    }
    overlay.appendChild(flaresLayer);

    // Card
    var card = document.createElement('div');
    card.className = 'apr-ny-card';

    // Corner burst PNG flares pinned to the greeting card
    var cornerPositions = [
      { top: '-38px', left: '-38px', delay: '0s' },
      { top: '-38px', right: '-38px', delay: '0.18s' },
      { bottom: '-34px', left: '-34px', delay: '0.32s' },
      { bottom: '-34px', right: '-34px', delay: '0.12s' }
    ];
    for (var j = 0; j < cornerPositions.length; j++) {
      var cPos = cornerPositions[j];
      var cImg = document.createElement('img');
      cImg.src = FLARE_PNG;
      cImg.alt = '';
      cImg.setAttribute('aria-hidden', 'true');
      cImg.className = 'apr-ny-flare corner';
      if (cPos.top) cImg.style.top = cPos.top;
      if (cPos.bottom) cImg.style.bottom = cPos.bottom;
      if (cPos.left) cImg.style.left = cPos.left;
      if (cPos.right) cImg.style.right = cPos.right;
      cImg.style.animationDelay = cPos.delay;
      card.appendChild(cImg);
    }

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'apr-ny-close';
    closeBtn.setAttribute('aria-label', 'Close Happy New Year greeting');
    closeBtn.textContent = '✕';
    card.appendChild(closeBtn);

    var media = document.createElement('div');
    media.className = 'apr-ny-media';
    var banner = document.createElement('img');
    banner.src = BANNER_PNG;
    banner.alt = 'Happy New Year 2027 wishes from APR GROUP Bhadohi';
    banner.width = 760;
    banner.height = 428;
    media.appendChild(banner);
    card.appendChild(media);

    var body = document.createElement('div');
    body.className = 'apr-ny-body';

    var badge = document.createElement('span');
    badge.className = 'apr-ny-badge';
    badge.textContent = 'APR GROUP · BHADOHI';
    body.appendChild(badge);

    var heading = document.createElement('h2');
    heading.id = 'apr-ny2027-heading';
    heading.className = 'apr-ny-title';
    heading.textContent = 'नव वर्ष 2027 की हार्दिक शुभकामनाएँ!';
    body.appendChild(heading);

    var sub = document.createElement('p');
    sub.className = 'apr-ny-sub';
    sub.textContent = 'Wishing you and your family happiness, prosperity & a dream residential plot in Bhadohi this New Year.';
    body.appendChild(sub);

    var timerRow = document.createElement('div');
    timerRow.className = 'apr-ny-timer-row';
    var brandNote = document.createElement('span');
    brandNote.textContent = 'Happy New Year 2027';
    var countdownLabel = document.createElement('span');
    countdownLabel.id = 'apr-ny2027-countdown';
    countdownLabel.textContent = 'Auto-closes in 5s';
    timerRow.appendChild(brandNote);
    timerRow.appendChild(countdownLabel);
    body.appendChild(timerRow);

    var barWrap = document.createElement('div');
    barWrap.className = 'apr-ny-bar-wrap';
    var barFill = document.createElement('div');
    barFill.className = 'apr-ny-bar-fill';
    barWrap.appendChild(barFill);
    body.appendChild(barWrap);

    card.appendChild(body);
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    var closed = false;
    var autoTimer = null;
    var tickTimer = null;
    var started = false;

    function closePopup() {
      if (closed) return;
      closed = true;
      if (autoTimer) clearTimeout(autoTimer);
      if (tickTimer) clearInterval(tickTimer);
      document.removeEventListener('keydown', onKey);
      overlay.classList.remove('is-visible');
      overlay.classList.add('is-closing');
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 280);
    }

    function onKey(ev) {
      if (ev.key === 'Escape') closePopup();
    }

    function startCountdown() {
      if (started || closed) return;
      started = true;
      var startAt = Date.now();
      requestAnimationFrame(function () {
        barFill.style.width = '0%';
      });
      tickTimer = setInterval(function () {
        var remaining = Math.max(0, Math.ceil((DURATION_MS - (Date.now() - startAt)) / 1000));
        countdownLabel.textContent = remaining > 0 ? 'Auto-closes in ' + remaining + 's' : 'Closing...';
      }, 250);
      autoTimer = setTimeout(closePopup, DURATION_MS);
    }

    closeBtn.addEventListener('click', closePopup);
    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) closePopup();
    });
    document.addEventListener('keydown', onKey);

    requestAnimationFrame(function () {
      overlay.classList.add('is-visible');
    });

    if (banner.complete) {
      startCountdown();
    } else {
      banner.addEventListener('load', startCountdown, { once: true });
      banner.addEventListener('error', startCountdown, { once: true });
      setTimeout(startCountdown, 600);
    }
  }

  function schedulePopup() {
    setTimeout(showPopup, 220);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedulePopup, { once: true });
  } else {
    schedulePopup();
  }
})();
