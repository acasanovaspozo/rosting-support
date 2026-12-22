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
for (const tour of document.querySelectorAll('.tour')) {
  const rail = tour.querySelector('.rail');
  const [prev, next] = tour.querySelectorAll('.controls button');
  function update() {
    prev.disabled = rail.scrollLeft < 1;
    next.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2;
  }
  rail.addEventListener('scroll', update);
  new ResizeObserver(update).observe(rail);
  for (const button of [prev, next]) {
    button.onclick = () => rail.scrollBy({
      left: (button === prev ? -1 : 1) * (rail.children[1].offsetLeft - rail.children[0].offsetLeft),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }
  const dialog = tour.parentElement.querySelector('dialog');
  const enlarged = dialog.querySelector('img');
  rail.querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      enlarged.src = button.firstChild.src;
      enlarged.alt = button.firstChild.alt;
      dialog.showModal();
    };
  });
  dialog.onclick = event => {
    if (event.target !== enlarged) dialog.close();
  };
}
