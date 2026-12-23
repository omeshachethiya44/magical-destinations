/* Magical Destinations */

// Change this ONE number to your WhatsApp Business number.
// Country code first, digits only: no +, spaces or leading 0.
const WHATSAPP_NUMBER = '94772092472';

const waUrl = (message) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* WhatsApp buttons and links */
$$('[data-wa]').forEach((link) => { link.href = waUrl(link.dataset.wa); });

/* Logo: show the text name if images/logo.png is missing */
const logo = $('.brand-logo');
const useLogo = () => logo.closest('.brand').classList.add('has-logo');
if (logo.complete && logo.naturalWidth) useLogo();
else logo.addEventListener('load', useLogo);

/* Mobile menu */
const menuButton = $('.menu-button');
const menu = $('#menu');
function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
}
menuButton.addEventListener('click', () =>
    setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        menuButton.focus();
    }
});
document.addEventListener('click', (e) => { if (!e.target.closest('.header')) setMenu(false); });

/* Highlight the current section in the menu */
if ('IntersectionObserver' in window) {
    const links = $$('.menu ul a');
    const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((a) =>
                a.classList.toggle('active', a.hash === `#${entry.target.id}`));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((section) => spy.observe(section));

    /* Gentle entrance for content as it scrolls into view */
    const reveal = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('seen');
            reveal.unobserve(entry.target);
        });
    }, { threshold: 0.12 });
    $$('.reveal').forEach((el) => reveal.observe(el));
} else {
    $$('.reveal').forEach((el) => el.classList.add('seen'));
}

/* Trip planner: build a WhatsApp message from the form */
const monthSelect = $('#month');
const today = new Date();
for (let i = 0; i < 12; i++) {
    const date = new Date(today.getFullYear(), today.getMonth() + i, 1);
    monthSelect.add(new Option(date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })));
}
$('#planner').addEventListener('submit', (e) => {
    e.preventDefault();
    const message = [
        'Hello Magical Destinations! I would like to plan a trip.',
        `Destination: ${$('#destination').value}`,
        `When: ${monthSelect.value}`,
        `Travellers: ${$('#travellers').value || 'Not sure yet'}`,
    ].join('\n');
    const chat = window.open(waUrl(message), '_blank');
    if (chat) chat.opener = null;
    else window.location.href = waUrl(message);
});

/* Photo gallery: native swipe, buttons and a gentle slideshow */
const track = $('.track');
const slides = $$('.slide', track);
const count = $('.count');
const playButton = $('.play');
let timer;
let userPaused = reducedMotion.matches;
let hovering = false;
let visible = false;

const stepWidth = () => slides[1].offsetLeft - slides[0].offsetLeft;
const current = () => Math.round(track.scrollLeft / stepWidth());

function go(direction) {
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const atStart = track.scrollLeft <= 4;
    let left = track.scrollLeft + direction * stepWidth();
    if (direction > 0 && atEnd) left = 0;
    if (direction < 0 && atStart) left = track.scrollWidth;
    track.scrollTo({ left, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
}

function refresh() {
    clearInterval(timer);
    playButton.innerHTML = userPaused ? '&#9654;' : '&#10074;&#10074;';
    playButton.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
    if (!userPaused && !hovering && visible && !document.hidden) {
        timer = setInterval(() => go(1), 3500);
    }
}

$('.next').addEventListener('click', () => { go(1); refresh(); });
$('.prev').addEventListener('click', () => { go(-1); refresh(); });
playButton.addEventListener('click', () => { userPaused = !userPaused; refresh(); });
['pointerenter', 'pointerdown', 'focus'].forEach((type) =>
    track.addEventListener(type, () => { hovering = true; refresh(); }));
['pointerleave', 'pointercancel', 'touchend', 'blur'].forEach((type) =>
    track.addEventListener(type, () => { hovering = false; refresh(); }));
document.addEventListener('visibilitychange', refresh);

let frame;
track.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
        count.textContent = `${Math.min(current() + 1, slides.length)} of ${slides.length}`;
    });
}, { passive: true });

if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        refresh();
    }).observe(track);
}
refresh();

$('#year').textContent = today.getFullYear();

/* Hide the floating button while the hero's own WhatsApp buttons are on screen */
if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
        $('.float-wa').classList.toggle('away', entry.isIntersecting);
    }, { rootMargin: '-40% 0px 0px 0px' }).observe($('.hero'));
}
