
/* Message Page */

/*
    Inbox:
    Displays real activities from the HR Portal,
    including new employees, leave requests,
    and payroll activities.

    Announcement:
    POST /api/announcements

    Sends an announcement to the backend.

    Note:
    The backend may still need to add
    the announcement route.
*/

(function () {

    /* Get Shared Functions */

    var HR = window.HR;
    var $ = HR.$;
    var $$ = HR.$$;
    var CFG = window.HR_CONFIG;

    /* Check Login Status */

    if (!HR.getToken()) return;

    /* Inbox and Announcement Tabs */

    var tabs = $$('.mtab');

    /* Select Active Tab */

    function pick(t, focus) {

        tabs.forEach(function (x) {

            /* Check Selected Tab */

            var on = x === t;

            /* Update Tab Selection */

            x.setAttribute('aria-selected', on);

            /* Update Keyboard Navigation */

            x.tabIndex = on ? 0 : -1;

            /* Show or Hide Tab Content */

            document.getElementById(
                x.getAttribute('aria-controls')
            ).hidden = !on;
        });

        /* Focus Selected Tab */

        if (focus) {
            t.focus();
        }
    }

    /* Handle Tab Clicks and Keyboard Navigation */

    tabs.forEach(function (t, i) {

        /* Switch Tabs When Clicked */

        t.addEventListener('click', function () {

            pick(t, false);
        });

        /* Switch Tabs Using Arrow Keys */

        t.addEventListener('keydown', function (e) {

            /* Move to Next Tab */

            if (e.key === 'ArrowRight') {

                pick(
                    tabs[(i + 1) % tabs.length],
                    true
                );
            }

            /* Move to Previous Tab */

            if (e.key === 'ArrowLeft') {

                pick(
                    tabs[
                        (i + tabs.length - 1) % tabs.length
                    ],
                    true
                );
            }
        });
    });

    /* Inbox Section */

    /* Get Inbox HTML Elements */

    var list = $('#mList');
    var msg = $('#mMsg');

    /* Format Message Date and Time */

    /*
        Today: 10:24 AM
        Yesterday: Yesterday
        This week: Weekday name
        Previous week: Last Week
        Older messages: Date
    */

    function when(d) {

        /* Convert Date */

        var x = new Date(d);

        /* Check Valid Date */

        if (isNaN(x)) {
            return '';
        }

        /* Get Today's Date */

        var today = new Date();

        today.setHours(0, 0, 0, 0);

        /* Calculate Days Since Message */

        var days = Math.round(
            (
                today -
                new Date(
                    x.getFullYear(),
                    x.getMonth(),
                    x.getDate()
                )
            ) / 86400000
        );

        /* Messages From Today */

        if (days <= 0) {

            return x.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit'
            });
        }

        /* Messages From Yesterday */

        if (days === 1) {

            return 'Yesterday';
        }

        /* Messages From This Week */

        if (days < 7) {

            return x.toLocaleDateString('en-US', {
                weekday: 'long'
            });
        }

        /* Messages From Last Week */

        if (days < 14) {

            return 'Last Week';
        }

        /* Older Messages */

        return HR.fmtShort(x);
    }

    /* Load Inbox Activities */

    HR.loadActivity()

    .then(function (act) {

        /* Get Latest 20 Activities */

        var items = act.items.slice(0, 20);

        /* Clear Previous Messages */

        list.innerHTML = '';

        /* Check If Inbox Is Empty */

        if (!items.length) {

            msg.textContent = 'No messages yet.';

            return;
        }

        /* Hide Empty Inbox Message */

        msg.hidden = true;

        /* Display Each Inbox Message */

        items.forEach(function (i) {

            /* Create Message Row */

            var li = document.createElement('li');

            li.className = 'mrow';

            /* Create Sender Avatar */

            var av = document.createElement('span');

            av.className = 'av';

            av.setAttribute('aria-hidden', 'true');

            av.textContent = HR.initials(i.name);

            /* Create Sender Name */

            var from = document.createElement('span');

            from.className = 'm-from';

            from.textContent = i.name || i.title;

            /* Create Message Preview */

            var tx = document.createElement('span');

            tx.className = 'm-text';

            tx.textContent =
                i.title + ' – ' + i.text;

            /* Create Message Time */

            var t = document.createElement('time');

            t.className = 'm-time';

            t.dateTime = i.at;

            t.textContent = when(i.at);

            /* Add Elements to Message Row */

            li.appendChild(av);

            li.appendChild(from);

            li.appendChild(t);

            li.appendChild(tx);

            /* Add Message to Inbox */

            list.appendChild(li);
        });
    })

    /* Handle Inbox Loading Error */

    .catch(function (err) {

        msg.textContent = err.message;
    });

    /* Announcement Section */

    /* Get Announcement HTML Elements */

    var form = $('#annForm');
    var text = $('#annText');
    var err = $('#annErr');
    var send = $('#annSend');

    /* Handle Announcement Form Submission */

    form.addEventListener('submit', function (e) {

        /* Prevent Page Refresh */

        e.preventDefault();

        /* Clear Previous Error */

        err.textContent = '';

        /* Get Announcement Message */

        var message = text.value.trim();

        /* Validate Announcement */

        if (!message) {

            err.textContent =
                'Write your announcement first.';

            text.focus();

            return;
        }

        /* Disable Send Button */

        send.disabled = true;

        /* Send Announcement to Backend */

        HR.api(
            CFG.ANNOUNCEMENTS_PATH || '/api/announcements',
            {
                method: 'POST',

                body: {
                    message: message
                }
            }
        )

        /* Handle Successful Announcement */

        .then(function (res) {

            /* Clear Announcement Text */

            text.value = '';

            /* Display Success Message */

            HR.toast(
                (res && res.message) ||
                'Announcement sent.'
            );
        })

        /* Handle Announcement Error */

        .catch(function (e2) {

            err.textContent =
                /\((404|405)\)/.test(e2.message)
                    ? 'The backend cannot send announcements yet (it needs a POST /api/announcements route).'
                    : e2.message;
        })

        /* Enable Send Button Again */

        .then(function () {

            send.disabled = false;
        });
    });

})();
