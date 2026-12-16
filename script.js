// Shri Engineering & Steel — site interactions
(function () {
    'use strict';
    document.documentElement.classList.add('js');

    document.addEventListener('DOMContentLoaded', function () {
        // ---------- Mobile navigation ----------
        var toggle = document.querySelector('.nav-toggle');
        var nav = document.getElementById('site-nav');
        function setNav(open) {
            if (!toggle || !nav) return;
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            nav.classList.toggle('is-open', open);
        }
        if (toggle && nav) {
            toggle.addEventListener('click', function () {
                setNav(toggle.getAttribute('aria-expanded') !== 'true');
            });
            document.addEventListener('click', function (e) {
                if (!e.target.closest('.site-header')) setNav(false);
            });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') setNav(false);
            });
            nav.querySelectorAll('a').forEach(function (a) {
                a.addEventListener('click', function () { setNav(false); });
            });
            window.matchMedia('(min-width: 1025px)').addEventListener('change', function (mq) {
                if (mq.matches) setNav(false);
            });
        }

        // ---------- Header shadow on scroll ----------
        var header = document.querySelector('.site-header');
        function onScroll() {
            if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        // ---------- Footer year ----------
        document.querySelectorAll('[data-year]').forEach(function (el) {
            el.textContent = new Date().getFullYear();
        });

        // ---------- Reveal on scroll ----------
        var revealEls = document.querySelectorAll('[data-reveal]');
        if ('IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        var siblings = Array.prototype.indexOf.call(entry.target.parentNode.children, entry.target);
                        entry.target.style.transitionDelay = Math.min(siblings, 5) * 70 + 'ms';
                        entry.target.classList.add('is-visible');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
            revealEls.forEach(function (el) { io.observe(el); });
        } else {
            revealEls.forEach(function (el) { el.classList.add('is-visible'); });
        }

        // ---------- Services sub-navigation highlight ----------
        var subLinks = document.querySelectorAll('.subnav a');
        if (subLinks.length && 'IntersectionObserver' in window) {
            var map = {};
            subLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
            var spy = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        subLinks.forEach(function (a) { a.classList.remove('is-active'); });
                        var link = map[entry.target.id];
                        if (link) {
                            link.classList.add('is-active');
                            link.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                        }
                    }
                });
            }, { rootMargin: '-45% 0px -50% 0px' });
            Object.keys(map).forEach(function (id) {
                var section = document.getElementById(id);
                if (section) spy.observe(section);
            });
        }

        // ---------- Project filters ----------
        var filterBtns = document.querySelectorAll('.filter-btn');
        var items = document.querySelectorAll('.gallery__item');
        filterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var f = btn.dataset.filter;
                filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
                items.forEach(function (item) {
                    var cats = item.dataset.category.split(' ');
                    item.hidden = !(f === 'all' || cats.indexOf(f) !== -1);
                });
            });
        });

        // ---------- Lightbox ----------
        var box = document.querySelector('.lightbox');
        if (box && typeof box.showModal === 'function') {
            var boxImg = box.querySelector('img');
            var boxCap = box.querySelector('.lightbox__caption');
            var current = 0;
            function visibleItems() {
                return Array.prototype.filter.call(items, function (i) { return !i.hidden; });
            }
            function show(idx) {
                var list = visibleItems();
                if (!list.length) return;
                current = (idx + list.length) % list.length;
                var img = list[current].querySelector('img');
                var title = list[current].querySelector('h3');
                boxImg.src = img.currentSrc || img.src;
                boxImg.alt = img.alt;
                boxCap.textContent = title ? title.textContent : img.alt;
            }
            items.forEach(function (item) {
                item.querySelector('.gallery__btn').addEventListener('click', function () {
                    show(visibleItems().indexOf(item));
                    box.showModal();
                });
            });
            box.querySelector('.lightbox__close').addEventListener('click', function () { box.close(); });
            box.querySelector('.lightbox__prev').addEventListener('click', function () { show(current - 1); });
            box.querySelector('.lightbox__next').addEventListener('click', function () { show(current + 1); });
            box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
            box.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowLeft') show(current - 1);
                if (e.key === 'ArrowRight') show(current + 1);
            });
        }

        // ---------- Contact form validation ----------
        var form = document.getElementById('contactForm');
        if (form) {
            form.addEventListener('submit', function (e) {
                var firstInvalid = null;
                form.querySelectorAll('[required]').forEach(function (input) {
                    var ok = input.checkValidity() && input.value.trim() !== '';
                    input.closest('.field').classList.toggle('is-invalid', !ok);
                    input.setAttribute('aria-invalid', String(!ok));
                    if (!ok && !firstInvalid) firstInvalid = input;
                });
                if (firstInvalid) {
                    e.preventDefault();
                    firstInvalid.focus();
                }
            });
            form.querySelectorAll('[required]').forEach(function (input) {
                input.addEventListener('input', function () {
                    if (input.checkValidity() && input.value.trim() !== '') {
                        input.closest('.field').classList.remove('is-invalid');
                        input.removeAttribute('aria-invalid');
                    }
                });
            });
        }
    });
})();
