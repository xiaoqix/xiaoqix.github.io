// 小站脚本 —— 轻量实现：IntersectionObserver + rAF，无依赖
(function () {
    'use strict';

    // 1. 滚动进入视口：给 .reveal 加 .visible，动画结束后清理 will-change
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // 展开技能条后触发一次数字滚动
                    entry.target.querySelectorAll('.stat-num').forEach(countUp);
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });
        revealEls.forEach(function (el) { io.observe(el); });
    } else {
        // 兜底：直接全部显示
        revealEls.forEach(function (el) {
            el.classList.add('visible');
            countUp(el.querySelector('.stat-num'));
        });
    }

    // 2. 数字从 0 滚动到目标值（rAF + 缓动，单次执行）
    function countUp(el) {
        if (!el || el.dataset.done) return;
        el.dataset.done = '1';
        var target = parseInt(el.dataset.count, 10) || 0;
        var suffix = el.dataset.suffix || '';
        var duration = 900;
        var start = null;

        function step(ts) {
            if (start === null) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
            el.textContent = Math.round(target * eased) + suffix;
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // 3. 移动端菜单开关
    var hamburger = document.getElementById('hamburger');
    var menu = document.getElementById('navMenu');
    if (hamburger && menu) {
        hamburger.addEventListener('click', function () {
            menu.classList.toggle('open');
        });
        menu.addEventListener('click', function (e) {
            if (e.target.matches('.nav-link')) menu.classList.remove('open');
        });
    }
})();
