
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

            /* Check If Salary Was Saved */

            if (salary === null || /salary/i.test(res.message || '')) {
                return '';
            }

            /* Save Salary Separately If Needed */

            var newId = res.data && (res.data.id || res.data._id);

            return HR.api(CFG.SALARY_PATH, {
                method: 'POST',
                body: {
                    employee: newId,
                    baseSalary: salary,
                    paymentFrequency: 'Monthly'
                }
            })
            .then(function () {
                return '';
            })
            .catch(function (e2) {
                return 'The employee was added, but the salary was not saved: ' + e2.message;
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
