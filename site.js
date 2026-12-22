const languages = document.querySelectorAll('body > [lang]');
function localize() {
  const fragment = location.hash.slice(1);
  const lang = fragment.match(/(?:^|-)(es|en)$/)?.[1] ||
    (navigator.language.startsWith('es') ? 'es' : 'en');
  document.documentElement.lang = lang;
  for (const page of languages) {
    page.hidden = page.lang !== lang;
    if (page.hidden) continue;
    document.title = 'Rosting · ' + page.dataset.title;
    for (const img of page.querySelectorAll('[data-file]:not([src])')) {
      img.src = '' + lang + '-' + img.dataset.file + '.webp';
    }
    document.getElementById(fragment)?.scrollIntoView();
  }
}
localize();
window.addEventListener('hashchange', localize);
for (const link of document.querySelectorAll('.switch a')) {
  link.addEventListener('keydown', event => {
    if (event.key === ' ') {
      event.preventDefault();
      link.click();
    }
  });
}
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.2,.75,.22,1)';
  const active = new Set();

  function play(element, frames, duration, delay = 0, easing = ease) {
    if (reduce.matches || !element.animate) return;
    const animation = element.animate(frames, { duration, delay, easing, fill: 'backwards' });
    active.add(animation);
    animation.onfinish = animation.oncancel = () => active.delete(animation);
  }
  reduce.addEventListener('change', () => {
    if (reduce.matches) for (const animation of active) animation.cancel();
  });

  // The SVG's existing route defines both the plane's position and its heading.
  function takeOff(scene) {
    const [route, plane] = scene.querySelectorAll('svg path');
    const distance = route.getTotalLength();
    const bounds = route.getBBox();
    const flight = [];
    const trail = [];
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      const progress = t * t * (3 - 2 * t);
      const d = progress * (distance + 31);
      const point = route.getPointAtLength(Math.min(d, distance));
      const a = route.getPointAtLength(Math.max(0, Math.min(d, distance) - 1));
      const b = route.getPointAtLength(Math.min(distance, d + 1));
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      const extra = Math.max(0, d - distance);
      const x = point.x + extra * Math.cos(angle);
      const y = point.y + extra * Math.sin(angle);
      flight.push({
        transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + angle + 'rad) scale(2)',
        opacity: Math.min(1, t * 12)
      });
      const tail = route.getPointAtLength(Math.max(0, d - 25));
      const right = Math.max(0, (bounds.x + bounds.width - tail.x) / bounds.width * 100);
      trail.push({clipPath: 'inset(-5px ' + right + '% -5px -2px)'});
    }
    flight[80].transform = 'translate(516px,28px) rotate(-40deg) scale(2)';
    play(route, trail, 2350, 320, 'linear');
    play(plane, flight, 2350, 320, 'linear');
    for (const [selector, start, end, delay] of [
      ['.front', 'translate(7%,4%) rotate(-2deg)', 'rotate(-7deg)', 0],
      ['.back', 'translate(-26%,5%) rotate(1deg)', 'rotate(10deg)', 80]
    ]) {
      play(scene.querySelector(selector), [{transform:start}, {transform:end}], 740, delay);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target: scene, isIntersecting} of entries) {
        if (!scene.dataset.flying) {
          if (!isIntersecting) continue;
          scene.dataset.flying = 'true';
          if (!reduce.matches) takeOff(scene);
        }
        const animations = scene.getAnimations({subtree:true});
        if (!animations.length) observer.unobserve(scene);
        for (const animation of animations) {
          if (isIntersecting) animation.play();
          else animation.pause();
        }
      }
    }, {threshold:0.06});
    document.querySelectorAll('.scene').forEach(scene => observer.observe(scene));
  }

  for (const tour of document.querySelectorAll('.tour')) {
    const rail = tour.querySelector('.rail');
    const slides = [...rail.querySelectorAll('.slide')];
    const [prev, next] = tour.querySelectorAll('.controls button');
    const dialog = tour.parentElement.querySelector('dialog');
    const photo = dialog.querySelector('img');
    const bar = document.createElement('div');
    bar.className = 'preview-nav';
    const count = document.createElement('span');
    count.setAttribute('aria-live', 'polite');
    const left = prev.cloneNode(true);
    const right = next.cloneNode(true);
    bar.append(left, count, right);
    dialog.append(bar);
    let current = 0;

    function update() {
      prev.disabled = rail.scrollLeft < 1;
      next.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2;
    }
    rail.addEventListener('scroll', update);
    new ResizeObserver(update).observe(rail);
    for (const button of [prev, next]) {
      button.onclick = () => rail.scrollBy({
        left: (button === prev ? -1 : 1) * (slides[1].offsetLeft - slides[0].offsetLeft),
        behavior: 'instant'
      });
    }

    photo.onerror = () => {
      photo.alt = slides[current].querySelector('img').alt +
        (tour.id.endsWith('-es') ? ' · Imagen no disponible' : ' · Image unavailable');
    };
    function show(index) {
      if (index < 0 || index >= slides.length) return;
      const thumb = slides[index].querySelector('img');
      current = index;
      left.disabled = index === 0;
      right.disabled = index === slides.length - 1;
      count.textContent = (index + 1) + ' / ' + slides.length;
      photo.src = thumb.src;
      photo.alt = thumb.alt;
      if (!dialog.open) dialog.showModal();
    }
    slides.forEach((slide, i) => { slide.onclick = () => show(i); });
    left.onclick = () => show(current - 1);
    right.onclick = () => show(current + 1);
    dialog.onkeydown = event => {
      if (event.key === 'ArrowRight') show(current + 1);
      if (event.key === 'ArrowLeft') show(current - 1);
    };
    let touch;
    photo.ontouchstart = event => { touch = event.touches.length === 1 ? event.touches[0] : null; };
    photo.ontouchend = event => {
      if (!touch || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - touch.clientX;
      if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY - touch.clientY) * 1.5)) {
        show(current - Math.sign(dx));
      }
      touch = null;
    };
    dialog.onclick = event => {
      if (event.target === dialog || event.target === dialog.firstElementChild) dialog.close();
    };
    dialog.onclose = () => {
      const slide = slides[current];
      slide.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
      slide.focus({preventScroll:true});
    };
  }
})();
