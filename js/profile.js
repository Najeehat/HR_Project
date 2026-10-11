
/* Employee Profile Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var $$ = HR.$$;
    var CFG = window.HR_CONFIG;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Get Employee ID from URL */

    var id = new URLSearchParams(location.search).get('id');

    /* Redirect If Employee ID Is Missing */

    if (!id) {
        location.replace('employees.html');
        return;
    }

    /* Store Current Employee */

    var current = null;

    /* Display Employee Information */

    function setF(name, val, cls) {
        var el = $('[data-f="' + name + '"]');

        if (!el) return;

        /* Display Value or Placeholder */

        el.textContent =
            (val === undefined || val === null || val === '')
                ? '—'
                : val;

        /* Update CSS Class If Provided */

        if (cls !== undefined) {
            el.className = cls;
        }
    }

    /* Employee Profile Tabs */

    var tabs = $$('.ptab');

    /* Switch Between Tabs */

    function pick(t) {
        tabs.forEach(function (x) {

            var on = x === t;

            /* Update Selected Tab */

            x.setAttribute('aria-selected', on);

            x.tabIndex = on ? 0 : -1;

            /* Show Selected Tab Content */

            document.getElementById(
                x.getAttribute('aria-controls')
            ).hidden = !on;
        });

        /* Focus Selected Tab */

        t.focus();
    }

    /* Tab Click and Keyboard Navigation */

    tabs.forEach(function (t, i) {

        /* Change Tab When Clicked */

        t.addEventListener('click', function () {
            pick(t);
        });

        /* Navigate Tabs Using Arrow Keys */

        t.addEventListener('keydown', function (e) {

            if (e.key === 'ArrowRight') {
                pick(tabs[(i + 1) % tabs.length]);
            }

            if (e.key === 'ArrowLeft') {
                pick(tabs[(i + tabs.length - 1) % tabs.length]);
            }
        });
    });

    /* Display Employee Profile */

    function show(e) {

        /* Store Employee Information */

        current = e;

        /* Get Employee Name and Status */

        var name = HR.empName(e);
        var state = HR.empStatus(e);

        /* Get Profile Photo Container */

        var ph = $('#pPhoto');

        ph.innerHTML = '';

        /* Display Employee Photo */

        if (e.profileImage) {

            var im = document.createElement('img');

            im.alt = '';

            im.src = HR.photoUrl(e.profileImage);

            /* Show Initials If Photo Fails */

            im.onerror = function () {
                ph.textContent = HR.initials(name);
            };

            ph.appendChild(im);

        } else {

            /* Display Initials If No Photo Exists */

            ph.textContent = HR.initials(name);
        }

        /* Display Employee Name */

        $('#pName').textContent = name || '—';

        /* Update Browser Title */

        document.title =
            (name || 'Profile') + ' – Employee Portal';

        /* Employee Personal Information */

        setF(
            'dob',
            e.dateOfBirth ? HR.fmtShort(e.dateOfBirth) : ''
        );

        setF('empid', e.employeeId);

        setF('type', e.employmentType);

        /* Employment Start Date */

        setF(
            'start',
            e.startDate ? HR.fmtShort(e.startDate) : ''
        );

        setF(
            'start2',
            e.startDate ? HR.fmtLong(e.startDate) : ''
        );

        /* Employee Contact Information */

        setF('phone', e.phone);

        setF('email', e.email);

        /* Employee Status */

        setF('status', state, state.toLowerCase());

        /* Employee Department and Job Title */

        setF('dept', e.department);

        setF('job', e.jobTitle);

        /* Employee Leave Balance */

        var lb = e.leaveBalance || {};

        /* Get Leave Balance Value */

        var pickL = function (k) {
            return lb[k] !== undefined
                ? lb[k]
                : lb[k.charAt(0).toUpperCase() + k.slice(1)];
        };

        /* Display Leave Balances */

        setF('l-annual', pickL('annual'));

        setF('l-sick', pickL('sick'));

        setF('l-maternity', pickL('maternity'));

        setF('l-casual', pickL('casual'));

        /* Update Activate or Deactivate Button */

        $('#deactText').textContent =
            state === 'Inactive' ? 'Activate' : 'Deactivate';
    }

    /* Load Employee Information from Backend */

    HR.api(
        CFG.EMPLOYEES_PATH + '/' + encodeURIComponent(id)
    )
    .then(function (res) {

        /* Display Employee Profile */

        show(res.data || {});

        /* Load Employee Salary */

        return HR.api(
            CFG.SALARY_PATH + '/' + encodeURIComponent(id)
        )
        .then(function (s) {

            var d = s.data || {};

            /* Display Basic Salary */

            setF(
                'base',
                d.baseSalary !== undefined
                    ? HR.fmtMoney(d.baseSalary)
                    : ''
            );

            /* Display Payment Frequency */

            setF('freq', d.paymentFrequency);
        })

        /* Handle Missing Salary Record */

        .catch(function () {

            /* Keep Default Placeholders */

        });
    })

    /* Handle Employee Loading Errors */

    .catch(function (err) {
        $('#pName').textContent = err.message;
    });

    /* Edit Employee Button */

    $('#editBtn').href =
        'edit-employee.html?id=' + encodeURIComponent(id);

    /* Activate and Deactivate Confirmation Dialog */

    var dlg = $('#confirmDlg');
    var ok = $('#dlgOk');

    /* Open Confirmation Dialog */

    $('#deactBtn').addEventListener('click', function () {

        /* Check Employee Information */

        if (!current) return;

        /* Determine Next Employee Status */

        var making =
            HR.empStatus(current) === 'Inactive'
                ? 'Active'
                : 'Inactive';

        /* Get Employee Name */

        var name =
            HR.empName(current) || 'this employee';

        /* Set Dialog Title */

        $('#dlgTitle').textContent =
            making === 'Inactive'
                ? 'Deactivate employee?'
                : 'Activate employee?';

        /* Set Confirmation Message */

        $('#dlgText').textContent =
            making === 'Inactive'
                ? name +
                  ' will be marked as Inactive. You can activate them again later.'
                : name +
                  ' will be marked as Active again.';

        /* Set Confirmation Button Text */

        ok.textContent =
            making === 'Inactive'
                ? 'Deactivate'
                : 'Activate';

        /* Set Confirmation Button Style */

        ok.className =
            'dlg-ok' +
            (making === 'Inactive' ? ' danger' : '');

        /* Store Next Status */

        ok.dataset.next = making;

        /* Display Confirmation Dialog */

        dlg.showModal();
    });

    /* Cancel Confirmation */

    $('#dlgCancel').addEventListener('click', function () {
        dlg.close();
    });

    /* Confirm Employee Status Change */

    ok.addEventListener('click', function () {

        /* Get New Employee Status */

        var next = ok.dataset.next;

        /* Disable Button While Updating */

        ok.disabled = true;

        /* Update Employee Status in Backend */

        HR.api(
            CFG.EMPLOYEES_PATH + '/' + encodeURIComponent(id),
            {
                method: 'PATCH',
                body: {
                    isActive: next === 'Active'
                }
            }
        )

        /* Handle Successful Update */

        .then(function (res) {

            /* Update Employee Information */

            show(
                Object.assign(
                    {},
                    current,
                    (res && res.data) || {},
                    {
                        isActive: next === 'Active'
                    }
                )
            );

            /* Show Success Message */

            HR.toast(
                next === 'Inactive'
                    ? 'Employee deactivated.'
                    : 'Employee activated.'
            );
        })

        /* Handle Update Errors */

        .catch(function (err) {

            HR.toast(
                /\b(404|405)\b/.test(err.message)
                    ? 'The backend cannot update employees yet (it needs a PATCH /api/employees/:id route).'
                    : err.message
            );
        })

        /* Enable Button and Close Dialog */

        .then(function () {
            ok.disabled = false;
            dlg.close();
        });
    });
})();
