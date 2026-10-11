
/* Coming Soon Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;

    /* Get Page Name from URL */

    var p = new URLSearchParams(location.search).get('page') || 'This';

    /* Capitalize Page Name */

    var name = p.charAt(0).toUpperCase() + p.slice(1);

    /* Update Page Content */

    $('#soonTitle').textContent = name;
    $('#soonText').textContent = name;

    /* Update Browser Title */

    document.title = name + ' – Employee Portal';
})();
