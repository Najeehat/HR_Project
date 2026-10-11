
/* My Profile Page */

(function () {
    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Display User Profile Information */

    function fill(d) {

        /* Get User Name */

        var name = d.name || HR.user().name;

        /* Clear Previous Profile Photo */

        $('#mpPhoto').innerHTML = '';

        /* Display Profile Photo */

        if (d.profileImage) {

            /* Create Image Element */

            var im = document.createElement('img');

            im.alt = '';

            /* Get Profile Image URL */

            im.src = HR.photoUrl(d.profileImage);

            /* Set Image Style */

            im.style.cssText =
                'width:100%;' +
                'height:100%;' +
                'object-fit:cover;' +
                'border-radius:6px';

            /* Add Image to Profile */

            $('#mpPhoto').appendChild(im);

        } else {

            /* Display Initials If No Photo Exists */

            $('#mpPhoto').textContent = HR.initials(name);
        }

        /* Display User Name */

        $('#mpName').textContent = name;

        /* Display User Role */

        $('#mpRole').textContent = d.role || '';

        /* Display User Email */

        $('#mpEmail').textContent = d.email || '—';

        /* Display Role in Profile Details */

        $('#mpRole2').textContent = d.role || '—';

        /* Display Company ID */

        $('#mpCompany').textContent = d.companyId || '—';

        /* Display Phone Number */

        $('#mpPhone').textContent = d.phone || '—';
    }

    /* Display Saved User Information First */

    fill(Object.assign({}, HR.user()));

    /* Load Updated User Information from Backend */

    HR.me()
        .then(function (d) {

            /* Update Profile Information */

            fill(d);
        })

        /* Handle Backend Errors */

        .catch(function () {

            /* Keep Previously Displayed User Information */

        });
})();
