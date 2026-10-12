
/* Settings Page */

/*
    GET /api/users/me

    Get account information:
    - Name
    - Email
    - Role
    - Company

    Also tests the connection to the backend.
*/

(function () {

    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var CFG = window.HR_CONFIG;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Display Account Information */

    function set(sel, v) {

        /* Show a Dash If Value Is Missing */

        $(sel).textContent = (
            v === undefined ||
            v === null ||
            v === ''
        )
            ? '—'
            : v;
    }

    /* Account Information Section */

    /* Get Current Logged-In User */

    var u = HR.user();

    /* Display Available User Information */

    set('#aName', u.name);

    set('#aEmail', u.email);

    set('#aRole', u.role);

    set('#aCompany', u.companyId);

    /* Load Updated Account Information from Backend */

    HR.me()

    .then(function (d) {

        /* Display User Name */

        set('#aName', d.name);

        /* Display Email Address */

        set('#aEmail', d.email || u.email);

        /* Display User Role */

        set('#aRole', d.role || u.role);

        /* Display Company ID */

        set(
            '#aCompany',
            d.companyId || u.companyId
        );
    })

    /* Keep Existing Information If Request Fails */

    .catch(function () {

        /* No Changes Needed */
    });

    /* Backend Connection Test */

    /* Display Backend API Address */

    set('#apiUrl', CFG.API_BASE);

    /* Get Connection Test Elements */

    var btn = $('#testBtn');

    var state = $('#connState');

    /* Handle Test Connection Button */

    btn.addEventListener('click', function () {

        /* Disable Button During Test */

        btn.disabled = true;

        /* Reset Connection Status */

        state.className = '';

        state.textContent = 'Testing…';

        /* Record Test Start Time */

        var t0 = Date.now();

        /* Send Request to Backend */

        HR.api(CFG.ME_PATH)

        /* Handle Successful Connection */

        .then(function () {

            /* Set Success Style */

            state.className = 'ok';

            /* Display Connection Time */

            state.textContent =
                'Connected (' +
                (Date.now() - t0) +
                ' ms)';
        })

        /* Handle Connection Error */

        .catch(function (err) {

            /* Set Error Style */

            state.className = 'bad';

            /* Display Error Message */

            state.textContent = err.message;
        })

        /* Enable Test Button Again */

        .then(function () {

            btn.disabled = false;
        });
    });

    /* Session Section */

    /* Log Out Button */

    $('#outBtn').addEventListener('click', function () {

        HR.logout();
    });

})();
