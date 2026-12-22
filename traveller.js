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

function positionTraveller() {
  const spanish = document.documentElement.lang === 'es';
  const hero = document.querySelector('body > div:not([hidden]) .hero');
  traveller.hidden = scrollY > 48 || innerWidth < 300;
  if (traveller.hidden) return;
  const bounds = hero.getBoundingClientRect();
  const floor = Math.min(innerHeight, bounds.bottom);
  traveller.style.setProperty('--lift', (innerHeight - floor) + 'px');
  traveller.hidden = innerWidth <= 800 && floor - hero.querySelector('.cta').getBoundingClientRect().bottom < 115;
  if (traveller.hidden) return;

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
  for (const event of events) window.removeEventListener(event, positionTraveller);
}
dismiss.onclick = closeTraveller;
traveller.onkeydown = event => {
  if (event.key === 'Escape') closeTraveller();
};
const events = ['scroll', 'resize', 'hashchange'];
for (const event of events) window.addEventListener(event, positionTraveller, {passive:true});
positionTraveller();
