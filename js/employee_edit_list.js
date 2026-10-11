
/* Employee Edit List Page */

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

        /* Employee Edit Page Link */

        tr.dataset.edit = 'edit-employee.html?from=list&id=' +
            encodeURIComponent(emp._id || '');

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

        /* Edit Employee Button */

        var pen = document.createElement('a');

        pen.className = 'pen';
        pen.href = tr.dataset.edit;

        pen.setAttribute(
            'aria-label',
            'Edit ' + (HR.empName(emp) || 'employee')
        );

        pen.innerHTML = '<svg><use href="#i-edit"/></svg>';

        cell('c-edit', pen);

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

    /* Employee Row Selection */

    var editSel = $('#editSel');
    var selected = null;

    function select(tr) {

        /* Remove Previous Selection */

        if (selected) {
            selected.classList.remove('sel');
            selected.removeAttribute('aria-current');
        }

        /* Select or Deselect Row */

        selected = (tr && tr !== selected) ? tr : null;

        if (selected) {
            selected.classList.add('sel');
            selected.setAttribute('aria-current', 'true');
        }

        /* Enable or Disable Edit Button */

        editSel.disabled = !selected;
    }

    /* Select Employee When Row Is Clicked */

    body.addEventListener('click', function (e) {

        /* Allow Profile and Pencil Links to Work */

        if (e.target.closest('a')) return;

        var tr = e.target.closest('tr');

        if (tr) {
            select(tr);
        }
    });

    /* Open Selected Employee Edit Page */

    editSel.addEventListener('click', function () {
        if (selected) {
            location.href = selected.dataset.edit;
        }
    });

    /* Employee Search */

    search.addEventListener('input', function () {

        /* Clear Selection If Employee Is Hidden */

        if (selected && selected.hidden) {
            select(null);
        }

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
