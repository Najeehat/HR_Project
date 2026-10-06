(function () {

    var $ = function (s) {
        return document.querySelector(s);
    };

    var $$ = function (s) {
        return [].slice.call(document.querySelectorAll(s));
    };


    /* =========================
       BACKEND SETTINGS
    ========================= */

    var CONFIG = {
        API_BASE: 'http://localhost:5000',

        LOGIN_PATH: '/api/users/login',
        REGISTER_PATH: '/api/users/register',
        EMPLOYEES_PATH: '/api/employees',
        PAYROLL_PATH: '/api/payroll',
        SALARY_PATH: '/api/salary',

        COMPANY_ID: ''
    };


    /* =========================
       LOGIN TOKEN
    ========================= */

    var TOKEN_KEY = 'hr_token';
    var memToken = '';

    function getToken() {
        try {
            return sessionStorage.getItem(TOKEN_KEY) || '';
        } catch (e) {
            return memToken;
        }
    }

    function setToken(token) {
        try {
            if (token) {
                sessionStorage.setItem(TOKEN_KEY, token);
            } else {
                sessionStorage.removeItem(TOKEN_KEY);
            }
        } catch (e) {
            memToken = token || '';
        }
    }

    function authed() {
        return !!getToken();
    }

    function tokenData() {
        try {
            var token = getToken().split('.')[1];
            token = token.replace(/-/g, '+').replace(/_/g, '/');

            return JSON.parse(atob(token));
        } catch (e) {
            return {};
        }
    }


    /* =========================
       BACKEND REQUEST
    ========================= */

    function api(path, opts) {
        opts = opts || {};

        var headers = {
            'Content-Type': 'application/json'
        };

        if (getToken()) {
            headers.Authorization = 'Bearer ' + getToken();
        }

        return fetch(CONFIG.API_BASE + path, {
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

                    if (
                        res.status === 401 ||
                        (res.status === 400 && /token/i.test(data.error || ''))
                    ) {
                        setToken('');
                        location.hash = '#/login';

                        throw new Error(
                            'Your session expired. Please sign in again.'
                        );
                    }

                    if (!res.ok || data.success === false) {
                        throw new Error(
                            data.error || 'Something went wrong (' + res.status + ').'
                        );
                    }

                    return data;
                });
        });
    }


    /* =========================
       ROUTER
    ========================= */

    var TITLES = {
        dashboard: 'Dashboard',
        employee: 'Employee',
        'add-employee': 'Add Employee',
        profile: 'Employee Profile',
        payroll: 'Payroll',
        leave: 'Leave',
        message: 'Message',
        report: 'Report',
        settings: 'Settings',
        more: 'More'
    };

    var REAL = {
        login: 1,
        register: 1,
        dashboard: 1,
        employee: 1,
        'add-employee': 1,
        profile: 1
    };

    function route() {
        var parts = location.hash
            .replace(/^#\/?/, '')
            .split('/');

        var r = parts[0] || 'login';
        var rid = decodeURIComponent(parts[1] || '');

        if (r === 'profile' && !rid) {
            location.replace('#/employee');
            return;
        }

        var isPublic =
            r === 'login' ||
            r === 'register';

        if (!isPublic && !TITLES[r]) {
            r = 'dashboard';
        }

        if (!authed() && !isPublic) {
            location.replace('#/login');
            return;
        }

        if (authed() && isPublic) {
            location.replace('#/dashboard');
            return;
        }

        var id = REAL[r] ? r : 'soon';

        document.body.setAttribute('data-page', r);

        $$('.page').forEach(function (page) {
            page.hidden = page.id !== id;
        });

        if (id === 'soon') {
            $('#soon-h').textContent = TITLES[r];
            $('#soon-title').textContent = TITLES[r];
        }

        var navKey =
            r === 'profile' || r === 'add-employee'
                ? 'employee'
                : r;

        $$('[data-r]').forEach(function (link) {

            if (link.getAttribute('data-r') === navKey) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });

        document.title =
            (r === 'login'
                ? 'Sign in'
                : r === 'register'
                    ? 'Create account'
                    : TITLES[r]) +
            ' – Employee Portal';

        window.scrollTo(0, 0);
        document.body.classList.remove('nav-open');

        if (r === 'employee') {
            loadEmployees();
        }

        if (r === 'dashboard') {
            loadDashboard();
        }

        if (r === 'profile') {
            loadProfile(rid);
        }
    }

    window.addEventListener('hashchange', route);


    /* =========================
       LOGIN
    ========================= */

    $('#loginForm').addEventListener('submit', function (e) {
        e.preventDefault();

        var email = $('#u').value.trim();
        var password = $('#p').value;
        var btn = $('#loginForm button[type=submit]');

        if (!email || !password) {
            $('#err').textContent = 'Enter your email and password.';
            return;
        }

        $('#err').textContent = '';
        $('#loginOk').textContent = '';

        if (btn) {
            btn.disabled = true;
        }

        api(CONFIG.LOGIN_PATH, {
            method: 'POST',
            body: {
                email: email,
                password: password
            }
        })

        .then(function (data) {
            setToken(data.token);
            location.hash = '#/dashboard';
            route();
        })

        .catch(function (err) {
            $('#err').textContent = err.message;
        })

        .then(function () {
            if (btn) {
                btn.disabled = false;
            }
        });
    });


    /* =========================
       SHOW / HIDE PASSWORD
    ========================= */

    $$('.eye').forEach(function (btn) {

        btn.addEventListener('click', function () {
            var input = btn.parentNode.querySelector('input');
            var show = input.type === 'password';

            input.type = show ? 'text' : 'password';

            btn.setAttribute(
                'aria-label',
                show ? 'Hide password' : 'Show password'
            );
        });
    });


    /* =========================
       REGISTER
    ========================= */

    $('#registerForm').addEventListener('submit', function (e) {
        e.preventDefault();

        var email = $('#r-email').value.trim();
        var password = $('#r-pass').value;
        var password2 = $('#r-pass2').value;
        var companyId = $('#r-company').value.trim();

        var err = $('#rerr');
        var btn = e.target.querySelector('button[type=submit]');

        err.textContent = '';

        if (!email || !password || !password2 || !companyId) {
            err.textContent = 'Fill in all the fields.';
            return;
        }

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            err.textContent = 'Enter a valid email address.';
            return;
        }

        if (password.length < 8) {
            err.textContent = 'Password must be at least 8 characters.';
            return;
        }

        if (password !== password2) {
            err.textContent = 'The two passwords do not match.';
            return;
        }

        btn.disabled = true;

        api(CONFIG.REGISTER_PATH, {
            method: 'POST',
            body: {
                email: email,
                password: password,
                companyId: companyId
            }
        })

        .then(function () {
            e.target.reset();

            $('#u').value = email;
            $('#p').value = '';

            $('#loginOk').textContent =
                'Account created. Please sign in.';

            location.hash = '#/login';
        })

        .catch(function (error) {
            err.textContent = error.message;
        })

        .then(function () {
            btn.disabled = false;
        });
    });


    /* =========================
       LOGOUT
    ========================= */

    $$('[data-logout]').forEach(function (btn) {

        btn.addEventListener('click', function (e) {
            e.preventDefault();

            setToken('');
            $('#loginForm').reset();

            location.hash = '#/login';
        });
    });


    /* =========================
       BACK BUTTON
    ========================= */

    $$('[data-back]').forEach(function (btn) {

        btn.addEventListener('click', function () {

            if (history.length > 1) {
                history.back();
            } else {
                location.hash = '#/dashboard';
            }
        });
    });


    /* =========================
       PLACEHOLDERS
    ========================= */

    $$('[data-pd]').forEach(function (input) {
        input.placeholder = input.getAttribute('data-pd');
    });


    /* =========================
       MOBILE MENU
    ========================= */

    var menuBtn = $('#menuBtn');

    function navOpen(open) {
        document.body.classList.toggle('nav-open', open);
        menuBtn.setAttribute('aria-expanded', open);

        if (open) {
            var first = $('#sidebar a');

            if (first) {
                first.focus();
            }
        }
    }

    menuBtn.addEventListener('click', function () {
        navOpen(
            !document.body.classList.contains('nav-open')
        );
    });

    $('#sideClose').addEventListener('click', function () {
        navOpen(false);
        menuBtn.focus();
    });

    $('#scrim').addEventListener('click', function () {
        navOpen(false);
    });

    $$('#sidebar a').forEach(function (link) {

        link.addEventListener('click', function () {
            navOpen(false);
        });
    });

    document.addEventListener('keydown', function (e) {

        if (
            e.key === 'Escape' &&
            document.body.classList.contains('nav-open')
        ) {
            navOpen(false);
            menuBtn.focus();
        }
    });

    window
        .matchMedia('(min-width:900px)')
        .addEventListener('change', function (e) {

            if (e.matches) {
                navOpen(false);
            }
        });


    /* =========================
       EMPLOYEE HELPERS
    ========================= */

    function initials(name) {
        return name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(function (word) {
                return word[0].toUpperCase();
            })
            .join('');
    }

    function empRow(emp) {
        var tr = document.createElement('tr');

        function td(className, node) {
            var cell = document.createElement('td');

            cell.className = className;
            cell.appendChild(node);
            tr.appendChild(cell);
        }

        var link = document.createElement('a');

        link.href =
            '#/profile/' +
            encodeURIComponent(emp._id || '');

        var avatar = document.createElement('span');
        avatar.className = 'av';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = initials(emp.fullName || '?');

        var name = document.createElement('span');
        name.textContent = emp.fullName || '';

        link.appendChild(avatar);
        link.appendChild(name);

        td('c-name', link);

        td(
            'c-job',
            document.createTextNode(emp.jobTitle || '')
        );

        td(
            'c-dep',
            document.createTextNode(emp.department || '')
        );

        var status = document.createElement('span');

        status.className =
            'status ' +
            String(emp.status || 'Active').toLowerCase();

        status.textContent = emp.status || 'Active';

        td('c-st', status);

        return tr;
    }


    /* =========================
       LOAD EMPLOYEES
    ========================= */

    function loadEmployees() {
        var body = $('#empTable tbody');
        var msg = $('#empMsg');

        msg.hidden = false;
        msg.textContent = 'Loading employees…';

        body.innerHTML = '';

        api(CONFIG.EMPLOYEES_PATH)

        .then(function (res) {
            var list = res.data || [];

            list.forEach(function (employee) {
                body.appendChild(empRow(employee));
            });

            msg.hidden = list.length > 0;

            msg.textContent =
                'No employees yet. Click “Add Employee” to create the first one.';

            empSearch.value = '';
            $('#empNone').hidden = true;
        })

        .catch(function (err) {
            msg.hidden = false;
            msg.textContent = err.message;
        });
    }


    /* =========================
       TIME AGO
    ========================= */

    function timeAgo(date) {
        var seconds =
            Math.max(
                0,
                (Date.now() - new Date(date).getTime()) / 1000
            );

        var minutes = Math.floor(seconds / 60);
        var hours = Math.floor(minutes / 60);
        var days = Math.floor(hours / 24);

        if (minutes < 1) {
            return 'Just now';
        }

        if (minutes < 60) {
            return minutes +
                (minutes === 1 ? 'min ago' : 'mins ago');
        }

        if (hours < 24) {
            return hours +
                (hours === 1 ? 'hr ago' : 'hrs ago');
        }

        if (days === 1) {
            return 'A day ago';
        }

        return days + ' days ago';
    }


    /* =========================
       DASHBOARD
    ========================= */

    function loadDashboard() {
        var list = $('#actList');

        var employeesRequest =
            api(CONFIG.EMPLOYEES_PATH);

        var payrollRequest =
            api(CONFIG.PAYROLL_PATH)

            .catch(function () {
                return {
                    data: []
                };
            });

        Promise
            .all([employeesRequest, payrollRequest])

            .then(function (results) {

                var employees = results[0].data || [];
                var payrolls = results[1].data || [];
                var items = [];

                $('#statEmp').textContent =
                    employees.length;


                /* Employee activity */

                employees.forEach(function (employee) {

                    items.push({
                        at: employee.createdAt,
                        name: employee.fullName || '?',
                        title: 'New employee added',
                        text:
                            (employee.fullName || 'An employee') +
                            ' was added to the system'
                    });
                });


                /* Payroll activity */

                payrolls.forEach(function (payroll) {

                    var who =
                        payroll.employee &&
                        payroll.employee.fullName
                            ? payroll.employee.fullName
                            : 'An employee';

                    var period =
                        payroll.payperiod ||
                        payroll.payPeriod;

                    items.push({
                        at: payroll.createdAt,
                        name: who,
                        title: 'Payroll generated',

                        text:
                            who +
                            (period ? ' – ' + period : '') +
                            ' payroll (' +
                            String(
                                payroll.status || 'Draft'
                            ).toLowerCase() +
                            ')'
                    });
                });


                /* Show latest four activities */

                items = items
                    .filter(function (item) {
                        return item.at;
                    })

                    .sort(function (a, b) {
                        return (
                            new Date(b.at) -
                            new Date(a.at)
                        );
                    })

                    .slice(0, 4);


                list.innerHTML = '';

                if (!items.length) {
                    var empty =
                        document.createElement('li');

                    empty.textContent =
                        'No recent activity yet.';

                    list.appendChild(empty);
                    return;
                }


                items.forEach(function (item) {

                    var li =
                        document.createElement('li');

                    var avatar =
                        document.createElement('span');

                    avatar.className = 'av';

                    avatar.setAttribute(
                        'aria-hidden',
                        'true'
                    );

                    avatar.textContent =
                        initials(item.name);


                    var text =
                        document.createElement('div');

                    text.className = 'tx';


                    var title =
                        document.createElement('strong');

                    title.textContent =
                        item.title;


                    var detail =
                        document.createElement('small');

                    detail.textContent =
                        item.text;


                    text.appendChild(title);
                    text.appendChild(detail);


                    var time =
                        document.createElement('time');

                    time.textContent =
                        timeAgo(item.at);


                    li.appendChild(avatar);
                    li.appendChild(text);
                    li.appendChild(time);

                    list.appendChild(li);
                });
            })

            .catch(function () {
                /* Keep sample content if backend cannot be reached */
            });
    }


    /* =========================
       PROFILE HELPERS
    ========================= */

    function setF(name, value) {
        var element =
            $('[data-f="' + name + '"]');

        if (!element) {
            return;
        }

        element.textContent =
            value === undefined ||
            value === null ||
            value === ''
                ? '—'
                : value;
    }

    function fmtDate(date) {
        var value = new Date(date);

        if (isNaN(value)) {
            return '—';
        }

        return value.toLocaleDateString(
            undefined,
            {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            }
        );
    }


    /* =========================
       EMPLOYEE PROFILE
    ========================= */

    function loadProfile(id) {

        if (!id) {
            return;
        }

        var avatar = $('#pAvatar');

        avatar.innerHTML = '';

        $('#pName').textContent = 'Loading…';
        $('#pRole').textContent = '';

        [
            'name',
            'email',
            'phone',
            'empid',
            'job',
            'dept',
            'type',
            'start',
            'status',
            'freq'
        ].forEach(function (key) {
            setF(key, '—');
        });

        pick(tabs[0], true);

        api(
            CONFIG.EMPLOYEES_PATH +
            '/' +
            encodeURIComponent(id)
        )

        .then(function (res) {
            var employee = res.data || {};

            var initialsAvatar =
                document.createElement('span');

            initialsAvatar.className = 'av';

            initialsAvatar.textContent =
                initials(employee.fullName || '?');

            avatar.appendChild(initialsAvatar);


            $('#pName').textContent =
                employee.fullName || '—';

            $('#pRole').textContent =
                [
                    employee.jobTitle,
                    employee.department
                ]
                .filter(Boolean)
                .join(' - ');


            setF('name', employee.fullName);
            setF('email', employee.email);
            setF('phone', employee.phone);
            setF('empid', employee.employeeId);

            setF('job', employee.jobTitle);
            setF('dept', employee.department);
            setF('type', employee.employmentType);

            setF(
                'start',
                employee.startDate
                    ? fmtDate(employee.startDate)
                    : ''
            );

            setF('status', employee.status);


            return api(
                CONFIG.SALARY_PATH +
                '/' +
                encodeURIComponent(id)
            )

            .then(function (salary) {

                setF(
                    'freq',
                    salary.data &&
                    salary.data.paymentFrequency
                );
            })

            .catch(function () {
                /* No salary record yet */
            });
        })

        .catch(function (err) {
            $('#pName').textContent =
                err.message;
        });
    }


    /* =========================
       EMPLOYEE SEARCH
    ========================= */

    var empSearch = $('#empSearch');

    empSearch.addEventListener('input', function () {

        var search =
            empSearch.value
                .trim()
                .toLowerCase();

        var shown = 0;

        $$('#empTable tbody tr').forEach(
            function (row) {

                var match =
                    row.textContent
                        .toLowerCase()
                        .indexOf(search) !== -1;

                row.hidden = !match;

                if (match) {
                    shown++;
                }
            }
        );

        $('#empNone').hidden = shown > 0;
    });


    /* =========================
       PROFILE TABS
    ========================= */

    var tabs = $$('.tab');

    function pick(tab, quiet) {

        tabs.forEach(function (item) {

            var selected =
                item === tab;

            item.setAttribute(
                'aria-selected',
                selected
            );

            item.tabIndex =
                selected ? 0 : -1;

            document.getElementById(
                item.getAttribute('aria-controls')
            ).hidden = !selected;
        });

        if (!quiet) {
            tab.focus();
        }
    }

    tabs.forEach(function (tab, index) {

        tab.addEventListener(
            'click',
            function () {
                pick(tab);
            }
        );

        tab.addEventListener(
            'keydown',
            function (e) {

                if (e.key === 'ArrowRight') {
                    pick(
                        tabs[
                            (index + 1) %
                            tabs.length
                        ]
                    );
                }

                if (e.key === 'ArrowLeft') {
                    pick(
                        tabs[
                            (index + tabs.length - 1) %
                            tabs.length
                        ]
                    );
                }
            }
        );
    });


    /* =========================
       QUICK ACTION MESSAGE
    ========================= */

    var toast = $('#toast');
    var tm;

    $$('[data-msg]').forEach(function (btn) {

        btn.addEventListener('click', function () {

            toast.textContent =
                btn.getAttribute('data-msg');

            toast.classList.add('on');

            clearTimeout(tm);

            tm = setTimeout(function () {
                toast.classList.remove('on');
            }, 2200);
        });
    });


    /* =========================
       QUICK ACTION NAVIGATION
    ========================= */

    $$('[data-go]').forEach(function (btn) {

        btn.addEventListener('click', function () {

            location.hash =
                btn.getAttribute('data-go');
        });
    });


    /* =========================
       ADD EMPLOYEE
    ========================= */

    $('#addForm').addEventListener(
        'submit',
        function (e) {

            e.preventDefault();

            var form = e.target;

            var value = function (name) {
                return form.elements[name]
                    .value
                    .trim();
            };

            var err = $('#addErr');

            var btn =
                form.querySelector(
                    'button[type=submit]'
                );

            err.textContent = '';


            var payload = {
                employeeId: value('empid'),
                fullName: value('name'),
                jobTitle: value('job'),
                department: value('dept'),
                employmentType: value('type'),
                startDate: value('start'),

                companyId:
                    CONFIG.COMPANY_ID ||
                    tokenData().companyId,

                phone: value('phone'),
                email: value('email')
            };


            btn.disabled = true;


            api(CONFIG.EMPLOYEES_PATH, {
                method: 'POST',
                body: payload
            })

            .then(function () {

                form.reset();

                toast.textContent =
                    'Employee added.';

                toast.classList.add('on');

                clearTimeout(tm);

                tm = setTimeout(
                    function () {
                        toast.classList.remove('on');
                    },
                    2200
                );

                location.hash =
                    '#/employee';
            })

            .catch(function (error) {
                err.textContent =
                    error.message;
            })

            .then(function () {
                btn.disabled = false;
            });
        }
    );


    /* =========================
       START APP
    ========================= */

    route();

})();