
/* Employee Directory Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var $$ = HR.$$;
    var CFG = window.HR_CONFIG;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Get HTML Elements */

    var body = $('#empTable tbody');
    var msg = $('#empMsg');
    var none = $('#empNone');
    var search = $('#empSearch');

    /* Create Employee Table Row */

    function row(emp) {
        var tr = document.createElement('tr');

        /* Create Table Cell */

        function cell(cls, node) {
            var c = document.createElement('td');

            c.className = cls;
            c.appendChild(node);
            tr.appendChild(c);
        }

        /* Employee Profile Link */

        var a = document.createElement('a');

        a.href = 'profile.html?id=' +
            encodeURIComponent(emp._id || '');

        /* Employee Avatar */

        var av = HR.avatar(emp);

        /* Employee Name */

        var nm = document.createElement('span');

        nm.textContent = HR.empName(emp);

        /* Add Name and Avatar */

        a.appendChild(av);
        a.appendChild(nm);

        cell('c-name', a);

        /* Employee Job Title */

        cell(
            'c-job',
            document.createTextNode(emp.jobTitle || '')
        );

        /* Employee Department */

        cell(
            'c-dep',
            document.createTextNode(emp.department || '')
        );

        /* Employee Status */

        var state = HR.empStatus(emp);

        var st = document.createElement('span');

        st.className = 'status ' + state.toLowerCase();
        st.textContent = state;

        cell('c-st', st);

        return tr;
    }

    /* Load Employees from Backend */

    HR.api(CFG.EMPLOYEES_PATH)
        .then(function (res) {
            var list = res.data || [];

            /* Display Employee Rows */

            list.forEach(function (emp) {
                body.appendChild(row(emp));
            });

            /* Show Message If No Employees Exist */

            msg.hidden = list.length > 0;

            msg.textContent =
                'No employees yet. Click “Add Employee” to create the first one.';
        })

        /* Handle Backend Errors */

        .catch(function (err) {
            msg.hidden = false;
            msg.textContent = err.message;
        });

    /* Employee Search */

    search.addEventListener('input', function () {

        /* Get Search Text */

        var q = search.value.trim().toLowerCase();
        var shown = 0;

        /* Filter Employee Rows */

        $$('#empTable tbody tr').forEach(function (tr) {
            var hit = tr.textContent.toLowerCase().indexOf(q) !== -1;

            tr.hidden = !hit;

            if (hit) {
                shown++;
            }
        });

        /* Show Message If No Employees Match */

        none.hidden = shown > 0;
    });
})();
