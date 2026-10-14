
/* Settings Page
   GET /api/users/me  ->  account details
   The Light / Dark choice is saved in this browser by prefs.js 
*/

(function () {

  var HR = window.HR;
  var $ = HR.$;
  var $$ = HR.$$;

  /* Stop if not logged in */
  if (!HR.getToken()) return;

  /* Show a dash if a value is missing */
  function set(sel, v) {
    $(sel).textContent = (v === undefined || v === null || v === '') ? '—' : v;
  }

  /* Account: show what we already know, then the real values from the backend */
  var u = HR.user();
  set('#aName', u.name);
  set('#aEmail', u.email);
  set('#aRole', u.role);
  set('#aCompany', u.companyId);

  HR.me().then(function (d) {
    set('#aName', d.name);
    set('#aEmail', d.email || u.email);
    set('#aRole', d.role || u.role);
    set('#aCompany', d.companyId || u.companyId);
  }).catch(function () {
    /* keep what we already show */
  });

  /* Appearance: show the saved choice, and save a new one as soon as it is picked */
  var prefs = window.HR_PREFS;
  if (prefs) {
    var saved = prefs.get();
    $$('input[name="theme"]').forEach(function (r) {
      r.checked = (saved.theme === r.value);
      r.addEventListener('change', function () {
        if (r.checked) prefs.set('theme', r.value);
      });
    });
  }

})();