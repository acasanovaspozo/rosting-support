const traveller = document.querySelector('.traveller');
const passport = traveller.querySelector('.passport');
const notice = traveller.querySelector('.notice');
const dismiss = traveller.querySelector('.dismiss');
let introduced = false;
let collapseTimer;

function announce(open) {
  clearTimeout(collapseTimer);
  notice.hidden = !open;
  passport.setAttribute('aria-expanded', String(open));
}

function localizeTraveller() {
  const spanish = document.documentElement.lang === 'es';
  traveller.hidden = false;
  if (traveller.lang === document.documentElement.lang) return;
  traveller.lang = document.documentElement.lang;
  passport.setAttribute('aria-label', spanish ? 'Lanzamiento de Rosting' : 'Rosting launch');
  dismiss.setAttribute('aria-label', spanish ? 'Cerrar aviso' : 'Dismiss announcement');
  notice.querySelector('strong').textContent = spanish ? '¡Nos vemos a bordo!' : 'See you on board!';
  notice.querySelector('span').textContent = spanish ? 'Próximamente en el App Store' : 'Coming soon to the App Store';
  if (!introduced) {
    introduced = true;
    traveller.classList.add('arriving');
    announce(true);
    setTimeout(() => traveller.classList.remove('arriving'), 4600);
    collapseTimer = setTimeout(() => {
      if (!traveller.matches(':focus-within, :hover')) announce(false);
    }, 8000);
  }
}

passport.onclick = () => announce(notice.hidden);
function closeTraveller() {
  clearTimeout(collapseTimer);
  document.querySelector('body > div:not([hidden]) .cta').focus({preventScroll:true});
  traveller.remove();
  window.removeEventListener('hashchange', localizeTraveller);
}
dismiss.onclick = closeTraveller;
traveller.onkeydown = event => {
  if (event.key === 'Escape') closeTraveller();
};
window.addEventListener('hashchange', localizeTraveller);
localizeTraveller();
