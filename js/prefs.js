
/* Website Theme Preferences */

/*
    prefs.js

    This file:
    - Remembers the selected theme.
    - Supports Light and Dark modes.
    - Saves preferences in localStorage.
    - Applies the selected theme on every page.
*/

(function () {

    /* Prevent Loading Preferences Twice */

    if (window.HR_PREFS) return;

    /* Preference Settings */

    var KEY = 'hr_prefs';

    var root = document.documentElement;

    /* Default Theme */

    var DEFAULTS = {
        theme: 'light'
    };

    /* Load Saved Preferences */

    function load() {

        try {

            /* Get Preferences from Local Storage */

            return Object.assign(
                {},
                DEFAULTS,
                JSON.parse(
                    localStorage.getItem(KEY) || '{}'
                )
            );

        } catch (e) {

            /* Use Default Preferences If Loading Fails */

            return Object.assign({}, DEFAULTS);
        }
    }

    /* Save Preferences */

    function save(p) {

        try {

            /* Save Preferences to Local Storage */

            localStorage.setItem(
                KEY,
                JSON.stringify(p)
            );

        } catch (e) {

            /* Ignore Storage Errors */

        }
    }

    /* Get Current Preferences */

    var cur = load();

    /* Store Dark Theme Stylesheet */

    var link = null;

    /* Apply Selected Theme */

    function apply(p) {

        /* Check If Dark Mode Is Selected */

        var dark = p.theme === 'dark';

        /* Set Theme on HTML Element */

        root.setAttribute(
            'data-theme',
            dark ? 'dark' : 'light'
        );

        /* Load Dark Theme Stylesheet If Needed */

        if (dark && !link) {

            /* Create Stylesheet Link */

            link = document.createElement('link');

            /* Set Stylesheet Type */

            link.rel = 'stylesheet';

            /* Set Dark Theme CSS File */

            link.href = 'css/theme-dark.css';

            /* Add Stylesheet to Page */

            document.head.appendChild(link);
        }

        /* Enable or Disable Dark Theme */

        if (link) {

            link.disabled = !dark;
        }
    }

    /* Apply Saved Theme When Page Loads */

    apply(cur);

    /* Make Preferences Available Globally */

    window.HR_PREFS = {

        /* Get Current Preferences */

        get: function () {

            return Object.assign({}, cur);
        },

        /* Update and Save Preferences */

        set: function (key, value) {

            /* Update Preference */

            cur[key] = value;

            /* Save Updated Preference */

            save(cur);

            /* Apply Updated Theme */

            apply(cur);
        }
    };

})();
