/* Payslip Page */

/*
    GET /api/payroll
    Get all payroll records.

    GET /api/employees/:id
    Get employee information.

    GET /api/salary/:id
    Get salary type and deductions.

    PATCH /api/payroll/:id
    Save payroll changes.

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

    /* Get Payroll ID from URL */

    var id = new URLSearchParams(
        location.search
    ).get('id');

    /* Redirect If Payroll ID Is Missing */

    if (!id) {
        location.replace('payroll.html');
        return;
    }

    /* Get HTML Elements */

    var msg = $('#sMsg');
    var form = $('#sForm');
    var err = $('#sErr');
    var saveBtn = $('#sSave');

    /* Get Salary Input Fields */

    var F = {
        base: $('#fBase'),
        ded: $('#fDed'),
        extra: $('#fExtra'),
        tax: $('#fTax'),
        net: $('#fNet')
    };

    /* Store Current Payroll Record */

    var current = null;

    /* Get Payroll Period */

    
function periodOf(p) {
  // Check the possible field names for the payroll period.
  var v =
    p.payperiod ||
    p.payPeriod ||
    p.period ||
    p.month ||
    p.payrollPeriod ||
    p.paymentDate ||
    p.createdAt ||
    "";

  // If no period was found, search for other possible field names.
  if (!v) {
    Object.keys(p).some(function (k) {
      if (
        /period|month|date|createdat|updatedat/i.test(k) &&
        typeof p[k] === "string" &&
        p[k]
      ) {
        v = p[k];
        return true;
      }

      return false;
    });
  }

  // Convert the value to a string.
  var s = String(v);

  // Check if the value starts with YYYY-MM.
  var d = /^(\d{4})-(\d{2})/.exec(s);

  if (d) {
    return d[1] + "-" + d[2];
  }

  // Try converting other date formats.
  // Examples: "October 2026" or "Oct 2026".
  var t = s ? new Date(s) : null;

  if (t && !isNaN(t)) {
    return (
      t.getFullYear() +
      "-" +
      ("0" + (t.getMonth() + 1)).slice(-2)
    );
  }

  // Return the original value if it cannot be converted.
  return s;
}


    /* Get Employee or Payroll ID */

    function idOf(x) {
        return x && (x._id || x);
    }

    /* Convert Value to Number */

    function num(v) {
        return Number(v) || 0;
    }

    /* Format Money */

    /*
        Example:
        530000 becomes ₦530,000.00
    */

    function money(n) {

        return '₦' + Number(
            n || 0
        ).toLocaleString('en-NG', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    /* Read Money Input */

    function read(input) {

        var n = parseFloat(
            String(input.value).replace(/[₦,\s]/g, '')
        );

        return isFinite(n) && n >= 0
            ? n
            : 0;
    }

    /* Validate Money Input */

    function valid(input) {

        var t = String(
            input.value
        ).replace(/[₦,\s]/g, '');

        return t === '' || (
            isFinite(Number(t)) &&
            Number(t) >= 0
        );
    }

    /* Format Payroll Month */

    function monthName(per) {

        var m = /^(\d{4})-(\d{2})$/.exec(per);

        return m
            ? new Date(
                +m[1],
                +m[2] - 1,
                1
            ).toLocaleDateString('en-US', {
                month: 'long'
            })
            : (per || 'This month');
    }

    /* Calculate Net Salary */

    function recalc() {

        F.net.value = money(
            read(F.base) +
            read(F.extra) -
            read(F.ded) -
            read(F.tax)
        );
    }

    /* Update Net Salary When Inputs Change */

    ['base', 'ded', 'extra', 'tax'].forEach(function (k) {

        /* Recalculate While Typing */

        F[k].addEventListener('input', recalc);

        /* Format Amount When Input Loses Focus */

        F[k].addEventListener('blur', function () {

            if (valid(F[k])) {

                F[k].value = money(
                    read(F[k])
                );

                recalc();
            }
        });
    });

    /* Display Employee Payroll Information */

    function show(p, emp, sal, mine) {

        /* Store Current Payroll */

        current = p;

        /* Combine Employee Information */

        var e = Object.assign(
            {},
            p.employee && typeof p.employee === 'object'
                ? p.employee
                : {},
            emp || {}
        );

        /* Get Employee Name */

        var name = HR.empName(e) || 'Employee';

        /* Update Browser Page Title */

        document.title =
            name + ' – Payroll Information';

        /* Display Employee Profile Picture */

        var ph = $('#sPhoto');

        ph.innerHTML = '';

        if (e.profileImage) {

            var im = document.createElement('img');

            im.alt = '';

            im.src = HR.photoUrl(e.profileImage);

            /* Show Initials If Image Fails */

            im.onerror = function () {

                ph.textContent = HR.initials(name);
            };

            ph.appendChild(im);

        } else {

            /* Show Initials If No Image Exists */

            ph.textContent = HR.initials(name);
        }

        /* Display Employee Name */

        $('#sName').textContent = name;

        /* Display Employee ID */

        $('#sEmpId').textContent =
            e.employeeId || '—';

        /* Display Department */

        $('#sDept').textContent =
            e.department || '—';

        /* Display Payment Frequency */

        $('#sType').textContent =
            (sal && sal.paymentFrequency) || '—';

        /* Calculate Salary Deductions */

        /*
            The backend stores total deductions.

            The salary record contains individual
            deductions, allowing Tax to be shown
            separately.
        */

        var total = num(p.totalDeductions);

        var tax = 0;

        /* Calculate Tax From Salary Deductions */

        if (
            sal &&
            Array.isArray(sal.deductions)
        ) {

            tax = sal.deductions

                .filter(function (d) {

                    return /tax/i.test(
                        d.name || ''
                    );
                })

                .reduce(function (s, d) {

                    return s + num(d.amount);

                }, 0);
        }

        /* Use Payroll Tax If Available */

        if (p.tax !== undefined) {

            tax = num(p.tax);
        }

        /* Get Base Salary */

        var base = num(
            p.baseSalary !== undefined
                ? p.baseSalary
                : p.grossPay
        );

        /* Get Extra Payments */

        var extra = p.extras !== undefined
            ? num(p.extras)
            : Math.max(
                0,
                num(p.grossPay) - base
            );

        /* Display Base Salary */

        F.base.value = money(base);

        /* Display Extra Payments */

        F.extra.value = money(extra);

        /* Display Tax */

        F.tax.value = money(tax);

        /* Display Other Deductions */

        F.ded.value = money(
            Math.max(0, total - tax)
        );

        /* Calculate Net Salary */

        recalc();

        /* Set Up Payroll Month Dropdown */

        var sel = $('#sMonth');

        var years = {};

        /* Find Available Payroll Years */

        mine.forEach(function (x) {

            years[
                (/^(\d{4})/.exec(periodOf(x)) || [])[1]
            ] = 1;
        });

        /* Check If Payroll Covers Multiple Years */

        var manyYears =
            Object.keys(years).length > 1;

        /* Clear Existing Month Options */

        sel.innerHTML = '';

        /* Add Available Payroll Months */

        mine.forEach(function (x) {

            var o = document.createElement('option');

            /* Set Payroll ID */

            o.value = x._id;

            /* Display Month and Year */

            o.textContent =
                monthName(periodOf(x)) +
                (
                    manyYears
                        ? ' ' +
                          (
                              /^(\d{4})/.exec(periodOf(x)) ||
                              ['', '']
                          )[1]
                        : ''
                );

            /* Select Current Payroll Month */

            if (x._id === p._id) {

                o.selected = true;
            }

            /* Add Month Option */

            sel.appendChild(o);
        });

        /* Display Payroll Form */

        msg.hidden = true;

        form.hidden = false;
    }

    /* Change Payroll Month */

    $('#sMonth').addEventListener('change', function () {

        location.href =
            'payslip.html?id=' +
            encodeURIComponent(this.value);
    });

    /* Save Payroll Information */

    form.addEventListener('submit', function (ev) {

        /* Prevent Page Refresh */

        ev.preventDefault();

        /* Clear Previous Error */

        err.textContent = '';

        /* Validate Salary Inputs */

        for (var k in F) {

            if (
                k !== 'net' &&
                !valid(F[k])
            ) {

                err.textContent =
                    'Amounts must be positive numbers.';

                F[k].focus();

                return;
            }
        }

        /* Read Salary Values */

        var base = read(F.base);

        var extra = read(F.extra);

        var ded = read(F.ded);

        var tax = read(F.tax);

        /* Disable Save Button */

        saveBtn.disabled = true;

        /* Send Payroll Changes to Backend */

        HR.api(
            CFG.PAYROLL_PATH +
                '/' +
                encodeURIComponent(current._id),
            {
                method: 'PATCH',

                body: {
                    baseSalary: base,
                    extras: extra,
                    deductions: ded,
                    tax: tax,
                    totalDeductions: ded + tax,
                    grossPay: base + extra,
                    netPay: base + extra - ded - tax
                }
            }
        )

        /* Handle Successful Save */

        .then(function () {

            HR.toast('Payroll saved.');
        })

        /* Handle Save Error */

        .catch(function (e) {

            err.textContent =
                /\((404|405)\)/.test(e.message)
                    ? 'The backend cannot save payroll changes yet (it needs a PATCH /api/payroll/:id route).'
                    : e.message;
        })

        /* Enable Save Button Again */

        .then(function () {

            saveBtn.disabled = false;
        });
    });

    /* Load Payroll Information */

    HR.api(CFG.PAYROLL_PATH)

    .then(function (res) {

        /* Get All Payroll Records */

        var all = res.data || [];

        /* Find Selected Payroll Record */

        var p = all.filter(function (x) {

            return x._id === id;

        })[0];

        /* Check If Payroll Exists */

        if (!p) {

            throw new Error(
                'This payroll record was not found.'
            );
        }

        /* Get Employee ID */

        var empId = idOf(p.employee);

        /* Find Other Payroll Months for Employee */

        var mine = all

            .filter(function (x) {

                return idOf(x.employee) === empId;
            })

            .sort(function (a, b) {

                return periodOf(a) < periodOf(b)
                    ? -1
                    : 1;
            });

        /* Load Employee and Salary Information */

        return Promise.all([

            /* Get Employee Information */

            HR.api(
                CFG.EMPLOYEES_PATH +
                    '/' +
                    encodeURIComponent(empId)
            )

            .then(function (r) {

                return r.data || {};
            })

            .catch(function () {

                return {};
            }),

            /* Get Salary Information */

            HR.api(
                CFG.SALARY_PATH +
                    '/' +
                    encodeURIComponent(empId)
            )

            .then(function (r) {

                return r.data || {};
            })

            .catch(function () {

                return {};
            })

        ])

        /* Display Payroll Information */

        .then(function (r) {

            show(
                p,
                r[0],
                r[1],
                mine
            );
        });
    })

    /* Handle Payroll Loading Error */

    .catch(function (e) {

        msg.textContent = e.message;
    });

})();