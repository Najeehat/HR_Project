
/* Leave Management Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var CFG = window.HR_CONFIG;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Get HTML Elements */

    var list = $('#leaveList');
    var msg = $('#leaveMsg');

    /* Create Leave Request Row */

    function row(l) {

        /* Get Employee Information */

        var emp = l.employee || {};

        /* Create List Item */

        var li = document.createElement('li');

        li.className = 'lrow';

        /* Employee Name Container */

        var nm = document.createElement('div');

        nm.className = 'l-name';

        /* Employee Name */

        var text = document.createElement('span');

        text.textContent =
            HR.empName(emp) || 'Former employee';

        /* Add Employee Avatar and Name */

        nm.appendChild(HR.avatar(emp));
        nm.appendChild(text);

        /* Leave Type */

        var type = document.createElement('div');

        type.className = 'l-type';
        type.textContent = HR.leaveLabel(l.leaveType);

        /* Number of Leave Days */

        var days = document.createElement('div');

        days.className = 'l-days';
        days.textContent = HR.daysText(HR.leaveDays(l));

        /* Leave Request Status */

        var st = document.createElement('div');

        st.className = 'l-st st-' +
            String(l.status || 'Pending').toLowerCase();

        st.textContent = l.status || 'Pending';

        /* View Leave Details Link */

        var view = document.createElement('a');

        view.className = 'viewbtn';
        view.textContent = 'view';

        /* Accessibility Label */

        view.setAttribute(
            'aria-label',
            'View leave for ' +
                (HR.empName(emp) || 'employee')
        );

        /* Set Leave Details Page Link */

        if (emp._id) {
            view.href =
                'leave-details.html?employee=' +
                encodeURIComponent(emp._id) +
                '&leave=' +
                encodeURIComponent(l._id || '');
        } else {
            view.setAttribute('aria-disabled', 'true');
        }

        /* Add Elements to Leave Row */

        [nm, type, days, st, view].forEach(function (n) {
            li.appendChild(n);
        });

        return li;
    }

    /* Load Leave Requests from Backend */

    HR.api(CFG.LEAVES_PATH)
        .then(function (res) {

            /* Get Leave Requests */

            var data = res.data || [];

            /* Display Leave Requests */

            data.forEach(function (l) {
                list.appendChild(row(l));
            });

            /* Show Message If No Leave Requests Exist */

            msg.hidden = data.length > 0;

            msg.textContent = 'No leave requests yet.';
        })

        /* Handle Backend Errors */

        .catch(function (err) {
            msg.hidden = false;
            msg.textContent = err.message;
        });
})();
