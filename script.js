const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.getElementById('y').textContent = new Date().getFullYear();

const nav = document.getElementById('nav');
const bar = document.getElementById('progress');
const onScroll = () => {
  nav.classList.toggle('scrolled', scrollY > 20);
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
burger.addEventListener('click', () => { burger.classList.toggle('open'); menu.classList.toggle('open'); });
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { burger.classList.remove('open'); menu.classList.remove('open'); }));

const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.transitionDelay = Math.min(siblings.indexOf(el), 5) * 90 + 'ms';
    el.classList.add('in');
    io.unobserve(el);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const counters = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    reduce ? (el.textContent = end) : requestAnimationFrame(step);
    counters.unobserve(el);
  });
});
document.querySelectorAll('[data-count]').forEach(el => counters.observe(el));

const words = ['sistemas web a la medida.', 'APIs seguras y escalables.', 'apps móviles con Kotlin.', 'plataformas en tiempo real.'];
const typed = document.getElementById('typed');
if (reduce) typed.textContent = words[0];
else {
  let w = 0, i = 0, del = false;
  const tick = () => {
    const word = words[w];
    typed.textContent = word.slice(0, i);
    if (!del && i === word.length) { del = true; return setTimeout(tick, 1800); }
    if (del && i === 0) { del = false; w = (w + 1) % words.length; }
    i += del ? -1 : 1;
    setTimeout(tick, del ? 35 : 70);
  };
  tick();
}

const card = document.getElementById('tilt');
const win = card.querySelector('.window');
if (!reduce && matchMedia('(pointer: fine)').matches) {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    win.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  });
  card.addEventListener('mouseleave', () => { win.style.transform = ''; });
}

document.querySelectorAll('.card').forEach(c => c.addEventListener('mousemove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', e.clientX - r.left + 'px');
  c.style.setProperty('--my', e.clientY - r.top + 'px');
}));

document.querySelectorAll('.showcase').forEach(showcase => {
  const shot = showcase.querySelector('.shot');
  const thumbs = [...showcase.querySelectorAll('.thumbs button')];
  if (!shot || !thumbs.length) return;
  let current = 0, timer;
  const show = idx => {
    current = idx;
    thumbs.forEach((b, j) => b.classList.toggle('active', j === idx));
    shot.classList.add('fade');
    setTimeout(() => { shot.src = thumbs[idx].dataset.src; shot.alt = thumbs[idx].dataset.alt; shot.onload = () => shot.classList.remove('fade'); }, 250);
  };
  const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show((current + 1) % thumbs.length), 4000); };
  thumbs.forEach((b, j) => b.addEventListener('click', () => { show(j); auto(); }));
  thumbs.slice(1).forEach(b => { const img = new Image(); img.src = b.dataset.src; });
  auto();
});

const links = [...document.querySelectorAll('.nav nav a:not(.btn)')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));
