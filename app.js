const projects = [
  ['Balenciaga','BALENCIAGA','UI/UX · WEB','2026','브랜드의 강렬한 이미지와 자연스러운 상품 탐색 경험'],
  ['Wavvexretrov','WAVVE X RETROV','UI/UX · OTT','2026','추억의 콘텐츠를 새롭게 발견하는 OTT 서비스 경험'],
  ['Razer','RAZER','UI/UX · E-COMMERCE','2026','취향에 맞는 게이밍 장비를 구성하는 쇼핑 서비스'],
  ['Tydye','TYDYE','CHARACTER · BRANDING','2023','폐타이어를 활용한 시민 참여형 도시재생 프로젝트'],
  ['Magicalnote','MAGICAL NOTE!','CHARACTER · GAME CONCEPT','2025','꼬마 마녀와 함께 성장하는 스토리 기반 캐릭터 세계관'],
  ['Dcgc','DOCHIN GAECHIN (DCGC)','CHARACTER · BRANDING','2024','오래된 친구들의 개성을 담은 친근한 캐릭터 브랜딩'],
  ['Poppy','POPPY PLAYTIME','GRAPHIC · INFOGRAPHIC','2024','게임의 세계관과 주요 요소를 구조화한 인포그래픽'],
  ['CeDesign','CE DESIGN','EDITORIAL · DESIGN','2024','지속 가능한 미래를 위한 순환경제 가이드북 편집디자인']
];
const detailPages = ['balenciaga','wavve-retrov','razer'];
const categories = [[0,1,2,3,4,5,6,7],[0,1,2],[3,4,5],[6],[7]];
const filters = document.querySelectorAll('.filters button');
const track = document.querySelector('.viewport');
const controls = document.querySelector('.controls');
const pageCount = document.querySelector('.page-count');
let current = 0;

function show(index) {
  const total = track.children.length;
  current = (index + total) % total;
  [...track.children].forEach((card,i) => {
    card.style.setProperty('--offset', i-current);
    card.classList.toggle('current', i===current);
    card.setAttribute('aria-hidden', i!==current);
    const link = card.querySelector('a');
    if (link) link.tabIndex = i===current ? 0 : -1;
  });
  pageCount.textContent = (current + 1) + ' / ' + total;
  document.querySelector('.sr').textContent = pageCount.textContent + ' · ' + track.children[current].querySelector('h3').textContent;
}

function selectCategory(category) {
  filters.forEach((button,i) => button.setAttribute('aria-pressed',i===category));
  const list = categories[category];
  document.querySelector('#count').textContent = '프로젝트 '+list.length+'개';
  controls.querySelectorAll('button').forEach(button => button.disabled = list.length === 1);
  track.replaceChildren();
  list.forEach((id,i) => {
    const [image,title,genre,year,description] = projects[id];
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `<div class="card-image"><img src="assets/${image}.png" alt="" draggable="false"></div>
      <div class="meta"><span>${genre}</span><span>${year}</span></div>
      <h3>${title}</h3><p>${description}</p>`;
    const detail = detailPages[id];
    if (detail) {
      const link = document.createElement('a');
      link.draggable = false;
      link.href = 'projects/' + detail + '.html';
      link.setAttribute('aria-label', title + ' 프로젝트 상세 보기');
      link.append(...card.childNodes);
      card.append(link);
    }
    card.addEventListener('click', event => {
      if ((dragged && event.detail) || i !== current) event.preventDefault();
      if (!dragged && i !== current) show(i);
    });
    track.append(card);
  });
  show(0);
}
filters.forEach((button,i)=>button.addEventListener('click',()=>selectCategory(i)));
controls.firstElementChild.addEventListener('click',()=>show(current-1));
controls.lastElementChild.addEventListener('click',()=>show(current+1));
track.addEventListener('keydown',event=>{
  if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
    event.preventDefault();
    show(current+(event.key==='ArrowLeft'?-1:1));
  }
});
let start, dragged = false;
track.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  dragged = false;
  if (track.children.length < 2) return;
  start = event.clientX;
  event.target.setPointerCapture(event.pointerId);
});
track.addEventListener('pointermove', event => {
  if (!event.isPrimary || start === undefined) return;
  const delta = event.clientX - start;
  if (!dragged && Math.abs(delta) < 8) return;
  dragged = true;
  track.classList.add('dragging');
  const scale = track.getBoundingClientRect().width / track.offsetWidth;
  track.style.setProperty('--drag-x', delta / scale + 'px');
});
function endDrag(event) {
  if (!event.isPrimary || start === undefined) return;
  const distance = event.clientX - start;
  start = undefined;
  track.classList.remove('dragging');
  track.style.removeProperty('--drag-x');
  if (event.type === 'pointerup' && Math.abs(distance) >= 40) {
    dragged = true;
    show(current + (distance < 0 ? 1 : -1));
  }
}
track.addEventListener('pointerup', endDrag);
track.addEventListener('pointercancel', endDrag);
track.addEventListener('lostpointercapture', endDrag);

