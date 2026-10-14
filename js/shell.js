
/* HR Portal Sidebar and Top Navigation */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var $$ = HR.$$;

    /* Check Login Status */

    if (!HR.requireLogin()) return;
    
    /* Load Theme Preferences */

    /* Check If Preferences Are Already Loaded */

    if (!window.HR_PREFS) {

        /* Create a Script Element */

        var ps = document.createElement('script');

        /* Set the Preferences JavaScript File Path */

        ps.src = 'js/prefs.js';

        /* Add the Script to the Page */

        document.head.appendChild(ps);
    }

    /* Load Brand JavaScript */

    /* Check If Brand Is Already Loaded */

    if (!window.HR_BRAND) {

        /* Create a Script Element */

        var bs = document.createElement('script');

        /* Set the Brand JavaScript File Path */

        bs.src = 'js/brand.js';

        /* Add the Script to the Page */

        document.head.appendChild(bs);
    }


    /* Get Current User */

    var me = HR.user();

    /* Sidebar Navigation Links */

    var MENU = [
        ['dashboard', 'Dashboard', 'dashboard.html', 'i-home'],
        ['employees', 'Employee', 'employees.html', 'i-users'],
        ['payroll', 'Payroll', 'payroll.html', 'i-pay'],
        ['leave', 'Leave', 'leave.html', 'i-leave'],
        ['message', 'Message', 'message.html', 'i-msg']
    ];

    /* Pages Available in Search */

    var PAGES = [
        {
            name: 'Dashboard',
            href: 'dashboard.html',
            icon: 'i-home',
            keys: 'dashboard home overview stats'
        },
        {
            name: 'Employees',
            href: 'employees.html',
            icon: 'i-users',
            keys: 'employee employees staff people list'
        },
        {
            name: 'Edit Employees',
            href: 'employee-edit-list.html',
            icon: 'i-edit',
            keys: 'edit profile employees pencil change update'
        },
        {
            name: 'Add Employee',
            href: 'add-employee.html',
            icon: 'i-users',
            keys: 'add new employee create hire'
        },
        {
            name: 'My Profile',
            href: 'my-profile.html',
            icon: 'i-user',
            keys: 'profile my profile account me'
        },
        {
            name: 'Payroll',
            href: 'payroll.html',
            icon: 'i-pay',
            keys: 'payroll salary pay payslip'
        },
        {
            name: 'Leave',
            href: 'leave.html',
            icon: 'i-leave',
            keys: 'leave management requests vacation holiday absence approve'
        },
        {
            name: 'Message',
            href: 'message.html',
            icon: 'i-msg',
            keys: 'message messages chat inbox'
        },
        {
            name: 'Settings',
            href: 'settings.html',
            icon: 'i-set',
            keys: 'settings preferences'
        },
        {
            name: 'Help & support',
            href: 'coming-soon.html?page=help',
            icon: 'i-help',
            keys: 'help support contact'
        }
    ];

    /* Get Current Page */

    var body = document.body;

    var active =
        body.getAttribute('data-nav') ||
        body.getAttribute('data-page');

    if (active === 'coming-soon') {
        active = new URLSearchParams(location.search).get('page');
    }

    /* Create Sidebar Navigation Link */

    function link(m) {
        return '<li>' +
            '<a href="' + m[2] + '"' +
            (m[0] === active ? ' aria-current="page"' : '') +
            '>' +
            '<svg><use href="#' + m[3] + '"/></svg>' +
            m[1] +
            '</a>' +
            '</li>';
    }

    /* Sidebar HTML */

    var side =
        '<div class="scrim" id="scrim"></div>' +

        '<aside class="side" id="sidebar" aria-label="Main navigation">' +

            '<button class="side-close" id="sideClose" type="button" aria-label="Close menu">' +
                '<svg><use href="#i-close"/></svg>' +
            '</button>' +

            '<ul class="nav">' +
                MENU.map(link).join('') +
            '</ul>' +

            '<ul class="nav foot">' +

                '<li>' +
                    '<a href="settings.html"' +
                    (active === 'settings' ? ' aria-current="page"' : '') +
                    '>' +
                        '<svg><use href="#i-set"/></svg>' +
                        'Settings' +
                    '</a>' +
                '</li>' +

                '<li>' +
                    '<a href="index.html" data-logout>' +
                        '<svg><use href="#i-out"/></svg>' +
                        'Log out' +
                    '</a>' +
                '</li>' +

            '</ul>' +

        '</aside>';

    /* Top Navigation HTML */

    var top =

        /* Mobile Menu Button */

        '<button class="menu" id="menuBtn" type="button" ' +
        'aria-label="Open menu" aria-expanded="false" aria-controls="sidebar">' +
            '<svg><use href="#i-menu"/></svg>' +
        '</button>' +

        /* Search Bar */

        '<div class="sw">' +

            '<label class="search">' +
                '<svg><use href="#i-search"/></svg>' +
                '<input id="gSearch" type="search" placeholder="Search pages" ' +
                'aria-label="Search pages" autocomplete="off" ' +
                'role="combobox" aria-expanded="false" ' +
                'aria-controls="searchPop" aria-autocomplete="list">' +
            '</label>' +

            '<div class="pop results" id="searchPop" ' +
            'role="listbox" aria-label="Pages" hidden></div>' +

        '</div>' +

        /* Notification Button */

        '<div class="pw">' +

            '<button class="bellsm" id="bellBtn" type="button" ' +
            'aria-label="Notifications" aria-haspopup="true" ' +
            'aria-expanded="false" aria-controls="bellPop">' +
                '<svg><use href="#i-bell"/></svg>' +
            '</button>' +

            '<div class="pop" id="bellPop" hidden>' +
                '<h2 class="pop-h">Notifications</h2>' +
                '<ul class="nlist" id="nList"></ul>' +
            '</div>' +

        '</div>' +

        /* User Profile Menu */

        '<div class="pw">' +

            '<button class="user" id="userBtn" type="button" ' +
            'aria-haspopup="true" aria-expanded="false" aria-controls="userPop">' +

                '<img src="https://res.cloudinary.com/ia9wwgr3/image/upload/v1790980123/to_be_use_pywucd.jpg" alt="">' +

                '<span id="userName"></span>' +

                '<svg><use href="#i-down"/></svg>' +

            '</button>' +

            '<div class="pop" id="userPop" hidden>' +

                '<div class="who">' +

                    '<span class="av" aria-hidden="true" id="whoAv"></span>' +

                    '<div>' +
                        '<strong id="whoName"></strong>' +
                        '<small id="whoRole"></small>' +
                    '</div>' +

                '</div>' +

                '<a class="pop-item" href="my-profile.html">' +
                    '<svg><use href="#i-user"/></svg>' +
                    'My Profile' +
                '</a>' +

                '<button class="pop-item" type="button" id="userNotif">' +
                    '<svg><use href="#i-bell"/></svg>' +
                    'Notifications' +
                '</button>' +

                '<a class="pop-item" href="settings.html">' +
                    '<svg><use href="#i-set"/></svg>' +
                    'Settings' +
                '</a>' +

                '<a class="pop-item" href="coming-soon.html?page=help">' +
                    '<svg><use href="#i-help"/></svg>' +
                    'Help &amp; support' +
                '</a>' +

                '<a class="pop-item sep" href="index.html" data-logout>' +
                    '<svg><use href="#i-out"/></svg>' +
                    'Log out' +
                '</a>' +

            '</div>' +

        '</div>';

    /* Build Page Layout */

    var main = $('#main');

    var app = document.createElement('div');

    app.className = 'app';

    /* Create Top Header */

    var header = document.createElement('header');

    header.className = 'top';
    header.innerHTML = top;

    /* Add Header and Main Content */

    main.parentNode.insertBefore(app, main);

    app.appendChild(header);
    app.appendChild(main);

    /* Add Sidebar to Page */

    body.insertAdjacentHTML('afterbegin', side);

    /* Display Saved User Information */

    $('#userName').textContent = me.name;
    $('#whoName').textContent = me.name;
    $('#whoRole').textContent = me.role || 'HR';
    $('#whoAv').textContent = HR.initials(me.name);

    /* Load Updated User Information */

    HR.me()
        .then(function (d) {

            $('#userName').textContent = d.name;
            $('#whoName').textContent = d.name;
            $('#whoAv').textContent = HR.initials(d.name);

            if (d.role) {
                $('#whoRole').textContent = d.role;
            }
        })

        /* Keep Saved Information If Request Fails */

        .catch(function () {});

    /* Logout Functionality */

    $$('[data-logout]').forEach(function (a) {

        a.addEventListener('click', function (e) {
            e.preventDefault();

            HR.logout();
        });
    });

    /* Notification and User Pop-up Panels */

    var panels = {
        bell: {
            btn: $('#bellBtn'),
            pop: $('#bellPop')
        },
        user: {
            btn: $('#userBtn'),
            pop: $('#userPop')
        }
    };

    /* Close Pop-up Panels */

    function closePanels(except) {

        Object.keys(panels).forEach(function (k) {

            if (k === except) return;

            panels[k].pop.hidden = true;

            panels[k].btn.setAttribute(
                'aria-expanded',
                'false'
            );
        });

        if (except !== 'search') {
            closeSearch();
        }
    }

    /* Open or Close a Pop-up Panel */

    function togglePanel(k) {

        var p = panels[k];

        var open = p.pop.hidden;

        closePanels(open ? k : null);

        p.pop.hidden = !open;

        p.btn.setAttribute('aria-expanded', open);

        /* Load Notifications */

        if (open && k === 'bell') {
            loadNotifications();
        }

        /* Focus User Menu */

        if (open && k === 'user') {
            var first = p.pop.querySelector('a');

            if (first) {
                first.focus();
            }
        }
    }

    /* Notification Button */

    panels.bell.btn.addEventListener('click', function () {
        togglePanel('bell');
    });

    /* User Profile Button */

    panels.user.btn.addEventListener('click', function () {
        togglePanel('user');
    });

    /* Notifications Inside User Menu */

    $('#userNotif').addEventListener('click', function () {

        closePanels(null);

        togglePanel('bell');

        panels.bell.btn.focus();
    });

    /* Close Panels When Clicking Outside */

    document.addEventListener('click', function (e) {

        if (!e.target.closest('.sw, .pw')) {
            closePanels(null);
        }
    });

    /* Close Panels Using Escape Key */

    document.addEventListener('keydown', function (e) {

        if (e.key !== 'Escape') return;

        var opened = Object.keys(panels).filter(function (k) {
            return !panels[k].pop.hidden;
        })[0];

        if (opened) {
            closePanels(null);

            panels[opened].btn.focus();
        }
    });

    /* Load Recent Notifications */

    function loadNotifications() {

        var ul = $('#nList');

        /* Display Loading Message */

        ul.innerHTML =
            '<li class="pop-empty">Loading…</li>';

        /* Get Recent Activities */

        HR.loadActivity()
            .then(function (act) {

                var items = act.items.slice(0, 5);

                ul.innerHTML = '';

                /* Show Empty Message */

                if (!items.length) {
                    ul.innerHTML =
                        '<li class="pop-empty">No new notifications.</li>';

                    return;
                }

                /* Display Notification Items */

                items.forEach(function (i) {

                    var li = document.createElement('li');

                    /* Notification Avatar */

                    var av = document.createElement('span');

                    av.className = 'av';

                    av.setAttribute('aria-hidden', 'true');

                    av.textContent = HR.initials(i.name);

                    /* Notification Text */

                    var tx = document.createElement('div');

                    var st = document.createElement('strong');

                    st.textContent = i.title;

                    var sm = document.createElement('small');

                    sm.textContent =
                        i.text + ' · ' + HR.timeAgo(i.at);

                    /* Add Notification Elements */

                    tx.appendChild(st);
                    tx.appendChild(sm);

                    li.appendChild(av);
                    li.appendChild(tx);

                    ul.appendChild(li);
                });
            })

            /* Handle Notification Errors */

            .catch(function (err) {

                ul.innerHTML = '';

                var li = document.createElement('li');

                li.className = 'pop-empty';
                li.textContent = err.message;

                ul.appendChild(li);
            });
    }

    /* Global Page Search */

    var gInput = $('#gSearch');
    var sPop = $('#searchPop');

    var sLinks = [];
    var sIdx = -1;
    var sTimer;

    /* Close Search Results */

    function closeSearch() {

        sPop.hidden = true;

        gInput.setAttribute('aria-expanded', 'false');

        gInput.removeAttribute('aria-activedescendant');

        sIdx = -1;
    }

    /* Highlight Selected Search Result */

    function setActive(i) {

        sLinks.forEach(function (a, n) {

            a.classList.toggle('on', n === i);

            a.setAttribute('aria-selected', n === i);
        });

        sIdx = i;

        if (i >= 0) {
            gInput.setAttribute(
                'aria-activedescendant',
                sLinks[i].id
            );
        } else {
            gInput.removeAttribute('aria-activedescendant');
        }
    }

    /* Find Matching Pages */

    function findPages(q) {

        var words = q.toLowerCase()
            .split(/\s+/)
            .filter(Boolean);

        return PAGES.filter(function (p) {

            var hay =
                (p.name + ' ' + p.keys).toLowerCase();

            return words.every(function (w) {
                return hay.indexOf(w) !== -1;
            });

        })

        /* Put Closest Matches First */

        .sort(function (a, b) {

            var s = function (p) {
                return p.name.toLowerCase()
                    .indexOf(q.toLowerCase()) === 0
                        ? 0
                        : 1;
            };

            return s(a) - s(b);
        })

        /* Show Maximum Six Results */

        .slice(0, 6);
    }

    /* Display Search Results */

    function runSearch() {

        var q = gInput.value.trim();

        /* Close Search If Empty */

        if (!q) {
            closeSearch();
            return;
        }

        /* Close Other Panels */

        closePanels('search');

        /* Find Matching Pages */

        var hits = findPages(q);

        sPop.innerHTML = '';
        sLinks = [];

        /* No Matching Pages */

        if (!hits.length) {

            var d = document.createElement('div');

            d.className = 'pop-empty';

            d.textContent =
                'No page found for “' + q + '”.';

            sPop.appendChild(d);

        } else {

            /* Create Search Result Links */

            hits.forEach(function (p, n) {

                var a = document.createElement('a');

                a.className = 'opt';
                a.id = 'sr-' + n;

                a.setAttribute('role', 'option');

                a.href = p.href;

                /* Search Result Icon */

                var ic = document.createElement('span');

                ic.className = 'av';

                ic.setAttribute('aria-hidden', 'true');

                ic.innerHTML =
                    '<svg><use href="#' + p.icon + '"/></svg>';

                /* Search Result Text */

                var tx = document.createElement('span');

                tx.className = 'opt-tx';

                var nm = document.createElement('strong');

                nm.textContent = p.name;

                var sm = document.createElement('small');

                sm.textContent = 'Go to page';

                /* Add Search Result Elements */

                tx.appendChild(nm);
                tx.appendChild(sm);

                a.appendChild(ic);
                a.appendChild(tx);

                sPop.appendChild(a);

                sLinks.push(a);
            });
        }

        /* Show Search Results */

        sPop.hidden = false;

        gInput.setAttribute('aria-expanded', 'true');

        setActive(-1);
    }

    /* Search Input Event */

    gInput.addEventListener('input', function () {

        clearTimeout(sTimer);

        sTimer = setTimeout(runSearch, 100);
    });

    /* Show Search When Input Is Focused */

    gInput.addEventListener('focus', function () {

        if (gInput.value.trim() && sPop.hidden) {
            runSearch();
        }
    });

    /* Keyboard Navigation for Search */

    gInput.addEventListener('keydown', function (e) {

        /* Move Down Through Results */

        if (e.key === 'ArrowDown' && sLinks.length) {

            e.preventDefault();

            setActive((sIdx + 1) % sLinks.length);
        }

        /* Move Up Through Results */

        else if (e.key === 'ArrowUp' && sLinks.length) {

            e.preventDefault();

            setActive(
                (sIdx - 1 + sLinks.length) % sLinks.length
            );
        }

        /* Open Selected Page */

        else if (e.key === 'Enter') {

            e.preventDefault();

            if (!gInput.value.trim()) return;

            if (sPop.hidden) {
                runSearch();
            }

            var target =
                sLinks[sIdx >= 0 ? sIdx : 0];

            if (target) {
                location.href = target.href;
            }
        }

        /* Close Search Using Escape */

        else if (e.key === 'Escape' && !sPop.hidden) {

            closeSearch();

            e.stopPropagation();
        }
    });

    /* Mobile Sidebar Navigation */

    var menuBtn = $('#menuBtn');

    /* Open or Close Mobile Sidebar */

    function navOpen(on) {

        body.classList.toggle('nav-open', on);

        menuBtn.setAttribute('aria-expanded', on);

        /* Focus First Navigation Link */

        if (on) {

            var first = $('#sidebar a');

            if (first) {
                first.focus();
            }
        }
    }

    /* Mobile Menu Button */

    menuBtn.addEventListener('click', function () {

        navOpen(
            !body.classList.contains('nav-open')
        );
    });

    /* Close Sidebar Button */

    $('#sideClose').addEventListener('click', function () {

        navOpen(false);

        menuBtn.focus();
    });

    /* Close Sidebar by Clicking Background */

    $('#scrim').addEventListener('click', function () {
        navOpen(false);
    });

    /* Close Sidebar Using Escape Key */

    document.addEventListener('keydown', function (e) {

        if (
            e.key === 'Escape' &&
            body.classList.contains('nav-open')
        ) {
            navOpen(false);

            menuBtn.focus();
        }
    });

    /* Close Mobile Sidebar on Larger Screens */

    window.matchMedia('(min-width:900px)')
        .addEventListener('change', function (e) {

            if (e.matches) {
                navOpen(false);
            }
        });

})();
