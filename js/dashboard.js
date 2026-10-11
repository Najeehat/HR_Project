
/* Dashboard Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Dashboard Greeting */

    function greet(name) {
        var h = new Date().getHours();

        $('#greet').textContent = 'Good ' +
            (h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening') +
            ' ' + String(name || '').split(' ')[0];
    }

    /* Display User Name */

    greet(HR.user().name);

    HR.me()
        .then(function (d) {
            greet(d.name);
        })
        .catch(function () {});

    /* Recent Activity List */

    var list = $('#actList');

    /* Load Dashboard Data from Backend */

    HR.loadActivity()
        .then(function (act) {

            /* Total Employees */

            $('#statEmp').textContent = act.employees.length;

            /* Pending Leave Requests */

            $('#statLeave').textContent = act.leaves.filter(function (l) {
                return l.status === 'Pending';
            }).length;

            /* Monthly Payroll */

            if (act.payrolls === null) {
                $('#statPay').textContent = '—';
            } else {
                var now = new Date();

                /* Get Payroll Records for Current Month */

                var total = act.payrolls
                    .filter(function (p) {
                        var d = new Date(p.createdAt);

                        return d.getMonth() === now.getMonth() &&
                               d.getFullYear() === now.getFullYear();
                    })

                    /* Calculate Total Net Pay */

                    .reduce(function (sum, p) {
                        return sum + (Number(p.netPay) || 0);
                    }, 0);

                /* Display Total Payroll */

                $('#statPay').textContent = HR.fmtMoney(total);
            }

            /* Clear Previous Activities */

            list.innerHTML = '';

            /* Display Four Most Recent Activities */

            var items = act.items.slice(0, 4);

            /* Show Message When No Activities Exist */

            if (!items.length) {
                list.innerHTML = '<li class="soon">No recent activity yet.</li>';
                return;
            }

            /* Create Recent Activity Items */

            items.forEach(function (i) {

                /* Create List Item */

                var li = document.createElement('li');

                /* Employee Avatar */

                var av = document.createElement('span');

                av.className = 'av';
                av.setAttribute('aria-hidden', 'true');
                av.textContent = HR.initials(i.name);

                /* Activity Text Container */

                var tx = document.createElement('div');

                tx.className = 'tx';

                /* Activity Title */

                var st = document.createElement('strong');

                st.textContent = i.title;

                /* Activity Description */

                var sm = document.createElement('small');

                sm.textContent = i.text;

                /* Add Title and Description */

                tx.appendChild(st);
                tx.appendChild(sm);

                /* Activity Time */

                var t = document.createElement('time');

                t.textContent = HR.timeAgo(i.at);

                /* Add Elements to List Item */

                li.appendChild(av);
                li.appendChild(tx);
                li.appendChild(t);

                /* Display Activity */

                list.appendChild(li);
            });
        })

        /* Handle Backend Errors */

        .catch(function (err) {
            list.innerHTML = '';

            var li = document.createElement('li');

            li.className = 'soon';
            li.textContent = err.message;

            list.appendChild(li);
        });
})();
