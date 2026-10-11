

/* Employee Leave Details Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var CFG = window.HR_CONFIG;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Get Employee and Leave IDs from URL */

    var params = new URLSearchParams(location.search);
    var empId = params.get('employee');
    var focusId = params.get('leave');

    /* Redirect If Employee ID Is Missing */

    if (!empId) {
        location.replace('leave.html');
        return;
    }

    /* Check User Role */

    var isAdmin = HR.user().role === 'Admin';

    /* Get HTML Elements */

    var body = $('#hTable tbody');
    var msg = $('#hMsg');

    /* Store Employee Leave Requests */

    var requests = [];

    /* Convert Value to Number */

    function num(v) {
        return Number(v) || 0;
    }

    /* Get Leave Balance Value */

    function pick(lb, k) {
        return lb[k] !== undefined
            ? lb[k]
            : lb[k.charAt(0).toUpperCase() + k.slice(1)];
    }

    /* Load Employee and Leave Information */

    function load() {

        return Promise.all([

            HR.api(
                CFG.EMPLOYEES_PATH + '/' + encodeURIComponent(empId)
            ),

            HR.api(CFG.LEAVES_PATH)

        ])
        .then(function (r) {

            /* Employee Information */

            var e = r[0].data || {};

            /* Employee Leave Balance */

            var lb = e.leaveBalance || {};

            /* Get Leave Requests for This Employee */

            requests = (r[1].data || []).filter(function (l) {

                return l.employee &&
                    (l.employee._id || l.employee) === empId;
            });

            /* Display Employee Name */

            $('#lvTitle').textContent =
                'Leave balance (' +
                (HR.empName(e).split(' ')[0] || 'Employee') +
                ')';

            /* Display Annual Leave Balance */

            $('#cAnnual').textContent = HR.daysText(
                num(pick(lb, 'annual'))
            );

            /* Display Sick Leave Balance */

            $('#cSick').textContent = HR.daysText(
                num(pick(lb, 'sick'))
            );

            /* Calculate Used Leave Days */

            var used = requests
                .filter(function (l) {
                    return l.status === 'Approved';
                })
                .reduce(function (s, l) {
                    return s + HR.leaveDays(l);
                }, 0);

            $('#cUsed').textContent = HR.daysText(used);

            /* Calculate Unused Leave Days */

            $('#cUnused').textContent = HR.daysText(
                num(pick(lb, 'annual')) +
                num(pick(lb, 'sick'))
            );

            /* Display Leave History */

            draw();
        });
    }

    /* Create Table Cell */

    function cell(tr, node) {

        var td = document.createElement('td');

        td.appendChild(node);

        tr.appendChild(td);
    }

    /* Create Text Node */

    function text(t) {
        return document.createTextNode(t);
    }

    /* Create Action Button */

    function actionButton(cls, icon, label, fn) {

        var b = document.createElement('button');

        b.type = 'button';

        b.className = 'act ' + cls;

        b.setAttribute('aria-label', label);

        b.title = label;

        b.innerHTML =
            '<svg><use href="#' + icon + '"/></svg>';

        b.addEventListener('click', fn);

        return b;
    }

    /* Display Employee Leave Requests */

    function draw() {

        body.innerHTML = '';

        requests.forEach(function (l) {

            /* Create Table Row */

            var tr = document.createElement('tr');

            /* Highlight Selected Leave Request */

            if (l._id === focusId) {
                tr.className = 'hl';
            }

            /* Leave Type */

            cell(
                tr,
                text(HR.leaveLabel(l.leaveType))
            );

            /* Leave Start and End Dates */

            cell(
                tr,
                text(
                    HR.fmtShort(l.startDate) +
                    '-' +
                    HR.fmtShort(l.endDate)
                )
            );

            /* Number of Leave Days */

            cell(
                tr,
                text(HR.daysText(HR.leaveDays(l)))
            );

            /* Leave Status */

            var sp = document.createElement('span');

            sp.className = 'spill ' +
                String(l.status || 'Pending').toLowerCase();

            sp.textContent = l.status || 'Pending';

            cell(tr, sp);

            /* Action Buttons Container */

            var acts = document.createElement('div');

            acts.className = 'acts';

            /* Approve or Reject Pending Requests */

            if (l.status === 'Pending' && isAdmin) {

                /* Approve Button */

                acts.appendChild(
                    actionButton(
                        'ok',
                        'i-check',
                        'Approve request',
                        function () {
                            openDialog(l, 'Approved');
                        }
                    )
                );

                /* Reject Button */

                acts.appendChild(
                    actionButton(
                        'no',
                        'i-minus',
                        'Reject request',
                        function () {
                            openDialog(l, 'Rejected');
                        }
                    )
                );

            } else {

                /* View Leave Details Button */

                acts.appendChild(
                    actionButton(
                        'info',
                        'i-info',
                        'View details',
                        function () {
                            openDialog(l, null);
                        }
                    )
                );
            }

            /* Add Actions to Table */

            cell(tr, acts);

            /* Display Table Row */

            body.appendChild(tr);
        });

        /* Show Message If No Leave Requests Exist */

        msg.hidden = requests.length > 0;

        msg.textContent =
            'No leave requests for this employee yet.';
    }

    /* Leave Request Dialog */

    var dlg = $('#lvDlg');
    var ok = $('#lvOk');

    var current = null;
    var decision = null;

    /* Open Leave Dialog */

    function openDialog(l, status) {

        /* Store Selected Request and Decision */

        current = l;
        decision = status;

        /* Clear Previous Messages */

        $('#lvErr').textContent = '';
        $('#lvComment').value = '';

        /* Set Dialog Title */

        $('#lvTitleDlg').textContent =
            status === 'Approved'
                ? 'Approve this request?'
                : status === 'Rejected'
                    ? 'Reject this request?'
                    : 'Leave request details';

        /* Get Dialog Information Container */

        var info = $('#lvInfo');

        info.innerHTML = '';

        /* Display Leave Information */

        [
            ['Type', HR.leaveLabel(l.leaveType)],
            ['From', HR.fmtShort(l.startDate)],
            ['To', HR.fmtShort(l.endDate)],
            ['Days', HR.daysText(HR.leaveDays(l))],
            ['Reason', l.reason || '—'],
            ['Status', l.status || 'Pending']
        ]
        .concat(
            status
                ? []
                : [['HR comment', l.hrComment || 'No comment']]
        )
        .forEach(function (p) {

            /* Create Information Elements */

            var d = document.createElement('div');
            var dt = document.createElement('dt');
            var dd = document.createElement('dd');

            dt.textContent = p[0];
            dd.textContent = p[1];

            d.appendChild(dt);
            d.appendChild(dd);

            info.appendChild(d);
        });

        /* Show or Hide Comment Field */

        $('#lvCommentWrap').hidden = !status;

        /* Show or Hide Confirmation Button */

        ok.hidden = !status;

        /* Set Confirmation Button Text */

        ok.textContent =
            status === 'Approved' ? 'Approve' : 'Reject';

        /* Set Confirmation Button Style */

        ok.className = 'dlg-ok' +
            (status === 'Rejected' ? ' danger' : '');

        /* Set Cancel Button Text */

        $('#lvCancel').textContent =
            status ? 'Cancel' : 'Close';

        /* Display Dialog */

        dlg.showModal();
    }

    /* Close Leave Dialog */

    $('#lvCancel').addEventListener('click', function () {
        dlg.close();
    });

    /* Approve or Reject Leave Request */

    ok.addEventListener('click', function () {

        /* Check Selected Request */

        if (!current || !decision) return;

        /* Disable Button While Saving */

        ok.disabled = true;

        $('#lvErr').textContent = '';

        /* Update Leave Status in Backend */

        HR.api(
            CFG.LEAVES_PATH +
                '/' +
                encodeURIComponent(current._id) +
                '/status',
            {
                method: 'PATCH',
                body: {
                    status: decision,
                    hrComment: $('#lvComment').value.trim()
                }
            }
        )

        /* Handle Successful Update */

        .then(function (res) {

            dlg.close();

            HR.toast(
                (res && res.message) || 'Request updated.'
            );

            /* Reload Updated Leave Information */

            return load();
        })

        /* Handle Update Errors */

        .catch(function (err) {
            $('#lvErr').textContent = err.message;
        })

        /* Enable Button Again */

        .then(function () {
            ok.disabled = false;
        });
    });

    /* Load Leave Details When Page Opens */

    load()
        .catch(function (err) {

            msg.hidden = false;

            msg.textContent = err.message;
        });

})();
