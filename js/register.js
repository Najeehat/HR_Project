
/* User Registration Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var CFG = window.HR_CONFIG;

    /* Registration Form */

    $('#registerForm').addEventListener('submit', function (e) {
        e.preventDefault();

        /* Get Registration Information */

        var name = $('#r-name').value.trim();
        var em = $('#r-email').value.trim();
        var pw = $('#r-pass').value;
        var pw2 = $('#r-pass2').value;

        /* Get Error Message and Submit Button */

        var err = $('#rerr');
        var btn = e.target.querySelector('button[type=submit]');

        /* Clear Previous Error Message */

        err.textContent = '';

        /* Check Required Fields */

        if (!name || !em || !pw || !pw2) {
            err.textContent = 'Fill in all the fields.';
            return;
        }

        /* Validate Email Address */

        if (!/^\S+@\S+\.\S+$/.test(em)) {
            err.textContent = 'Enter a valid email address.';
            return;
        }

        /* Validate Password Length */

        if (pw.length < 8) {
            err.textContent = 'Password must be at least 8 characters.';
            return;
        }

        /* Confirm Passwords Match */

        if (pw !== pw2) {
            err.textContent = 'The two passwords do not match.';
            return;
        }

        /* Disable Registration Button */

        btn.disabled = true;

        /* Send Registration Information to Backend */

        HR.api(CFG.REGISTER_PATH, {
            method: 'POST',
            body: {
                name: name,
                email: em,
                password: pw,
                companyId: CFG.REGISTER_COMPANY_ID
            },
            public: true
        })

        /* Handle Successful Registration */

        .then(function () {

            /* Save Success Message for Login Page */

            try {
                sessionStorage.setItem(
                    'hr_login_notice',
                    JSON.stringify({
                        msg: 'Account created. Please sign in.',
                        email: em
                    })
                );
            } catch (x) {}

            /* Redirect to Login Page */

            location.href = 'index.html';
        })

        /* Handle Registration Errors */

        .catch(function (e2) {

            /* Display Error Message */

            err.textContent = e2.message;

            /* Enable Registration Button Again */

            btn.disabled = false;
        });
    });
})();
