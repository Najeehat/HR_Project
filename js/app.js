
/* app.js - Shared Helpers for HR Portal */

(function () {
    var CFG = window.HR_CONFIG;

    /* Select HTML Elements */

    var $ = function (s, root) {
        return (root || document).querySelector(s);
    };

    var $$ = function (s, root) {
        return [].slice.call(
            (root || document).querySelectorAll(s)
        );
    };

    /* SVG Icons */

    var SPRITE = `
        <svg width="0" height="0" style="position:absolute" aria-hidden="true">
            <defs>
                <symbol id="i-home" viewBox="0 0 24 24">
                    <path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>
                </symbol>
                <symbol id="i-users" viewBox="0 0 24 24">
                    <circle cx="9" cy="8" r="3.5"/>
                    <path d="M2 20c0-4 3-6 7-6s7 2 7 6M17 5a3.5 3.5 0 010 7M22 20c0-3-1.5-5-4-5.8"/>
                </symbol>
                <symbol id="i-pay" viewBox="0 0 24 24">
                    <rect x="4" y="3" width="16" height="18" rx="2"/>
                    <path d="M8 8h8M8 12h8M8 16h4"/>
                </symbol>
                <symbol id="i-leave" viewBox="0 0 24 24">
                    <rect x="3" y="5" width="18" height="16" rx="2"/>
                    <path d="M3 10h18M8 3v4M16 3v4"/>
                </symbol>
                <symbol id="i-msg" viewBox="0 0 24 24">
                    <path d="M21 12a8 8 0 01-11.6 7.1L3 21l1.9-6.2A8 8 0 1121 12z"/>
                </symbol>
                <symbol id="i-rep" viewBox="0 0 24 24">
                    <path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>
                </symbol>
                <symbol id="i-set" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>
                </symbol>
                <symbol id="i-out" viewBox="0 0 24 24">
                    <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3"/>
                </symbol>
                <symbol id="i-bell" viewBox="0 0 24 24">
                    <path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 20a2 2 0 004 0"/>
                </symbol>
                <symbol id="i-eye" viewBox="0 0 24 24">
                    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>
                    <circle cx="12" cy="12" r="3"/>
                </symbol>
                <symbol id="i-back" viewBox="0 0 24 24">
                    <path d="M19 12H5M12 5l-7 7 7 7"/>
                </symbol>
                <symbol id="i-chev" viewBox="0 0 24 24">
                    <path d="M9 6l6 6-6 6"/>
                </symbol>
                <symbol id="i-down" viewBox="0 0 24 24">
                    <path d="M6 9l6 6 6-6"/>
                </symbol>
                <symbol id="i-search" viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="7"/>
                    <path d="M21 21l-4.3-4.3"/>
                </symbol>
                <symbol id="i-more" viewBox="0 0 24 24">
                    <path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>
                </symbol>
                <symbol id="i-menu" viewBox="0 0 24 24">
                    <path d="M3 6h18M3 12h18M3 18h18"/>
                </symbol>
                <symbol id="i-close" viewBox="0 0 24 24">
                    <path d="M6 6l12 12M18 6L6 18"/>
                </symbol>
                <symbol id="i-filter" viewBox="0 0 24 24">
                    <path d="M4 7h16M7 12h10M10 17h4"/>
                </symbol>
                <symbol id="i-eyeoff" viewBox="0 0 24 24">
                    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M4 4l16 16"/>
                </symbol>
                <symbol id="i-user" viewBox="0 0 24 24">
                    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-7 8-7s8 3 8 7"/>
                </symbol>
                <symbol id="i-help" viewBox="0 0 24 24">
                    <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>
                </symbol>
                <symbol id="i-check" viewBox="0 0 24 24">
                    <path d="M6 12.5l4 4 8-9"/>
                </symbol>
                <symbol id="i-minus" viewBox="0 0 24 24">
                    <path d="M6 12h12"/>
                </symbol>
                <symbol id="i-info" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9"/>
                    <path d="M12 11v5M12 8h.01"/>
                </symbol>
                <symbol id="i-edit" viewBox="0 0 24 24">
                    <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>
                </symbol>
                <symbol id="i-trash" viewBox="0 0 24 24">
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>
                </symbol>
            </defs>
        </svg>
    `;

    document.body.insertAdjacentHTML('afterbegin', SPRITE);

    /* Login Token */

    var TOKEN_KEY = 'hr_token';

    function getToken() {
        try {
            return sessionStorage.getItem(TOKEN_KEY) || '';
        } catch (e) {
            return '';
        }
    }

    function setToken(t) {
        try {
            if (t) {
                sessionStorage.setItem(TOKEN_KEY, t);
            } else {
                sessionStorage.removeItem(TOKEN_KEY);
            }
        } catch (e) {}
    }

    /* Read Token Information */

    function tokenData() {
        try {
            return JSON.parse(
                atob(
                    getToken()
                        .split('.')[1]
                        .replace(/-/g, '+')
                        .replace(/_/g, '/')
                )
            );
        } catch (e) {
            return {};
        }
    }

    /* Check Login Status */

    function requireLogin() {
        if (getToken()) {
            return true;
        }

        location.replace('index.html');
        return false;
    }

    /* Logout */

    function logout() {
        setToken('');

        try {
            sessionStorage.removeItem('hr_email');
            sessionStorage.removeItem('hr_name');
        } catch (e) {}

        location.href = 'index.html';
    }

    /* Signed-in User Information */

    function user() {
        var t = tokenData();
        var email = '';
        var name = '';

        try {
            email = sessionStorage.getItem('hr_email') || '';
            name = sessionStorage.getItem('hr_name') || '';
        } catch (e) {}

        if (!name && email) {
            var n = email.split('@')[0];
            name = n.charAt(0).toUpperCase() + n.slice(1);
        }

        return {
            name: name || 'User',
            email: email,
            role: t.role || '',
            companyId: t.companyId || ''
        };
    }

    /* Backend API */

    function api(path, opts) {
        opts = opts || {};

        var headers = {
            'Content-Type': 'application/json'
        };

        if (getToken()) {
            headers.Authorization = 'Bearer ' + getToken();
        }

        return fetch(CFG.API_BASE + path, {
            method: opts.method || 'GET',
            headers: headers,
            body: opts.body ? JSON.stringify(opts.body) : undefined
        })
        .catch(function () {
            throw new Error(
                'Cannot reach the server. Check your connection or the API address.'
            );
        })
        .then(function (res) {
            return res.json()
                .catch(function () {
                    return {};
                })
                .then(function (data) {
                    var expired =
                        res.status === 401 ||
                        (
                            res.status === 400 &&
                            /token/i.test(data.error || '')
                        );

                    if (expired && !opts.public) {
                        setToken('');
                        flash('Your session expired. Please sign in again.');
                        location.href = 'index.html';

                        throw new Error('Session expired.');
                    }

                    if (!res.ok || data.success === false) {
                        throw new Error(
                            data.error ||
                            'Something went wrong (' + res.status + ').'
                        );
                    }

                    return data;
                });
        });
    }

    /* Employee List */

    var empCache = null;

    function employees() {
        if (!empCache) {
            empCache = api(CFG.EMPLOYEES_PATH)
                .then(function (r) {
                    return r.data || [];
                })
                .catch(function (e) {
                    empCache = null;
                    throw e;
                });
        }

        return empCache;
    }

    /* Leave Types */

    var LEAVE_NAMES = {
        annual: 'Annual Leave',
        sick: 'Sick Leave',
        maternity: 'Maternity Leave',
        paternity: 'Paternity Leave',
        unpaid: 'Unpaid Leave'
    };

    function leaveLabel(t) {
        return LEAVE_NAMES[t] || String(t || 'Leave');
    }

    /* Calculate Leave Days */

    function leaveDays(l) {
        if (l.totalDays) {
            return l.totalDays;
        }

        var s = new Date(l.startDate);
        var e = new Date(l.endDate);

        if (isNaN(s) || isNaN(e)) {
            return 0;
        }

        return Math.round(
            Math.abs(e - s) / 86400000
        ) + 1;
    }

    function daysText(n) {
        return n + (n === 1 ? ' Day' : ' Days');
    }

    /* Current User Profile */

    var meCache = null;

    function me() {
        if (!meCache) {
            meCache = api(CFG.ME_PATH)
                .then(function (r) {
                    var d = r.data || {};

                    try {
                        if (d.name) {
                            sessionStorage.setItem('hr_name', d.name);
                        }

                        if (d.email) {
                            sessionStorage.setItem('hr_email', d.email);
                        }
                    } catch (e) {}

                    return d;
                })
                .catch(function (e) {
                    meCache = null;
                    throw e;
                });
        }

        return meCache;
    }

    /* Employee Name */

    function empName(e) {
        return (e && (e.name || e.fullName)) || '';
    }

    /* Employee Status */

    function empStatus(e) {
        return typeof e.isActive === 'boolean'
            ? (e.isActive ? 'Active' : 'Inactive')
            : (e.status || 'Active');
    }

    /* Employee Photo URL */

    function photoUrl(p) {
        return /^https?:/.test(p) ? p : CFG.API_BASE + p;
    }

    /* Employee Avatar */

    function avatar(e) {
        var s = document.createElement('span');

        s.className = 'av';
        s.setAttribute('aria-hidden', 'true');

        var n = empName(e);

        if (e.profileImage) {
            var i = document.createElement('img');

            i.alt = '';
            i.src = photoUrl(e.profileImage);

            i.onerror = function () {
                s.textContent = initials(n);
            };

            s.appendChild(i);
        } else {
            s.textContent = initials(n);
        }

        return s;
    }

    /* Dashboard Recent Activities */

    var activityCache = null;

    function loadActivity() {
        if (!activityCache) {
            var leaves = api(CFG.LEAVES_PATH)
                .then(function (r) {
                    return r.data || [];
                })
                .catch(function () {
                    return [];
                });

            var pays = api(CFG.PAYROLL_PATH)
                .then(function (r) {
                    return r.data || [];
                })
                .catch(function () {
                    return null;
                });

            activityCache = Promise.all([
                employees(),
                leaves,
                pays
            ])
            .then(function (r) {
                var items = [];

                /* New Employees */

                r[0].forEach(function (e) {
                    items.push({
                        at: e.createdAt,
                        name: empName(e),
                        title: 'New employee added',
                        text: (empName(e) || 'An employee') +
                            ' was added to the system'
                    });
                });

                /* Leave Requests */

                r[1].forEach(function (l) {
                    var who =
                        (l.employee && empName(l.employee)) ||
                        'An employee';

                    var d = leaveDays(l);

                    items.push({
                        at: l.createdAt,
                        name: who,
                        title: 'Leave Request Submitted',
                        text: who + ' requested ' +
                            (d ? d + (d === 1 ? ' day' : ' days') + ' ' : '') +
                            'leave'
                    });
                });

                /* Payroll Activities */

                (r[2] || []).forEach(function (p) {
                    var who =
                        (p.employee && empName(p.employee)) ||
                        'An employee';

                    var period = p.payperiod || p.payPeriod;

                    items.push({
                        at: p.createdAt,
                        name: who,
                        title: 'Payroll generated',
                        text: who +
                            (period ? ' – ' + period : '') +
                            ' payroll (' +
                            String(p.status || 'Draft').toLowerCase() +
                            ')'
                    });
                });

                /* Sort Recent Activities */

                items = items
                    .filter(function (i) {
                        return i.at;
                    })
                    .sort(function (x, y) {
                        return new Date(y.at) - new Date(x.at);
                    });

                return {
                    employees: r[0],
                    leaves: r[1],
                    payrolls: r[2],
                    items: items
                };
            })
            .catch(function (e) {
                activityCache = null;
                throw e;
            });
        }

        return activityCache;
    }

    /* Employee Initials */

    function initials(n) {
        return String(n || '?')
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(function (w) {
                return w[0].toUpperCase();
            })
            .join('');
    }

    /* Format Date */

    function fmtDate(d) {
        var x = new Date(d);

        return isNaN(x)
            ? '—'
            : x.toLocaleDateString(undefined, {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
    }

    /* Short Date Format */

    function fmtShort(d) {
        var x = new Date(d);

        return isNaN(x)
            ? '—'
            : x.toLocaleDateString('en-GB');
    }

    /* Long Date Format */

    function fmtLong(d) {
        var x = new Date(d);

        return isNaN(x)
            ? '—'
            : x.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
    }

    /* Format Money */

    function fmtMoney(n) {
        return '₦' + Number(n).toLocaleString('en-NG');
    }

    /* Time Ago */

    function timeAgo(d) {
        var s = Math.max(
            0,
            (Date.now() - new Date(d).getTime()) / 1000
        );

        var m = Math.floor(s / 60);
        var hr = Math.floor(m / 60);
        var dy = Math.floor(hr / 24);

        if (m < 1) {
            return 'Just now';
        }

        if (m < 60) {
            return m + (m === 1 ? 'min ago' : 'mins ago');
        }

        if (hr < 24) {
            return hr + (hr === 1 ? 'hr ago' : 'hrs ago');
        }

        if (dy === 1) {
            return 'A day ago';
        }

        return dy + ' days ago';
    }

    /* Toast Notifications */

    var toastEl;
    var toastTimer;

    function toast(msg) {
        if (!toastEl) {
            toastEl = document.createElement('div');

            toastEl.className = 'toast';
            toastEl.setAttribute('role', 'status');
            toastEl.setAttribute('aria-live', 'polite');

            document.body.appendChild(toastEl);
        }

        toastEl.textContent = msg;
        toastEl.classList.add('on');

        clearTimeout(toastTimer);

        toastTimer = setTimeout(function () {
            toastEl.classList.remove('on');
        }, 2600);
    }

    /* Save Message for Next Page */

    function flash(msg) {
        try {
            sessionStorage.setItem('hr_flash', msg);
        } catch (e) {}
    }

    /* Display Saved Message */

    try {
        var f = sessionStorage.getItem('hr_flash');

        if (f) {
            sessionStorage.removeItem('hr_flash');

            setTimeout(function () {
                toast(f);
            }, 150);
        }
    } catch (e) {}

    /* Shared Button Events */

    document.addEventListener('click', function (e) {
        var m = e.target.closest('[data-msg]');

        /* Display Button Message */

        if (m) {
            if (m.tagName === 'A') {
                e.preventDefault();
            }

            toast(m.getAttribute('data-msg'));
            return;
        }

        /* Show or Hide Password */

        var eye = e.target.closest('.eye');

        if (eye) {
            var i = eye.parentNode.querySelector('input');
            var show = i.type === 'password';

            i.type = show ? 'text' : 'password';

            eye.setAttribute(
                'aria-label',
                show ? 'Hide password' : 'Show password'
            );

            var use = eye.querySelector('use');

            if (use) {
                use.setAttribute(
                    'href',
                    show ? '#i-eye' : '#i-eyeoff'
                );
            }
        }
    });

    /* Make Functions Available to Other Pages */

    window.HR = {
        $: $,
        $$: $$,
        api: api,
        getToken: getToken,
        setToken: setToken,
        tokenData: tokenData,
        user: user,
        me: me,
        empName: empName,
        empStatus: empStatus,
        avatar: avatar,
        photoUrl: photoUrl,
        loadActivity: loadActivity,
        leaveLabel: leaveLabel,
        leaveDays: leaveDays,
        daysText: daysText,
        requireLogin: requireLogin,
        logout: logout,
        toast: toast,
        flash: flash,
        initials: initials,
        employees: employees,
        fmtDate: fmtDate,
        fmtShort: fmtShort,
        fmtLong: fmtLong,
        fmtMoney: fmtMoney,
        timeAgo: timeAgo
    };
})();
