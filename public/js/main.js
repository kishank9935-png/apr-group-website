(function () {
  var P = [
    { n: 'Rajpura Phase 1', r: 2500, u: '/projects/rajpura-phase-1/' },
    { n: 'Kansraipur Bhadohi', r: 2300, u: '/projects/kanshraipur/' },
    { n: 'Ugapur Bhadohi', r: 1300, u: '/projects/ugapur-bhadohi/' },
    { n: 'Chauri Bazar', r: 1300, u: '/projects/chauri-bazar/' },
    { n: 'Gosai Bazar Gyanpur', r: 951, u: '/projects/gosai-bazar-gyanpur/' },
    { n: 'Parjapatpur Bhadohi', r: 1200, u: '/projects/parjapatpur-bhadohi/' }
  ];

  var S = [500, 600, 800, 1000, 1200, 1500, 1800, 2000, 2400, 3000];
  var B = [3, 5, 7, 10, 15, 20, 30, 50];
  var WA = 'https://wa.me/916392199296';

  var $ = function (id) {
    return document.getElementById(id);
  };

  var M = function (n) {
    return '₹' + Math.round(n).toLocaleString('en-IN');
  };

  function opt(id, v, t) {
    var s = $(id);
    if (!s) return;
    var o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    s.appendChild(o);
  }

  P.forEach(function (p, i) {
    opt('loc', i, p.n + ' (' + M(p.r) + ' / Sq. Ft.)');
    opt('fproj', p.n, p.n);
    opt('bk-proj', p.n, p.n);
  });

  S.forEach(function (s) {
    opt('size', s, s + ' Sq. Ft.');
    opt('psize', s, s + ' Sq. Ft.');
    opt('bk-size', s + ' Sq. Ft.', s + ' Sq. Ft.');
  });

  B.forEach(function (b) {
    opt('b1', b * 100000, 'Up to ₹' + b + ' Lakh');
    opt('b2', b * 100000, '₹' + b + ' Lakh');
  });

  if ($('yr')) {
    $('yr').textContent = new Date().getFullYear();
  }

  // Mobile Navigation & Projects Dropdown
  var nav = $('nav');
  var bg = $('bg');
  var pm = $('pm');

  if (bg && nav) {
    bg.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      bg.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', function (e) {
      if (
        window.innerWidth <= 1240 &&
        nav.classList.contains('open') &&
        !nav.contains(e.target) &&
        !bg.contains(e.target)
      ) {
        nav.classList.remove('open');
        bg.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (pm && pm.firstElementChild) {
    pm.firstElementChild.addEventListener('click', function (e) {
      if (window.innerWidth <= 1240 && !pm.classList.contains('open')) {
        e.preventDefault();
        pm.classList.add('open');
      }
    });
  }

  // Smooth Scroll
  document.querySelectorAll('[data-go]').forEach(function (b) {
    b.addEventListener('click', function () {
      var target = $(b.dataset.go);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Project Image Sliders
  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    var track = slider.querySelector('.proj-track');
    var slides = track ? Array.prototype.slice.call(track.children) : [];
    if (!track || slides.length <= 1) return;

    var dots = slider.querySelectorAll('.proj-dot');
    var prev = slider.querySelector('.proj-nav.prev');
    var next = slider.querySelector('.proj-nav.next');
    var capWrap = slider.parentElement ? slider.parentElement.querySelector('.frame-caption') : null;
    var capTitle = capWrap ? capWrap.querySelector('[data-cap-title]') : null;
    var capSub = capWrap ? capWrap.querySelector('[data-cap-sub]') : null;
    var capRate = capWrap ? capWrap.querySelector('[data-cap-rate]') : null;
    var cur = 0;
    var timer = null;

    function go(i) {
      cur = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + cur * 100 + '%)';
      dots.forEach(function (d, idx) {
        d.classList.toggle('on', idx === cur);
      });
      var node = slides[cur];
      var img = node && node.tagName === 'IMG' ? node : (node ? node.querySelector('img') : null);
      if (img && capTitle && img.dataset.title) capTitle.textContent = img.dataset.title;
      if (img && capSub && img.dataset.sub) capSub.textContent = img.dataset.sub;
      if (img && capRate && img.dataset.rate) capRate.textContent = img.dataset.rate;
    }

    function start() {
      stop();
      timer = setInterval(function () {
        go(cur + 1);
      }, 3400);
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    if (prev) {
      prev.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        go(cur - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        go(cur + 1);
        start();
      });
    }

    dots.forEach(function (d, idx) {
      d.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        go(idx);
        start();
      });
    });

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    start();
  });

  // Plot Price Calculator
  var res = $('res');
  function card(label, val) {
    return '<div class="rc"><small>' + label + '</small><strong>' + val + '</strong></div>';
  }

  function showCalcError(msg) {
    if (!res) return;
    res.innerHTML = '<div class="bk-msg err" role="alert" style="display:block;margin:0">' + escHtml(msg) + '</div>';
    res.style.display = 'block';
  }

  if ($('size') && $('size-custom')) {
    $('size').addEventListener('change', function () {
      if ($('size').value) $('size-custom').value = '';
    });
    $('size-custom').addEventListener('input', function () {
      if ($('size-custom').value) $('size').value = '';
    });
  }
  if ($('b1') && $('b1-custom')) {
    $('b1').addEventListener('change', function () {
      if ($('b1').value) $('b1-custom').value = '';
    });
    $('b1-custom').addEventListener('input', function () {
      if ($('b1-custom').value) $('b1').value = '';
    });
  }
  if ($('b2') && $('b2-custom')) {
    $('b2').addEventListener('change', function () {
      if ($('b2').value) $('b2-custom').value = '';
    });
    $('b2-custom').addEventListener('input', function () {
      if ($('b2-custom').value) $('b2').value = '';
    });
  }

  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (x) {
        x.classList.remove('on');
      });
      t.classList.add('on');
      if ($('m-loc')) $('m-loc').style.display = t.dataset.m === 'loc' ? 'block' : 'none';
      if ($('m-bud')) $('m-bud').style.display = t.dataset.m === 'bud' ? 'block' : 'none';
      if (res) res.style.display = 'none';
    });
  });

  if ($('c1')) {
    $('c1').addEventListener('click', function () {
      var i = $('loc').value;
      var customSize = $('size-custom') ? +$('size-custom').value : 0;
      var s = customSize > 0 ? Math.round(customSize) : +$('size').value;
      var customBudget = $('b1-custom') ? +$('b1-custom').value : 0;
      var b = customBudget > 0 ? customBudget : +$('b1').value;
      if (i === '' || !s || s < 100 || !b || b < 100000) {
        showCalcError('Please select a project location, enter or select a valid plot size (minimum 100 sq. ft.), and choose or enter your budget.');
        return;
      }
      var p = P[i];
      var total = s * p.r;
      res.innerHTML =
        '<h3>Your Plot Price Estimate</h3>' +
        '<div class="rg">' +
        card('Selected Project', p.n) +
        card('Selected Plot Area', s.toLocaleString('en-IN') + ' Sq. Ft.') +
        card('Rate Per Sq. Ft.', M(p.r)) +
        card('Estimated Total Price', M(total)) +
        '</div>' +
        '<div class="res-actions">' +
        '<p style="margin:0;color:var(--navy);font-weight:600">' +
        (total <= b
          ? 'This plot fits within your selected budget of ' + M(b) + '.'
          : 'This plot exceeds your selected budget by ' + M(total - b) + '. Consider a smaller plot size or another location.') +
        '</p>' +
        '<button class="btn btn-primary" type="button" data-book-project="' + p.n + '" data-book-size="' + s + ' Sq. Ft.">BOOK NOW</button>' +
        '</div>';
      res.style.display = 'block';
    });
  }

  if ($('c1-reset')) {
    $('c1-reset').addEventListener('click', function () {
      if ($('loc')) $('loc').value = '';
      if ($('size')) $('size').value = '';
      if ($('size-custom')) $('size-custom').value = '';
      if ($('b1')) $('b1').value = '';
      if ($('b1-custom')) $('b1-custom').value = '';
      if (res) {
        res.innerHTML = '';
        res.style.display = 'none';
      }
    });
  }

  if ($('c2')) {
    $('c2').addEventListener('click', function () {
      var customB = $('b2-custom') ? +$('b2-custom').value : 0;
      var b = customB > 0 ? customB : +$('b2').value;
      if (!b || b < 100000) {
        showCalcError('Please select a preset budget or enter a custom budget (minimum ₹1,00,000).');
        return;
      }
      var html = '<h3>Estimated Plot Area Within ' + M(b) + '</h3><div class="rg">';
      P.forEach(function (p) {
        var area = Math.floor(b / p.r);
        html +=
          '<div class="rc"><small>' +
          p.n +
          ' (' +
          M(p.r) +
          ' / Sq. Ft.)</small><strong>Approximately ' +
          area.toLocaleString('en-IN') +
          ' Sq. Ft.</strong><br><a href="' +
          p.u +
          '">View Project Page</a></div>';
      });
      res.innerHTML =
        html +
        '</div><p style="margin:14px 0 0;font-size:13px">Estimated area equals your budget divided by the listed rate per square foot. Please confirm actual availability and final costs with APR Group.</p>';
      res.style.display = 'block';
    });
  }

  if ($('c2-reset')) {
    $('c2-reset').addEventListener('click', function () {
      if ($('b2')) $('b2').value = '';
      if ($('b2-custom')) $('b2-custom').value = '';
      if (res) {
        res.innerHTML = '';
        res.style.display = 'none';
      }
    });
  }

  if ($('psize') && $('psize-custom')) {
    $('psize').addEventListener('change', function () {
      if ($('psize').value) $('psize-custom').value = '';
    });
    $('psize-custom').addEventListener('input', function () {
      if ($('psize-custom').value) $('psize').value = '';
    });
  }

  if ($('pcalc')) {
    $('pcalc').addEventListener('click', function () {
      var customP = $('psize-custom') ? +$('psize-custom').value : 0;
      var s = customP > 0 ? Math.round(customP) : +$('psize').value;
      var r = +$('pcalc').dataset.rate;
      if (!s || s < 100) {
        $('pout').innerHTML = '<span style="color:#B91C1C;font-weight:600">Please choose a preset plot size or enter at least 100 sq. ft.</span>';
        return;
      }
      $('pout').innerHTML =
        'Estimated price for <b>' + s.toLocaleString('en-IN') + ' Sq. Ft.</b>: <b style="color:var(--teal);font-size:1.1rem">' + M(s * r) + '</b>';
    });
  }

  // Build Formatted Unicode WhatsApp Enquiry Message
  function buildWhatsAppEnquiry(fields) {
    var lines = [
      '🏡 NEW PROPERTY BOOKING ENQUIRY',
      '━━━━━━━━━━━━━━━━━━━━',
      '👤 CUSTOMER INFORMATION',
      '▪ Name: ' + fields.name,
      '▪ Mobile: ' + fields.phone,
      '📍 PROJECT INFORMATION',
      '▪ Project: ' + fields.project
    ];
    if (fields.plotSize) {
      lines.push('▪ Plot Requirement: ' + fields.plotSize);
    }
    if (fields.visitDate) {
      lines.push('▪ Preferred Visit: ' + fields.visitDate);
    }
    if (fields.message) {
      lines.push('💬 CUSTOMER MESSAGE');
      lines.push(fields.message);
    }
    lines.push('━━━━━━━━━━━━━━━━━━━━');
    lines.push('🏢 APR GROUP OF COMPANY PVT. LTD.');
    lines.push('📍 Bhadohi, Uttar Pradesh');
    lines.push('📞 6392199296');
    lines.push('🌐 https://aprgroupbhadohi.com/');
    lines.push('✨ Thank you for choosing APR Group!');
    lines.push('━━━━━━━━━━━━━━━━━━━━');
    return lines.join('\n');
  }

  function cleanDigits(phone) {
    return phone.replace(/\D/g, '');
  }

  function validateEnquiry(name, phone, project) {
    if (!name || name.length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    var digits = cleanDigits(phone);
    if (digits.length < 10 || digits.length > 13) {
      return 'Please enter a valid 10-digit mobile number.';
    }
    if (!project) {
      return 'Please select a residential plotting project.';
    }
    return '';
  }

  // Contact Us Page Enquiry Form
  var f = $('f');
  if (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('fn').value.trim();
      var phone = $('fp').value.trim();
      var proj = ($('fproj') && $('fproj').value) ? $('fproj').value : 'General Bhadohi Enquiry';
      var msg = $('fm') ? $('fm').value.trim() : '';
      var errEl = $('f-err');
      var okEl = $('f-ok');
      if (errEl) errEl.style.display = 'none';
      if (okEl) okEl.style.display = 'none';

      var err = validateEnquiry(name, phone, proj);
      if (err) {
        if (errEl) {
          errEl.textContent = err;
          errEl.style.display = 'block';
        } else {
          alert(err);
        }
        return;
      }

      var text = buildWhatsAppEnquiry({
        name: name,
        phone: phone,
        project: proj,
        plotSize: '',
        visitDate: '',
        message: msg
      });
      if (okEl) {
        okEl.textContent = 'Enquiry request prepared. Opening WhatsApp so you can send your details to APR Group.';
        okEl.style.display = 'block';
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'contact_form_submit', { form_source: 'contact_page', project_location: proj });
      }
      window.open(WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  // Booking Modal System
  var bkModal = $('bk-modal');
  var bkProj = $('bk-proj');
  var bkSize = $('bk-size');
  var bkForm = $('bk-form');
  var bkErr = $('bk-err');
  var bkOk = $('bk-ok');

  function openBooking(projectName, plotSize) {
    if (!bkModal) return;
    if (bkErr) bkErr.style.display = 'none';
    if (bkOk) bkOk.style.display = 'none';

    if (projectName && bkProj) {
      bkProj.value = projectName;
    }
    if (plotSize && bkSize) {
      bkSize.value = plotSize;
    }
    bkModal.classList.add('on');
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      if (bg) bg.setAttribute('aria-expanded', 'false');
    }
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-book-project], [data-book="open"]');
    if (!trigger) return;
    e.preventDefault();
    var projName = trigger.dataset.bookProject || '';
    var sz = trigger.dataset.bookSize || ($('psize') && $('psize').value ? $('psize').value + ' Sq. Ft.' : '');
    openBooking(projName, sz);
  });

  if ($('bk-close')) {
    $('bk-close').addEventListener('click', function () {
      bkModal.classList.remove('on');
    });
  }

  if (bkModal) {
    bkModal.addEventListener('click', function (e) {
      if (e.target === bkModal) bkModal.classList.remove('on');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && bkModal && bkModal.classList.contains('on')) {
      bkModal.classList.remove('on');
    }
  });

  if (bkForm) {
    bkForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (bkErr) bkErr.style.display = 'none';
      if (bkOk) bkOk.style.display = 'none';

      var name = $('bk-name').value.trim();
      var phone = $('bk-phone').value.trim();
      var proj = bkProj ? bkProj.value : '';
      var size = bkSize ? bkSize.value.trim() : '';
      var date = $('bk-date') ? $('bk-date').value.trim() : '';
      var msg = $('bk-note') ? $('bk-note').value.trim() : '';

      var err = validateEnquiry(name, phone, proj);
      if (err) {
        if (bkErr) {
          bkErr.textContent = err;
          bkErr.style.display = 'block';
        }
        return;
      }

      var waBody = buildWhatsAppEnquiry({
        name: name,
        phone: phone,
        project: proj,
        plotSize: size,
        visitDate: date,
        message: msg
      });

      if (bkOk) {
        bkOk.textContent = 'Enquiry request prepared for ' + proj + '. Opening WhatsApp to send your enquiry to APR Group (no plot is reserved until confirmed by our team).';
        bkOk.style.display = 'block';
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'contact_form_submit', { form_source: 'booking_modal', project_location: proj });
      }
      window.open(WA + '?text=' + encodeURIComponent(waBody), '_blank', 'noopener');
    });
  }

  // FAQ Accordion & Group Filters
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      var ico = btn.querySelector('.faq-ico');
      if (ico) ico.textContent = isOpen ? '−' : '+';
    });
  });

  // Filter Buttons (Projects, Gallery, FAQ groups)
  document.querySelectorAll('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var group = btn.dataset.group || 'filter';
      var val = btn.dataset.filter;
      document.querySelectorAll('[data-filter][data-group="' + group + '"]').forEach(function (b) {
        b.classList.remove('on');
      });
      btn.classList.add('on');
      var scope = btn.closest('section') || document;
      scope.querySelectorAll('[data-cat]').forEach(function (item) {
        var cats = (item.dataset.cat || '').split(',');
        var show = val === 'all' || cats.indexOf(val) !== -1;
        item.style.display = show ? '' : 'none';
      });
    });
  });

  // Lightbox Gallery
  var lb = $('lb');
  if (lb) {
    var lbImg = $('lb-img');
    var lbCap = $('lb-cap');
    var items = [];
    var idx = 0;

    function refreshItems() {
      items = Array.prototype.slice.call(document.querySelectorAll('.gal-item')).filter(function (el) {
        return el.style.display !== 'none';
      });
    }

    function openAt(i) {
      if (!items.length) return;
      idx = (i + items.length) % items.length;
      var item = items[idx];
      lbImg.src = item.getAttribute('href');
      lbImg.alt = item.dataset.caption || 'APR Group Site Photo';
      if (lbCap) lbCap.textContent = item.dataset.caption || '';
      lb.classList.add('on');
    }

    document.querySelectorAll('.gal-item').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        refreshItems();
        var i = items.indexOf(a);
        openAt(i >= 0 ? i : 0);
      });
    });

    if ($('lb-close')) $('lb-close').addEventListener('click', function () { lb.classList.remove('on'); });
    if ($('lb-prev')) $('lb-prev').addEventListener('click', function (e) { e.stopPropagation(); openAt(idx - 1); });
    if ($('lb-next')) $('lb-next').addEventListener('click', function (e) { e.stopPropagation(); openAt(idx + 1); });

    lb.addEventListener('click', function (e) {
      if (e.target === lb) lb.classList.remove('on');
    });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') lb.classList.remove('on');
      if (e.key === 'ArrowLeft') openAt(idx - 1);
      if (e.key === 'ArrowRight') openAt(idx + 1);
    });
  }

  // Google Reviews Live Sync, Horizontal Scroll & /reviews/ Page Filtering
  function escHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function starsHtml(count) {
    var s = Math.max(1, Math.min(5, Number(count) || 5));
    return '★★★★★'.slice(0, s);
  }

  function initials(name) {
    var parts = String(name || 'G').trim().split(/\s+/);
    return (parts[0][0] || 'G').toUpperCase() + (parts[1] ? parts[1][0].toUpperCase() : '');
  }

  function renderReviewCardHtml(r) {
    var avatar = r.photoUri
      ? '<span class="rev-avatar"><img src="' + escHtml(r.photoUri) + '" alt="' + escHtml(r.name) + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.textContent=\'' + escHtml(initials(r.name)) + '\'"></span>'
      : '<span class="rev-avatar" aria-hidden="true">' + escHtml(initials(r.name)) + '</span>';
    var metaLine = [r.meta || 'Google Reviewer', r.date || 'Google Maps'].filter(Boolean).join(' · ');
    return (
      '<article class="rev-card" data-stars="' + Number(r.stars || 5) + '">' +
      '<div class="rev-top">' +
      '<div class="rev-author">' + avatar +
      '<div><div class="rev-name">' + escHtml(r.name) + '</div><div class="rev-meta">' + escHtml(metaLine) + '</div></div></div>' +
      '<span class="rev-stars" aria-label="' + Number(r.stars || 5) + ' stars" style="font-size:14px">' + starsHtml(r.stars) + '</span>' +
      '</div>' +
      '<p>' + escHtml(r.text) + '</p>' +
      '</article>'
    );
  }

  var revTrack = $('rev-track');
  var revAll = $('reviews-all');
  var statGoogleRating = $('stat-google-rating');

  if ($('rev-prev') && revTrack) {
    $('rev-prev').addEventListener('click', function () {
      revTrack.scrollBy({ left: -360, behavior: 'smooth' });
    });
  }
  if ($('rev-next') && revTrack) {
    $('rev-next').addEventListener('click', function () {
      revTrack.scrollBy({ left: 360, behavior: 'smooth' });
    });
  }

  if (statGoogleRating || revTrack || revAll) {
    var syncedReviews = [];
    var currentStarFilter = 'all';
    var currentSort = 'newest';

    function renderAllPageReviews() {
      if (!revAll) return;
      var list = syncedReviews.slice();
      if (currentStarFilter !== 'all') {
        var targetStar = Number(currentStarFilter);
        list = list.filter(function (r) { return Number(r.stars) === targetStar; });
      }
      if (currentSort === 'highest') {
        list.sort(function (a, b) { return Number(b.stars) - Number(a.stars); });
      } else if (currentSort === 'oldest') {
        list.reverse();
      }
      revAll.innerHTML = list.length
        ? list.map(renderReviewCardHtml).join('')
        : '<p class="lead">No customer reviews match the selected rating filter yet.</p>';
    }

    document.querySelectorAll('[data-rev-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-rev-filter]').forEach(function (b) { b.classList.remove('on'); });
        btn.classList.add('on');
        currentStarFilter = btn.dataset.revFilter || 'all';
        renderAllPageReviews();
      });
    });

    if ($('rev-sort')) {
      $('rev-sort').addEventListener('change', function () {
        currentSort = $('rev-sort').value || 'newest';
        renderAllPageReviews();
      });
    }

    fetch('/api/reviews', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        var ratingNum = Number(data.rating);
        var totalNum = Number(data.totalReviews);
        if (Number.isFinite(ratingNum) && Number.isFinite(totalNum)) {
          var ratingStr = ratingNum.toFixed(1);
          if (statGoogleRating) {
            statGoogleRating.textContent = ratingStr + ' ★ (' + totalNum + ')';
          }
          if ($('rev-rating-val')) {
            $('rev-rating-val').textContent = ratingStr + ' / 5.0';
          }
          if ($('rev-count-val')) {
            $('rev-count-val').textContent = totalNum + ' Google Reviews';
          }
          if ($('rev-summary-stars')) {
            var filled = Math.max(1, Math.min(5, Math.round(ratingNum)));
            $('rev-summary-stars').textContent = '★★★★★'.slice(0, filled) + '☆☆☆☆☆'.slice(0, 5 - filled);
            $('rev-summary-stars').setAttribute('aria-label', ratingStr + ' out of 5 stars');
          }
        }
        if ($('rev-sync-status')) {
          var modeLabel = data.syncMode === 'google-places-api-live' ? 'Live Google Sync Active' : 'Verified Google Profile';
          var dt = data.syncedAt ? new Date(data.syncedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
          $('rev-sync-status').innerHTML = '<span class="rev-dot" aria-hidden="true"></span><span>' + escHtml(modeLabel) + (dt ? ' · Synced ' + escHtml(dt) : '') + '</span>';
        }
        if (Array.isArray(data.reviews) && data.reviews.length) {
          syncedReviews = data.reviews;
          if (revTrack) revTrack.innerHTML = data.reviews.map(renderReviewCardHtml).join('');
          if (revAll) renderAllPageReviews();
        }
      })
      .catch(function () {});
  }
})();
