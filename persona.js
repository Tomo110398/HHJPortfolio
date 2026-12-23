const cards = [...document.querySelectorAll('#razer-personas > article')];
const pagination = document.querySelector('.persona-controls');
const [previous, next] = pagination.querySelectorAll('button');
const count = pagination.querySelector('.page-count');
const mobile = matchMedia('(max-width: 700px)');
let first = 0;

function showPersonas(index) {
  const visible = mobile.matches ? 1 : 2;
  const last = cards.length - visible;
  first = Math.max(0, Math.min(index, last));
  cards.forEach((card, position) => {
    card.hidden = position < first || position >= first + visible;
  });
  count.textContent = (first + 1) + ' / ' + (last + 1);
  previous.setAttribute('aria-disabled', first === 0);
  next.setAttribute('aria-disabled', first === last);
}

previous.addEventListener('click', () => showPersonas(first - 1));
next.addEventListener('click', () => showPersonas(first + 1));
mobile.addEventListener('change', () => showPersonas(first));
showPersonas(0);
pagination.hidden = false;
