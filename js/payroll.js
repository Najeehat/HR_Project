/* Payroll Page */

/*
    GET /api/payroll
    Get all payroll records (Admin only).

    PATCH /api/payroll/:id/payment
    Mark an employee as Paid or undo payment.

    Note:
    The backend may still need to add the PATCH route.
*/

(function () {

    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var CFG = window.HR_CONFIG;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Get HTML Elements */

    var body = $('#pTable tbody');
    var msg = $('#pMsg');
    var none = $('#pNone');
    var search = $('#pSearch');

    /* Store Payroll Records */

    var rows = [];

    /* Get Payroll Period */

    function periodOf(p) {
        return p.payperiod || p.payPeriod || '';
    }

    /* Check If Payroll Is Paid */

    function isPaid(p) {
        return p.status === 'Paid';
    }

    /* Get Employee Salary */

    function pay(p) {
        return Number(
            p.baseSalary !== undefined
                ? p.baseSalary
                : p.grossPay
        ) || 0;
    }

    /* Format Payroll Period */

    /*
        Example:
        "2026-07" becomes "July 1-31, 2026".

        Other formats are displayed as returned
        by the backend.
    */

    function periodLabel(per) {

        var m = /^(\d{4})-(\d{2})$/.exec(per);

        if (!m) {
            return per || '—';
        }

        /* Get Year and Month */

        var y = +m[1];
        var mo = +m[2] - 1;

        /* Get Last Day of Month */

        var last = new Date(
            y,
            mo + 1,
            0
        ).getDate();

        /* Format Month Name */

        return new Date(
            y,
            mo,
            1
        ).toLocaleDateString('en-US', {
            month: 'long'
        }) + ' 1-' + last + ', ' + y;
    }

    /* Get Current Payroll Records */

    /*
        Show every employee once, using their
        newest payroll record. The period shown
        at the top is the newest one found.
    */

    function currentRows(all) {

        var latest = {};
        var best = '';
        var bestAt = -1;

        all.forEach(function (p) {

            /* Get Employee ID */

            var emp = p.employee && p.employee._id
                ? p.employee._id
                : p.employee;

            var key = emp || p._id;

            /* Get Payroll Creation Date */

            var t = new Date(
                p.createdAt || 0
            ).getTime() || 0;

            /* Keep Newest Record For Each Employee */

            if (!latest[key] || t >= latest[key].t) {
                latest[key] = { t: t, p: p };
            }

            /* Find Newest Payroll Period */

            if (t > bestAt) {
                bestAt = t;
                best = periodOf(p);
            }
        });

        return {
            period: best,

            list: Object.keys(latest).map(function (k) {
                return latest[k].p;
            })
        };
    }

    /* Display Payroll Summary */

    function summary(period) {

        /* Calculate Payroll Totals */

        var sum = function (k) {

            return rows.reduce(function (s, p) {

                return s + (Number(p[k]) || 0);

            }, 0);
        };

        /* Display Payroll Period */

        $('#sPeriod').textContent = periodLabel(period);

        /* Display Number of Employees */

        $('#sCount').textContent = rows.length;

        /* Display Gross Payroll */

        $('#sGross').textContent = HR.fmtMoney(
            sum('grossPay')
        );

        /* Display Total Deductions */

        $('#sDed').textContent = HR.fmtMoney(
            sum('totalDeductions')
        );

        /* Display Net Payroll */

        $('#sNet').textContent = HR.fmtMoney(
            sum('netPay')
        );
    }

    /* Create Payroll Table Cell */

    function td(tr, cls, node) {

        var c = document.createElement('td');

        c.className = cls;

        c.appendChild(node);

        tr.appendChild(c);

        return c;
    }

    /* Display Employee Payroll Table */

    function draw() {

        /* Get Search Text */

        var q = search.value.trim().toLowerCase();

        /* Clear Previous Table Rows */

        body.innerHTML = '';

        /* Filter Employees by Name */

        var shown = rows.filter(function (p) {

            return !q ||
                HR.empName(
                    p.employee || {}
                ).toLowerCase().indexOf(q) !== -1;
        });

        /* Display Each Employee */

        shown.forEach(function (p) {

            /* Get Employee Information */

            var e = p.employee || {};

            /* Create Table Row */

            var tr = document.createElement('tr');

            /* Create Employee Name Link */

            var a = document.createElement('a');

            a.textContent = HR.empName(e) || 'Employee';

            a.href =
                'payslip.html?id=' +
                encodeURIComponent(p._id);

            /* Add Employee Name */

            td(tr, 'c-name', a);

            /* Add Employee Department */

            td(
                tr,
                'c-dep',
                document.createTextNode(
                    e.department || '—'
                )
            );

            /* Add Employee Salary */

            td(
                tr,
                'c-sal',
                document.createTextNode(
                    HR.fmtMoney(pay(p))
                )
            );

            /* Check Payment Status */

            var paid = isPaid(p);

            /* Create Payment Status Label */

            var sp = document.createElement('span');

            sp.className =
                'spill ' + (paid ? 'paid' : 'unpaid');

            sp.textContent =
                paid ? 'Paid' : 'Unpaid';

            /* Add Payment Status */

            td(tr, 'c-st', sp);

            /* Create Payment Action Button */

            var b = document.createElement('button');

            b.type = 'button';

            b.className = 'lnk';

            /* Set Button Text */

            b.textContent =
                paid ? 'Undo' : 'Mark Paid';

            /* Handle Payment Button Click */

            b.addEventListener('click', function () {

                setPaid(p, !paid, b);

            });

            /* Add Payment Action */

            td(tr, 'c-act', b);

            /* Add Employee Row to Table */

            body.appendChild(tr);
        });

        /* Show Message If Search Has No Results */

        none.hidden =
            shown.length > 0 || !rows.length;
    }

    /* Update Employee Payment Status */

    function setPaid(p, makePaid, btn) {

        /* Disable Button While Updating */

        btn.disabled = true;

        /* Determine New Payment Status */

        var next = makePaid
            ? 'Paid'
            : 'Finalized';

        /* Send Payment Update to Backend */

        HR.api(
            CFG.PAYROLL_PATH +
                '/' +
                encodeURIComponent(p._id) +
                '/payment',
            {
                method: 'PATCH',

                body: {
                    status: next,

                    paymentDate: makePaid
                        ? new Date().toISOString().slice(0, 10)
                        : null
                }
            }
        )

        /* Handle Successful Payment Update */

        .then(function (res) {

            /* Update Local Payroll Status */

            p.status =
                (res && res.data && res.data.status) ||
                next;

            /* Display Success Message */

            HR.toast(
                makePaid
                    ? 'Marked as paid.'
                    : 'Payment undone.'
            );

            /* Refresh Payroll Table */

            draw();
        })

        /* Handle Payment Update Error */

        .catch(function (err) {

            /* Enable Button Again */

            btn.disabled = false;

            /* Display Error Message */

            HR.toast(
                /\((404|405)\)/.test(err.message)
                    ? 'The backend cannot update payment status yet (it needs a PATCH /api/payroll/:id/payment route).'
                    : err.message
            );
        });
    }

    /* Search Employees */

    search.addEventListener('input', draw);

    /* Load Payroll Records from Backend */

    HR.api(CFG.PAYROLL_PATH)

    .then(function (res) {

        /* Get Current Payroll Period */

        var cur = currentRows(res.data || []);

        /* Store Payroll Records */

        rows = cur.list;

        /* Check If Payroll Records Exist */

        if (!rows.length) {

            msg.textContent =
                'No payroll has been generated yet.';

            summary('');

            $('#sPeriod').textContent = '—';

            return;
        }

        /* Hide Message */

        msg.hidden = true;

        /* Display Payroll Summary */

        summary(cur.period);

        /* Display Employee Payroll Table */

        draw();
    })

    /* Handle Payroll Loading Error */

    .catch(function (err) {

        msg.textContent = err.message;

    });

})();