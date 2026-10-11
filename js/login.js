
/* Login Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var CFG = window.HR_CONFIG;

    /* Check If User Is Already Logged In */

    if (HR.getToken()) {
        location.replace('dashboard.html');
        return;
    }

    /* Display Message from Registration Page */

    try {
        var note = JSON.parse(
            sessionStorage.getItem('hr_login_notice') || 'null'
        );

        if (note) {

            /* Show Registration Success Message */

            $('#loginOk').textContent = note.msg;

            /* Fill Email Field */

            $('#u').value = note.email || '';

            /* Remove Saved Message */

            sessionStorage.removeItem('hr_login_notice');
        }

    } catch (e) {}

    /* Login Form */

    $('#loginForm').addEventListener('submit', function (e) {
        e.preventDefault();

        /* Get Login Information */

        var email = $('#u').value.trim();
        var pass = $('#p').value;

        /* Get Login Button */

        var btn = e.target.querySelector('button[type=submit]');

        /* Clear Previous Success Message */

        $('#loginOk').textContent = '';

        /* Validate Email and Password */

        if (!email || !pass) {
            $('#err').textContent = 'Enter your email and password.';
            return;
        }

        /* Clear Previous Error Message */

        $('#err').textContent = '';

        /* Disable Login Button */

        btn.disabled = true;

        /* Show Message If Backend Takes Time to Respond */

        var wake = setTimeout(function () {
            $('#loginOk').textContent =
                'The server is waking up. This can take up to a minute, please wait…';
        }, 4000);

        /* Send Login Information to Backend */

        HR.api(CFG.LOGIN_PATH, {
            method: 'POST',
            body: {
                email: email,
                password: pass
            },
            public: true
        })

        /* Handle Successful Login */

        .then(function (data) {

            /* Save Authentication Token */

            HR.setToken(data.token);

            /* Save User Email */

            try {
                sessionStorage.setItem('hr_email', email);
            } catch (x) {}

            /* Redirect to Dashboard */

            location.href = 'dashboard.html';
        })

        /* Handle Login Errors */

        .catch(function (err) {

            /* Stop Server Waiting Message */

            clearTimeout(wake);

            /* Clear Success Message */

            $('#loginOk').textContent = '';

            /* Display Error Message */

            $('#err').textContent = err.message;

            /* Enable Login Button Again */

            btn.disabled = false;
        });
    });
})();
