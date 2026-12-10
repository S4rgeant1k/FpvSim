(function() {
        var de = document.documentElement
          , rq = de.requestFullscreen || de.webkitRequestFullscreen;
        function isFs() {
            return !!(document.fullscreenElement || document.webkitFullscreenElement);
        }
        function tog() {
            try {
                if (isFs()) {
                    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
                } else if (rq) {
                    var p = rq.call(de);
                    if (p && p.catch)
                        p.catch(function() {});
                }
            } catch (e) {}
        }
        function upd() {
            var t = isFs() ? '⛶ Vollbild beenden' : '⛶ Vollbild';
            document.querySelectorAll('.fsBtn').forEach(function(b) {
                if (!rq)
                    b.classList.add('hide');
                var k = b.dataset.k;
                if (k !== t) {
                    b.dataset.k = t;
                    b.textContent = (window.tr ? window.tr(t) : t);
                }
            });
        }
        document.querySelectorAll('.fsBtn').forEach(function(b) {
            b.addEventListener('click', function(e) {
                e.stopPropagation();
                tog();
                b.blur();
            });
        });
        document.addEventListener('fullscreenchange', upd);
        document.addEventListener('webkitfullscreenchange', upd);
        window.addEventListener('keydown', function(e) {
            if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || '')) {
                tog();
            }
        });
        upd();
    }
    )();
