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

    // 4. 建站计时器：从建站时间开始累计
    (function uptime() {
        var start = new Date('2023-10-20T08:13:00');   // 建站时间
        var dEl = document.getElementById('days');
        var hEl = document.getElementById('hours');
        var mEl = document.getElementById('minutes');
        var sEl = document.getElementById('seconds');
        if (!dEl || !hEl || !mEl || !sEl) return;

        function pad(n) { return n < 10 ? '0' + n : '' + n; }

        function tick() {
            var diff = Date.now() - start.getTime();
            if (diff < 0) diff = 0;                       // 防止建站时间在未来
            var days = Math.floor(diff / 86400000);       // 1000*60*60*24
            var hours = Math.floor(diff % 86400000 / 3600000);
            var mins = Math.floor(diff % 3600000 / 60000);
            var secs = Math.floor(diff % 60000 / 1000);
            dEl.textContent = days;
            hEl.textContent = pad(hours);
            mEl.textContent = pad(mins);
            sEl.textContent = pad(secs);
        }

        tick();
        setInterval(tick, 1000);
    })();

    // 5. 夜间模式：跟随系统 + 手动切换记忆
    var root = document.documentElement;
    var toggleBtn = document.getElementById('themeToggle');
    var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

    // 读取手动选择（没有则跟随系统）
    function applyTheme() {
        var saved = localStorage.getItem('theme');   // 'dark' / 'light' / null
        var isDark = saved ? saved === 'dark' : darkQuery.matches;
        root.setAttribute('data-theme', isDark ? 'dark' : 'light');
        if (toggleBtn) toggleBtn.textContent = isDark ? '☀️' : '🌙';
    }

    // 首次应用
    applyTheme();

    // 系统主题变化时，若用户没手动选过，则自动跟随
    darkQuery.addEventListener('change', function () {
        if (!localStorage.getItem('theme')) applyTheme();
    });

    // 点击按钮：手动切换并记忆
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            var nowDark = root.getAttribute('data-theme') === 'dark';
            var next = nowDark ? 'light' : 'dark';
            localStorage.setItem('theme', next);
            applyTheme();
        });
    }
})();