function fitPage(){
  const width=document.documentElement.clientWidth;
  const scale=matchMedia('(max-width:960px)').matches?1:Math.min(width/1920,1);
  document.querySelector('header').style.zoom=scale;
  document.querySelector('main').style.zoom=scale;
  document.documentElement.style.setProperty('--art-scale',Math.min(width*.88/712,1));
}
selectCategory(0);
if (new URLSearchParams(location.search).get('project') === 'tydye') show(3);
function updateSelectedLinks() {
  document.querySelectorAll('header nav a, .actions a').forEach(link => {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
updateSelectedLinks();
window.addEventListener('hashchange', updateSelectedLinks);
fitPage();
window.addEventListener('resize',fitPage);
window.addEventListener('load',fitPage);

// Keep the full lines in the layout while revealing their letters.
function startPortfolioMotion() {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const restore = [];
    function textSequence(root, speeds) {
      const sequence = gsap.timeline({paused:true});
      let time = 0.12;
      root.querySelectorAll('[data-type]').forEach((line,i) => {
        const text = line.textContent;
        const letters = Array.from(text, char => {
          const span = document.createElement('span');
          span.textContent = char;
          return span;
        });
        line.replaceChildren(...letters);
        restore.push(() => line.textContent = text);
        gsap.set(letters, {opacity:0});
        sequence.to(letters, {opacity:1, duration:0.045, stagger:speeds[i], ease:'none'}, time);
        time += letters.length * speeds[i] + 0.14;
      });
      const lines = root.querySelectorAll('[data-rise]');
      gsap.set(lines, {opacity:0, y:14});
      sequence.to(lines, {opacity:1, y:0, duration:0.76, stagger:0.19, ease:'power3.out'}, time);
      return sequence;
    }

    textSequence(document.querySelector('.intro'), [0.032,0.057,0.053]).play();
    const about = textSequence(document.querySelector('.philosophy'), [0.072,0.072,0.072]);
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) {
        about.play();
        observer.disconnect();
      }
    }, {threshold:0.12});
    observer.observe(document.querySelector('.philosophy h3'));

    gsap.to('.cloud', {scale:1.035, duration:1.45, ease:'sine.inOut', repeat:3, yoyo:true});
    // Separate motion axes preserve the original rotation of each SVG.
    document.querySelectorAll('.art img:not(.cloud)').forEach((image,i) => {
      const wave = (property, amount, duration, phase) => {
        const tween = gsap.fromTo(image, {[property]:'-'+amount}, {
          [property]:amount, duration, yoyo:true, repeat:-1, ease:'sine.inOut'
        });
        tween.totalTime(duration * phase);
      };
      wave('--drift-x', [6,9,7,8][i]+'px', [3.7,4.3,3.15,4.65][i], [0.5,1.2,0.8,1.65][i]);
      wave('--drift-y', [13,10,15,12][i]+'px', [2.55,2.12,2.84,2.35][i], [0.45,1.55,1.1,0.1][i]);
      wave('--tilt', [2,2.5,3,2.2][i]+'deg', [3.1,3.65,4.12,2.97][i], [1.2,0.25,0.8,1.7][i]);
    });
    return () => {
      observer.disconnect();
      restore.forEach(reset => reset());
    };
  });
}
if (window.gsap && 'IntersectionObserver' in window) startPortfolioMotion();
