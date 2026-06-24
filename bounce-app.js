(function () {
  // bounce-app.js — behavior for bounce-app.html
  'use strict';

  // Expose these for compatibility with inline attributes in the HTML
  window.hideSplash = hideSplash;
  window.showScreen = showScreen;

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    wireNavItems();
    wireToggles();
    wireCopyReferral();
    wirePlanToggle();
    wireFilterPills();
    wireCoolOpts();
    wireShareButtons();
    animateChartBars();

    // hide splash automatically after a short delay for demo purposes
    setTimeout(() => {
      const splash = document.getElementById('splash');
      if (splash && !splash.classList.contains('hide')) {
        // keep visible until user clicks, but uncomment to auto-hide:
        // hideSplash();
      }
    }, 1200);
  }

  function hideSplash() {
    const splash = document.getElementById('splash');
    if (!splash) return;
    splash.classList.add('hide');
  }

  function showScreen(id) {
    // HTML uses ids like "s-home", "s-controls", etc. Caller passes names like 'controls'
    const targetId = id.startsWith('s-') ? id : 's-' + id;
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.remove('active'));
    const target = document.getElementById(targetId) || document.querySelector(`#${targetId}`);
    if (target) target.classList.add('active');

    // update nav active state if nav items have data-target attributes
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      const t = item.getAttribute('data-target') || item.getAttribute('data-screen');
      if (t) {
        item.classList.toggle('active', (t === id || t === targetId));
      }
    });

    // scroll top when switching screens
    if (target) target.scrollTop = 0;
  }

  function wireNavItems() {
    document.querySelectorAll('.nav-item[data-target], .nav-item[data-screen]').forEach(item => {
      const target = item.getAttribute('data-target') || item.getAttribute('data-screen');
      item.addEventListener('click', () => showScreen(target));
    });

    // Also wire elements that use onclick="showScreen('...')" but don't have data attributes
    document.querySelectorAll('[onclick^="showScreen("]').forEach(el => {
      // do nothing here to avoid double-binding since inline onclick already calls it
    });
  }

  function wireToggles() {
    // Toggle rows toggle the child .toggle element
    document.querySelectorAll('.toggle-row').forEach(row => {
      row.addEventListener('click', (e) => {
        // If the click originated from an interactive control (like a button), ignore
        const toggle = row.querySelector('.toggle');
        if (!toggle) return;
        toggle.classList.toggle('on');
      });
    });

    // Allow clicking directly on .toggle to flip
    document.querySelectorAll('.toggle').forEach(t => {
      t.addEventListener('click', (e) => {
        e.stopPropagation();
        t.classList.toggle('on');
      });
    });
  }

  function wireCopyReferral() {
    const copyBtn = document.querySelector('.copy-btn');
    const codeEl = document.querySelector('.referral-code');
    if (!copyBtn || !codeEl) return;

    copyBtn.addEventListener('click', async () => {
      const text = codeEl.textContent.trim();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          // fallback
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        copyBtn.classList.add('copied');
        copyBtn.textContent = 'Copied';
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyBtn.textContent = 'Copy';
        }, 1500);
      } catch (err) {
        console.warn('copy failed', err);
      }
    });
  }

  function wirePlanToggle() {
    document.querySelectorAll('.plan-toggle-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        opt.parentElement.querySelectorAll('.plan-toggle-opt').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
      });
    });
  }

  function wireFilterPills() {
    document.querySelectorAll('.filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        pill.classList.toggle('active');
      });
    });
  }

  function wireCoolOpts() {
    document.querySelectorAll('.cool-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        // act like radio within the container
        const parent = opt.parentElement;
        if (!parent) return;
        parent.querySelectorAll('.cool-opt').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
      });
    });
  }

  function wireShareButtons() {
    document.querySelectorAll('.share-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const shareText = document.title + ' — ' + (document.querySelector('.referral-code')?.textContent || '');
        const url = location.href;
        if (navigator.share) {
          try { await navigator.share({ title: document.title, text: shareText, url }); }
          catch (e) { console.warn('share canceled', e); }
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          try { await navigator.clipboard.writeText(url); btn.textContent = 'Link copied'; setTimeout(() => btn.textContent = 'Share', 1200); }
          catch (e) { console.warn('copy failed', e); }
        } else {
          alert('Share not supported in this browser.');
        }
      });
    });
  }

  function animateChartBars() {
    // If chart bars have data-value attribute (0-100), animate their heights
    document.querySelectorAll('.chart-bar[data-value]').forEach(bar => {
      const v = parseFloat(bar.getAttribute('data-value')) || 0;
      const parentH = bar.parentElement ? bar.parentElement.clientHeight : 100;
      // animate using CSS height (percentage)
      requestAnimationFrame(() => {
        bar.style.height = Math.max(4, v) + '%';
      });
    });
  }

})();
