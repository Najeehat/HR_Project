
/* Edit Employee Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var CFG = window.HR_CONFIG;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Get Employee ID from URL */

    var id = new URLSearchParams(location.search).get('id');

    if (!id) {
        location.replace('employees.html');
        return;
    }

    /* Set Back Button Link */

    var back = new URLSearchParams(location.search).get('from') === 'list'
        ? 'employee-edit-list.html'
        : 'profile.html?id=' + encodeURIComponent(id);

    $('#backLink').href = back;

    /* Get Form Elements */

    var form = $('#editForm');
    var err = $('#editErr');
    var btn = $('#saveBtn');

    /* Salary Information */

    var oldSalary = null;
    var payFreq = 'Monthly';

    /* Dropdown Fields */

    HR.$$('.af select').forEach(function (s) {
        var mark = function () {
            s.classList.toggle('empty', s.value === '');
        };

        s.addEventListener('change', mark);
        mark();
    });

    /* Date of Birth */

    $('#f-dob').max = new Date().toISOString().slice(0, 10);

    /* Employee Photo Preview */

    var file = $('#f-photo');
    var prev = $('#photoPrev');

    $('#uploadBtn').addEventListener('click', function () {
        file.click();
    });

    file.addEventListener('change', function () {
        var f = file.files[0];

        if (!f) return;

        /* Validate Photo */

        if (!/^image\//.test(f.type) || f.size > 2 * 1024 * 1024) {
            err.textContent = 'Choose an image smaller than 2 MB.';
            file.value = '';
            return;
        }

        /* Display Photo Preview */

        err.textContent = '';
        prev.src = URL.createObjectURL(f);
        prev.hidden = false;
        $('#photoIcon').hidden = true;
    });

    /* Set Dropdown Values */

    function setSelect(sel, val) {
        if (!val) return;

        var has = [].some.call(sel.options, function (o) {
            return o.value === val || o.text === val;
        });

        if (!has) {
            var o = document.createElement('option');

            o.textContent = val;
            sel.appendChild(o);
        }

        sel.value = val;
        sel.classList.remove('empty');
    }

    /* Format Date */

    function day(d) {
        return d ? String(d).slice(0, 10) : '';
    }

    /* Load Employee Information from Backend */

    HR.api(CFG.EMPLOYEES_PATH + '/' + encodeURIComponent(id))
        .then(function (res) {
            var e = res.data || {};

            /* Fill Employee Form */

            $('#f-name').value = HR.empName(e);
            $('#f-phone').value = e.phone || '';
            $('#f-email').value = e.email || '';
            $('#f-dob').value = day(e.dateOfBirth);
            $('#f-job').value = e.jobTitle || '';
            $('#f-start').value = day(e.startDate);
            $('#f-id').value = e.employeeId || '';
            $('#f-address').value = e.address || '';

            /* Fill Dropdown Fields */

            setSelect($('#f-gender'), e.gender);
            setSelect($('#f-type'), e.employmentType);
            setSelect($('#f-dept'), e.department);

            /* Enable Save Button */

            btn.disabled = false;

            /* Load Employee Salary */

            return HR.api(
                CFG.SALARY_PATH + '/' + encodeURIComponent(id)
            )
            .then(function (s) {
                var d = s.data || {};

                if (d.baseSalary !== undefined) {
                    oldSalary = d.baseSalary;
                    $('#f-salary').value = String(d.baseSalary);
                }

                if (d.paymentFrequency) {
                    payFreq = d.paymentFrequency;
                }
            })
            .catch(function () {
                /* No Salary Record Yet */
            });
        })

        /* Handle Loading Errors */

        .catch(function (e2) {
            err.textContent = e2.message;
        });

    /* Edit Employee Form */

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        /* Get Form Values */

        var v = function (n) {
            return form.elements[n].value.trim();
        };

        err.textContent = '';

        /* Validate Basic Salary */

        var salaryText = v('salary').replace(/[₦,\s]/g, '');
        var salary = null;

        if (salaryText) {
            salary = Number(salaryText);

            if (!isFinite(salary) || salary < 0) {
                err.textContent = 'Basic salary must be a positive number.';
                return;
            }
        }

        /* Collect Updated Employee Information */

        var changes = {
            name: v('name'),
            jobTitle: v('job'),
            department: v('dept'),
            employmentType: v('type'),
            startDate: v('start'),
            phone: v('phone'),
            email: v('email'),
            dateOfBirth: v('dob'),
            gender: v('gender'),
            address: v('address')
        };

        /* Remove Empty Fields */

        Object.keys(changes).forEach(function (k) {
            if (changes[k] === '') {
                delete changes[k];
            }
        });

        /* Send the Basic Salary together with the other fields */

        if (salary !== null) {
            changes.baseSalary = salary;
            changes.basesalary = salary;
            changes.paymentFrequency = payFreq;
        }

        /* Disable Save Button While Updating */

        btn.disabled = true;
        btn.textContent = 'Saving…';

        /* Update Employee Information */

        HR.api(
            CFG.EMPLOYEES_PATH + '/' + encodeURIComponent(id),
            {
                method: 'PATCH',
                body: changes
            }
        )
        .then(function () {

            /* Also update the salary record (safe to repeat). If this fails, the employee was still saved. */

            if (salary === null || salary === oldSalary) {
                return 'Employee updated.';
            }

            return HR.api(CFG.SALARY_PATH, {
                method: 'POST',
                body: {
                    employee: id,
                    baseSalary: salary,
                    basesalary: salary,
                    paymentFrequency: payFreq
                }
            })
            .then(function () {
                return 'Employee updated.';
            })
            .catch(function () {
                return 'Employee updated.';
            });
        })

        /* Show Success Message and Redirect */

        .then(function (message) {
            HR.flash(message);
            location.href = back;
        })

        /* Handle Update Errors (the real backend message is shown) */

        .catch(function (e4) {
            err.textContent = e4.message;

            btn.disabled = false;
            btn.textContent = 'Save';
        });
    });
})();