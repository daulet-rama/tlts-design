/* site.js — немного поведения для сайта «Афиша». Страница работает и без него: всё видно, все ссылки ведут куда надо,
   меню «Меню» открывается (<details>). Скрипт только улучшает: меню закрывается по Esc и щелчку мимо, разделы турнира
   по прокрутке, кнопки форм, которым нужен скрипт, счётчик знаков, «скопировать ссылку».
   Личного раздела на сайте первого выпуска нет (вход, вступление, «Я» — только в приложении «Tennis League TS»), поэтому и меток «кто смотрит» нет. */
(function () {
  'use strict';
  var html = document.documentElement;
  html.classList.add('js');

  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  /* элемент по ссылке-якорю: пустая ссылка «#» или кривой якорь не роняют скрипт */
  var byHref = function (a) {
    var h = a.getAttribute('href') || '';
    if (!/^#[A-Za-z][\w-]*$/.test(h)) return null;
    try { return document.querySelector(h); } catch (e) { return null; }
  };

  /* «Меню»: закрыть по Esc, щелчку мимо и переходу по ссылке внутри (якоря той же страницы) */
  $$('details.menu').forEach(function (d) {
    var sum = d.querySelector('summary');
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.open) { d.open = false; if (sum) sum.focus(); } });
    document.addEventListener('click', function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
    $$('a', d).forEach(function (a) { a.addEventListener('click', function () { d.open = false; }); });
  });

  /* разделы турнира: подсветка по прокрутке; вкладки категорий сетки */
  if ('IntersectionObserver' in window) {
    var tn = $$('.tnav a');
    var secs = tn.map(byHref).filter(Boolean);
    if (secs.length) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          tn.forEach(function (a) { if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      secs.forEach(function (s) { io.observe(s); });
    }
    var tabs = $$('.dr-tabs .chip');
    var cats = tabs.map(byHref).filter(Boolean);
    if (cats.length) {
      var pick = function (id) { tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.getAttribute('href') === '#' + id)); }); };
      var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) pick(e.target.id); }); }, { rootMargin: '-45% 0px -50% 0px' });
      cats.forEach(function (c) { io2.observe(c); });
    }
  }

  /* кнопки, которым нужен скрипт (в разметке выключены: без скрипта форма не уходит), — включить.
     Показ: сервера нет, просьба убрать фото никуда не уходит — форма не отправляется (как в site-tz); на сервере её примет он. */
  $$('[data-needs-js]').forEach(function (b) { b.disabled = false; });
  $$('form.ask-form').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); }); });

  /* счётчик знаков у длинного текста */
  $$('[data-count-for]').forEach(function (out) {
    var t = document.getElementById(out.getAttribute('data-count-for')); if (!t) return;
    var max = t.getAttribute('maxlength');
    var draw = function () { out.textContent = t.value.length + ' / ' + max; };
    t.addEventListener('input', draw); draw();
  });

  /* поделиться: скопировать ссылку (без скрипта кнопки нет — она в разметке hidden) */
  $$('[data-copy]').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      var s = b.querySelector('span') || b;
      (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(function () { s.textContent = 'Скопировано'; }, function () { s.textContent = location.host; });
    });
  });
})();
