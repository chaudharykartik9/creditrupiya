// The header menu and the review dots grow under the mouse, like the Dock on a Mac.
(function () {
    var MENU_SIZE = 1.4;   // how big the menu item under the mouse gets
    var SIDE_SIZE = 1.1;   // the same for the logo and phone number
    var MENU_REACH = 150;  // how far the effect spreads, in pixels
    var DOT_SIZE = 2;      // the same two settings for the review dots
    var DOT_REACH = 80;
    var EASE = 0.22;       // how quickly it follows the mouse (0 to 1)

    var lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // area: where the mouse is followed. items: a row that grows and moves apart.
    // sides: things that only grow. Each one is { box, grow, max }.
    function dock(area, items, sides, reach) {
        var all = items.concat(sides);
        var mouse = null;
        var frame = 0;
        all.forEach(function (item) { item.size = 1; });
        items.forEach(function (item) { item.shift = 0; });

        function measure() {
            all.forEach(function (item) { item.box.style.transform = item.grow.style.transform = ''; });
            all.forEach(function (item) {
                var r = item.box.getBoundingClientRect();
                item.left = r.left;
                item.width = r.width;
            });
            all.forEach(draw);
        }

        function draw(item) {
            if (item.shift !== undefined) item.box.style.transform = item.shift ? 'translateX(' + item.shift.toFixed(2) + 'px)' : '';
            item.grow.style.transform = item.size === 1 ? '' : 'scale(' + item.size.toFixed(4) + ')';
        }

        function targetSize(item, distance) {
            if (mouse === null || distance >= reach) return 1;
            return 1 + (item.max - 1) * (1 + Math.cos(Math.PI * distance / reach)) / 2;
        }

        function step() {
            var moving = false;
            var follow = function (item, key, target, close) {
                var gap = target - item[key];
                if (Math.abs(gap) < close) { item[key] = target; } else { item[key] += gap * EASE; moving = true; }
            };

            var targets = items.map(function (item) {
                return targetSize(item, mouse === null ? 0 : Math.abs(mouse - (item.left + item.width / 2)));
            });
            // Share the extra width around the mouse, so the item under it stays put.
            var extra = items.map(function (item, i) { return (targets[i] - 1) * item.width; });
            var anchor = 0;
            if (mouse !== null) {
                items.forEach(function (item, i) {
                    anchor += extra[i] * Math.min(1, Math.max(0, (mouse - item.left) / item.width));
                });
            }
            var before = 0;
            items.forEach(function (item, i) {
                follow(item, 'size', targets[i], 0.001);
                follow(item, 'shift', before + extra[i] / 2 - anchor, 0.1);
                before += extra[i];
            });
            sides.forEach(function (item) {
                var outside = mouse === null ? 0 : Math.max(item.left - mouse, mouse - item.left - item.width, 0);
                follow(item, 'size', targetSize(item, outside), 0.001);
            });

            all.forEach(draw);
            frame = moving ? requestAnimationFrame(step) : 0;
        }

        function start() { if (!frame) frame = requestAnimationFrame(step); }

        area.addEventListener('pointerenter', measure);
        area.addEventListener('pointermove', function (e) {
            if (e.pointerType !== 'mouse' || lessMotion.matches) return; // not for touch
            mouse = e.clientX;
            start();
        });
        area.addEventListener('pointerleave', function () { mouse = null; start(); });
        window.addEventListener('resize', function () { mouse = null; measure(); start(); });
    }

    function each(root, selector, make) { return Array.prototype.map.call(root.querySelectorAll(selector), make); }

    var bar = document.querySelector('.top-row-inner');
    if (bar) {
        // The text grows inside each link, so the link and its underline keep their height.
        var links = each(bar, '.ec-main-menu li', function (li) {
            var link = li.querySelector('a');
            var text = document.createElement('span');
            text.className = 'dock-text';
            while (link.firstChild) text.appendChild(link.firstChild);
            link.appendChild(text);
            return { box: li, grow: text, max: MENU_SIZE };
        });
        var sides = each(bar, '.top-row-logo, .top-row-phone', function (el) {
            return { box: el, grow: el, max: SIDE_SIZE };
        });
        dock(bar, links, sides, MENU_REACH);
    }

    var dots = document.querySelector('.ec-test-section .slick-dots');
    if (dots) {
        dock(dots, each(dots, 'li', function (li) {
            return { box: li, grow: li.querySelector('button'), max: DOT_SIZE };
        }), [], DOT_REACH);
    }
})();
