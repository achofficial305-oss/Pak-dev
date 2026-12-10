(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');
  if (/[?&]review\b/.test(location.search)) d.body.classList.add('review');

  /* mobile menu */
  var burger = d.querySelector('.burger'), nav = d.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    d.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger && nav) {
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); }
    });
    matchMedia('(min-width:992px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* scroll reveal (respects reduced motion) */
  var items = [].slice.call(d.querySelectorAll('.rv'));
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    items.forEach(function (el) {
      var i = [].indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--i', Math.min(i, 5));
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* WhatsApp button: step aside while the contact form or footer is on screen so it never covers them */
  var fab = d.querySelector('.fab'), zones = [d.getElementById('contact'), d.querySelector('.ft'), d.querySelector('.hero'), d.getElementById('global')].filter(Boolean), phone = matchMedia('(max-width:767px)');
  if (fab && zones.length && 'IntersectionObserver' in window) {
    var seen = new Set();
    var fio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      var n = 0; seen.forEach(function (z) { if ((!z.classList.contains('hero') && z.id !== 'global') || phone.matches) n++; });
      fab.classList.toggle('is-hidden', n > 0);
    });
    zones.forEach(function (z) { fio.observe(z); });
  }

  /* contact form (Web3Forms integration unchanged: same endpoint, same FormData, same hidden fields) */
  var form = d.getElementById('contact-form');
  if (!form) return;
  var status = d.getElementById('contact-status'), btn = d.getElementById('contact-submit'), sending = false;
  function say(msg, cls) { status.textContent = msg; status.className = 'fs ' + (cls || ''); }
  var MSG = {
    name: { missing: 'Enter your name.' },
    email: { missing: 'Enter your email address.', invalid: 'Enter a valid email address, for example name@example.com.' },
    service: { missing: 'Choose what you need help with.' },
    message: { missing: 'Write a short message about your project.' },
    consent: { missing: 'Tick the box to agree before sending.' }
  };
  function problem(el) {
    var m = MSG[el.name] || { missing: 'Please complete this field.' };
    if (el.type === 'checkbox') return el.checked ? '' : m.missing;
    if (!el.value || !el.value.trim()) return m.missing;
    if (el.type === 'email' && !el.checkValidity()) return m.invalid || m.missing;
    return '';
  }
  function errBox(el) {
    var id = 'err-' + el.id, box = d.getElementById(id);
    if (!box) {
      box = d.createElement('p'); box.id = id; box.className = 'fe';
      var host = el.type === 'checkbox' ? el.closest('label') : el.parentNode;
      if (el.type === 'checkbox') host.parentNode.insertBefore(box, host.nextSibling); else host.appendChild(box);
    }
    return box;
  }
  function setError(el, msg) {
    var box = errBox(el);
    if (msg) { box.textContent = msg; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', box.id); }
    else { box.textContent = ''; el.setAttribute('aria-invalid', 'false'); el.removeAttribute('aria-describedby'); }
  }
  function fields() { return [].filter.call(form.elements, function (el) { return el.willValidate && el.required; }); }
  function recheck(e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute('aria-invalid') === 'true' && !problem(t)) setError(t, '');
  }
  form.addEventListener('input', recheck); form.addEventListener('change', recheck);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var first = null;
    fields().forEach(function (el) { var p = problem(el); setError(el, p); if (p && !first) first = el; });
    if (first) { say('Please check the highlighted fields and try again.', 'er'); first.focus(); return; }
    sending = true; form.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.textContent = 'Sending…'; say('');
    var ctl = new AbortController(), timedOut = false, t = setTimeout(function () { timedOut = true; ctl.abort(); }, 15000);
    fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(form), signal: ctl.signal })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success) throw new Error(res.message || 'Rejected');
        form.reset(); fields().forEach(function (el) { setError(el, ''); });
        say('Message sent. We will reply by email or WhatsApp.', 'ok');
      })
      .catch(function () {
        say(timedOut ? 'The request took too long. Please try again, or email or WhatsApp us directly.' : 'Message not sent. Please try again, or email or WhatsApp us directly.', 'er');
      })
      .finally(function () { clearTimeout(t); sending = false; form.removeAttribute('aria-busy'); btn.disabled = false; btn.textContent = 'Send message'; });
  });

  /* optional animations (hero, global reach, footer): small loader, effects are lazy and fall back to static panels */
  var loadFx = function () { import('/js/fx/fx.js').catch(function () {}); };
  var goFx = function () { if ('requestIdleCallback' in window) requestIdleCallback(loadFx, { timeout: 2000 }); else setTimeout(loadFx, 300); };
  if (d.readyState === 'complete') goFx(); else window.addEventListener('load', goFx);
})();
