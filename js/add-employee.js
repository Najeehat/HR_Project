/* Add Employee Page */

(function () {
    var HR = window.HR;
    var $ = HR.$;
    var CFG = window.HR_CONFIG;

    if (!HR.getToken()) return;

    var form = $('#addForm');
    var err = $('#addErr');
    var btn = $('#saveBtn');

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

    /* Upload Employee Photo */

    var file = $('#f-photo');
    var prev = $('#photoPrev');

    $('#uploadBtn').addEventListener('click', function () {
        file.click();
    });

    file.addEventListener('change', function () {
        var f = file.files[0];

        if (!f) return;

        if (!/^image\//.test(f.type) || f.size > 2 * 1024 * 1024) {
            err.textContent = 'Choose an image smaller than 2 MB.';
            file.value = '';
            return;
        }

        err.textContent = '';

        prev.src = URL.createObjectURL(f);
        prev.hidden = false;
        $('#photoIcon').hidden = true;
    });

    /* Generate Temporary Password */

    function tempPassword() {
        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
        var out = '';
        var r = new Uint32Array(10);

        crypto.getRandomValues(r);

        for (var i = 0; i < r.length; i++) {
            out += chars[r[i] % chars.length];
        }

        return out;
    }

    /* Temporary Password Dialog */

    var dlg = $('#pwDlg');

    dlg.addEventListener('cancel', function (e) {
        e.preventDefault();
    });

    /* Display Employee Password */

    function showPassword(name, email, pass, problem) {
        $('#pwWho').textContent = name + ' (' + email + ')';
        $('#pwValue').textContent = pass;
        $('#pwProblem').textContent = problem || '';

        dlg.showModal();
    }

    /* Copy Temporary Password */

    $('#pwCopy').addEventListener('click', function () {
        var text = $('#pwValue').textContent;

        var done = function () {
            HR.toast('Password copied.');
        };

        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(
                done,
                function () {
                    HR.toast('Select the password and copy it.');
                }
            );
        } else {
            HR.toast('Select the password and copy it.');
        }
    });

    /* Return to Employee List */

    $('#pwDone').addEventListener('click', function () {
        location.href = 'employees.html';
    });

    /* Salary record + this month's payroll for a new employee.
       Returns a short report to show in the password box. */

    function saveSalaryAndPayroll(newId, salary) {
        var d = new Date();
        var per = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
        var notes = [];

        /* Step 1: Make sure the salary record exists */

        return HR.api(CFG.SALARY_PATH, {
            method: 'POST',
            body: {
                employee: newId,
                baseSalary: salary,
                basesalary: salary,
                paymentFrequency: 'Monthly'
            }
        })
        .catch(function (e2) {
            notes.push('Salary was not saved: ' + e2.message);
        })

        /* Step 2: Create this month's payroll for the new employee */

        .then(function () {
            return HR.api(CFG.PAYROLL_PATH + '/generate', {
                method: 'POST',
                body: {
                    employee: newId,
                    payPeriod: per,
                    payperiod: per
                }
            })
            .catch(function (e4) {
                notes.push('Payroll was not generated: ' + e4.message);
            });
        })

        /* Step 3: Check what the backend now has, so we can see what worked */

        .then(function () {
            var salaryCheck = HR.api(CFG.SALARY_PATH + '/' + encodeURIComponent(newId))
                .then(function (r) {
                    var s = r.data || r;
                    return (s && s.baseSalary !== undefined) ? 'Salary found: ' + s.baseSalary : 'Salary check: no salary found for this employee';
                })
                .catch(function (e) {
                    return 'Salary check failed: ' + e.message;
                });

            var payrollCheck = HR.api(CFG.PAYROLL_PATH)
                .then(function (r) {
                    var n = (r.data || []).filter(function (p) {
                        var e = p.employee;
                        return ((e && (e._id || e.id)) || e) === newId;
                    }).length;

                    return 'Payroll records for this employee: ' + n;
                })
                .catch(function (e) {
                    return 'Payroll check failed: ' + e.message;
                });

            return Promise.all([salaryCheck, payrollCheck]);
        })

        .then(function (checks) {
            return notes.concat(checks).join('  |  ');
        });
    }

    /* Add Employee Form */

    form.addEventListener('submit', function (e) {
        e.preventDefault();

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

        /* Create Employee Data */

        var tempPass = tempPassword();

        var payload = {
            name: v('name'),
            email: v('email'),
            password: tempPass,
            role: 'Employee',
            phone: v('phone'),
            dateOfBirth: v('dob'),
            gender: v('gender'),
            address: v('address'),
            employeeId: v('empid'),
            jobTitle: v('job'),
            department: v('dept'),
            employmentType: v('type'),
            startDate: v('start')
        };

        /* Add Salary Information */

        if (salary !== null) {
            payload.baseSalary = salary;
            payload.basesalary = salary;
            payload.salary = salary;
            payload.amount = salary;
            payload.paymentFrequency = 'Monthly';
        }

        /* Remove Empty Fields */

        Object.keys(payload).forEach(function (k) {
            if (payload[k] === '') {
                delete payload[k];
            }
        });

        /* Disable Button While Saving */

        btn.disabled = true;
        btn.textContent = 'Adding…';

        /* Send Employee Data to Backend */

        HR.api(CFG.ADD_EMPLOYEE_PATH, {
            method: 'POST',
            body: payload
        })
        .then(function (res) {

            /* No salary typed: nothing more to do */

            if (salary === null) {
                return '';
            }

            /* Find the id of the new employee (the backend may name it differently) */

            var dd = res.data || {};

            var newId = dd.id || dd._id ||
                (dd.employee && (dd.employee._id || dd.employee.id)) ||
                (dd.user && (dd.user._id || dd.user.id)) ||
                res._id || res.id;

            var getId = newId ? Promise.resolve(newId) : HR.api(CFG.EMPLOYEES_PATH).then(function (r) {
                var hit = (r.data || []).filter(function (x) {
                    return String(x.email || '').toLowerCase() === v('email').toLowerCase();
                })[0];

                return hit && (hit._id || hit.id);
            });

            return getId.then(function (id) {
                if (!id) {
                    return 'The employee was added, but the new employee id was not found, so the salary and payroll were not saved.';
                }

                return saveSalaryAndPayroll(id, salary);
            });
        })

        /* Show Temporary Password */

        .then(function (problem) {
            showPassword(v('name'), v('email'), tempPass, problem);
        })

        /* Show Error Message */

        .catch(function (e3) {
            err.textContent = e3.message;
            btn.disabled = false;
            btn.textContent = 'Add';
        });
    });
})();