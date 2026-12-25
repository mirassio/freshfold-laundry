// FreshFold demo site behaviour: mobile nav, price tabs, order form preview.
// DEMO: the form only shows a preview of the message. It sends nothing anywhere.
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
  }

  // Price tabs (WAI-ARIA tabs pattern). Without JS every table is shown.
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  if (tabs.length) {
    selectTab(tabs[0], false);
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });
  }

  // Order form → on-page preview (demo only)
  var form = document.getElementById('order-form');
  if (!form) return;
  var errorBox = document.getElementById('form-error');
  var dateInput = document.getElementById('date');
  // Local date, not UTC: in Kazakhstan (UTC+5) toISOString() still gives yesterday until 05:00.
  if (dateInput) {
    var now = new Date();
    dateInput.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  }

  function val(name) {
    var el = form.elements.namedItem(name);
    if (!el) return '';
    return el.type === 'checkbox' ? el.checked : el.value;
  }

  function clean(value) {
    return String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  }

  // Marks one field valid or invalid and shows its own error message (linked via aria-describedby).
  function check(el) {
    var ok = el.checkValidity() && (el.type === 'checkbox' || !el.required || clean(el.value) !== '');
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    var msg = document.getElementById(el.id + '-error');
    if (msg) msg.hidden = ok;
    return ok;
  }

  // Once a field has been flagged, re-check it as the user fixes it.
  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target);
  });
  form.addEventListener('change', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var invalid = [];
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.willValidate || el.tagName === 'BUTTON') return;
      if (!check(el)) invalid.push(el);
    });

    if (invalid.length) {
      // Summary near the button; each field also shows its own message.
      errorBox.textContent = form.dataset.error;
      errorBox.hidden = false;
      invalid[0].focus();
      return;
    }
    errorBox.hidden = true;

    // Message text comes from data attributes, so each language page builds its own message.
    var lines = [form.dataset.greeting];
    ['name', 'phone', 'address', 'service', 'speed', 'date', 'notes'].forEach(function (name) {
      var value = clean(val(name));
      if (value) lines.push(form.elements.namedItem(name).dataset.msg + ': ' + value);
    });

    var preview = document.getElementById('order-preview');
    document.getElementById('order-preview-text').textContent = lines.join('\n');
    preview.hidden = false;
    preview.scrollIntoView({ block: 'nearest' });
  });
})();
