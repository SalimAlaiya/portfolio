const $$ = (s) => document.querySelectorAll(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// reveal on scroll + count-up
const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  seen.unobserve(e.target);
  const n = e.target.querySelector('[data-count]');
  if (!n || calm) return;
  const end = +n.dataset.count, start = performance.now();
  requestAnimationFrame(function step(t) {
    const p = Math.min(1, Math.max(0, (t - start) / 1400));
    n.textContent = Math.round(end * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(step);
  });
}), { threshold: 0.15 });
$$('.reveal').forEach((el) => seen.observe(el));

// clips only play while on screen
const pauseBtn = document.querySelector('.pause');
let paused = calm;
const visible = new Set();
const sync = () => $$('.panels video').forEach((v) => {
  if (!paused && visible.has(v)) v.play().catch(() => {});
  else v.pause();
});
const label = () => {
  pauseBtn.textContent = paused ? 'Play clips' : 'Pause clips';
  pauseBtn.setAttribute('aria-pressed', paused);
};
const onScreen = new IntersectionObserver((entries) => {
  entries.forEach((e) => visible[e.isIntersecting ? 'add' : 'delete'](e.target));
  sync();
}, { threshold: 0.3 });
$$('.panels video').forEach((v) => onScreen.observe(v));
pauseBtn.addEventListener('click', () => { paused = !paused; label(); sync(); });
label();

// video player: third-party frames load only after a click
const player = document.querySelector('.player');
const frame = player.querySelector('.frame');
$$('[data-yt]').forEach((card) => card.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || !player.showModal) return;
  e.preventDefault();
  const { yt } = card.dataset;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`;
  f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  f.title = card.querySelector('span').textContent;
  frame.replaceChildren(f);
  player.classList.toggle('land', card.classList.contains('wide'));
  player.showModal();
}));
player.querySelector('.close').addEventListener('click', () => player.close());
player.addEventListener('click', (e) => { if (e.target === player) player.close(); });
player.addEventListener('close', () => frame.replaceChildren());

// scroll progress
const bar = document.querySelector('.bar i');
addEventListener('scroll', () => {
  bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`;
}, { passive: true });

// hero parallax and card tilt, mouse only
if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    hero.querySelectorAll('[data-depth]').forEach((el) => {
      el.style.setProperty('--x', `${x * el.dataset.depth}px`);
      el.style.setProperty('--y', `${y * el.dataset.depth}px`);
    });
  });
  $$('.card:not(.wide)').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `perspective(700px) rotateY(${x * 12}deg) rotateX(${y * -12}deg)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}
