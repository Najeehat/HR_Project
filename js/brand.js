/* =====================================================================
   brand.js  -  puts the StaffFlow logo on every page.
   - Login + Register: top left, above the form.
   - All other pages:  top of the purple sidebar.
   Save your logo picture as  images/logo.png  (the icon only, purple).
   If that file is missing, a simple people icon is shown instead.
   ===================================================================== */
(function () {
  if (window.HR_BRAND) return;
  window.HR_BRAND = true;

  var LOGO = 'images/logo.png';      /* your logo picture */
  var NAME = 'StaffFlow';            /* the word next to the icon */
  var SHOW_NAME = false;              /* set to false if your logo picture already contains the word "StaffFlow" */

  /* ---------- Styles (kept here so no other CSS file needs to change) ---------- */
  var css =
    '.brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;font-weight:800;font-size:18px;line-height:1;color:var(--accent)}' +
    '.brand-img{height:34px;width:auto;flex:none;display:block}' +
    '.brand-fallback{width:34px;height:34px}' +
    '.brand--side{position:absolute;top:24px;left:24px;color:#fff;z-index:1}' +
    '.brand--side .brand-img:not(.brand-fallback){filter:brightness(0) invert(1)}' +
    '.brand-bar{position:absolute;top:3.5vh;left:5vw;z-index:2}' +
    'body[data-page="login"] .login{padding-top:calc(5vh + 60px)}' +
    'body[data-page="register"] .brand-bar{position:static;max-width:1240px;margin:0 auto;padding:22px clamp(16px,4vw,48px) 0}' +
    '@media (max-width:899px){' +
      '.brand--side{left:72px;top:24px}' +
      'body[data-page="login"] .login{padding-top:76px}' +
      '.brand-bar{top:20px;left:16px}' +
    '}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- Build the logo link ---------- */
  function make(extra, href) {
    var a = document.createElement('a');
    a.className = 'brand ' + extra; a.href = href; a.setAttribute('aria-label', NAME + ' home');
    var img = new Image(); img.className = 'brand-img'; img.alt = ''; img.src = LOGO;
    img.onerror = function () {                       /* no logo file yet: show a simple icon */
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('class', 'brand-img brand-fallback'); s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<use href="#i-users"/>';
      if (img.parentNode) img.parentNode.replaceChild(s, img);
    };
    a.appendChild(img);
    if (SHOW_NAME) { var t = document.createElement('span'); t.textContent = NAME; a.appendChild(t); }
    return a;
  }

  var page = document.body.getAttribute('data-page');

  /* ---------- Login and Register ---------- */
  if (page === 'login' || page === 'register') {
    var bar = document.createElement('div'); bar.className = 'brand-bar';
    bar.appendChild(make('brand--top', 'index.html'));
    document.body.insertBefore(bar, document.body.firstChild);
    return;
  }

  /* ---------- Every other page: the sidebar (it is built by shell.js, so wait for it) ---------- */
  function addToSidebar() {
    var side = document.querySelector('.side');
    if (!side) return false;
    if (!side.querySelector('.brand')) side.insertBefore(make('brand--side', 'dashboard.html'), side.firstChild);
    return true;
  }
  if (!addToSidebar()) {
    var obs = new MutationObserver(function () { if (addToSidebar()) obs.disconnect(); });
    obs.observe(document.body, { childList: true });
  }
})();