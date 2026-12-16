const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

// Keep the code panel and its copy action in sync for mouse and keyboard users.
const tabs = [...document.querySelectorAll('[role="tab"]')];
const copy = document.querySelector('#copy');
const feedback = copy.querySelector('span');
let resetFeedback;

function selectTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
  feedback.textContent = 'Copy code';
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
});

copy.addEventListener('click', async () => {
  const code = document.querySelector('[role="tabpanel"]:not([hidden]) code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    feedback.textContent = 'Copied!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = 'Select & copy';
  }
  clearTimeout(resetFeedback);
  resetFeedback = setTimeout(() => { feedback.textContent = 'Copy code'; }, 2500);
});

const limits = document.querySelector('#limits');
function showLimits() {
  if (location.hash === '#limits') limits.open = true;
}
showLimits();
window.addEventListener('hashchange', showLimits);
document.querySelectorAll('a[href="#limits"]').forEach(link => {
  link.addEventListener('click', () => { limits.open = true; });
});

// One set of illustrations. On smaller screens each moves below its own chapter.
const stage = document.querySelector('.stage');
const stageInner = stage.querySelector('.stage-inner');
const frames = [...stage.querySelectorAll('.frame')];
const chapters = [...document.querySelectorAll('.chapters article')];
const dots = [...stage.querySelectorAll('.dots i')];
const compact = matchMedia('(max-width: 759px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobileFrames = frames.map(() => {
  const slot = document.createElement('div');
  slot.className = 'mobile-frame';
  slot.setAttribute('aria-hidden', 'true');
  slot.append(stage.querySelector('.stage-label').cloneNode(true));
  return slot;
});

let chapterObserver;
function showChapter(current) {
  chapters.forEach((chapter, index) => {
    const selected = current === index;
    chapter.classList.toggle('active', selected);
    frames[index].classList.toggle('current', selected);
    frames[index].classList.toggle('previous', index < current);
    dots[index].classList.toggle('current', selected);
  });
}
function arrangeChapters() {
  chapterObserver?.disconnect();
  const mobile = compact.matches;
  chapters.forEach((chapter, i) => {
    const slot = mobileFrames[i];
    const number = chapter.querySelector('.number');
    if (mobile) {
      chapter.prepend(number);
      chapter.append(slot);
      slot.append(frames[i]);
      chapter.classList.add('active');
      frames[i].classList.remove('previous');
      frames[i].classList.toggle('current', reduced.matches);
    } else {
      chapter.querySelector('h3').prepend(number);
      stageInner.append(frames[i]);
      slot.remove();
    }
  });
  if (mobile) {
    if (reduced.matches) return;
    chapterObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.querySelector('.frame').classList.add('current');
          chapterObserver.unobserve(entry.target);
        }
      }
    }, {threshold: .08});
    mobileFrames.forEach(slot => chapterObserver.observe(slot));
    return;
  }
  // Trigger at the reading line without modifying native scroll position or speed.
  const line = (window.innerHeight + document.querySelector('header').offsetHeight) / 2;
  const findChapter = () => {
    const next = chapters.findIndex(chapter => chapter.getBoundingClientRect().bottom > line);
    showChapter(next < 0 ? chapters.length - 1 : next);
  };
  findChapter();
  stage.classList.add('ready');
  chapterObserver = new IntersectionObserver(findChapter, {
    rootMargin: '-' + Math.floor(line) + 'px 0px -' + Math.floor(window.innerHeight - line - 2) + 'px 0px'
  });
  chapters.forEach(chapter => chapterObserver.observe(chapter));
}
arrangeChapters();
let updateLayout;
window.addEventListener('resize', () => {
  clearTimeout(updateLayout);
  if (compact.matches && mobileFrames[0].isConnected) return;
  updateLayout = setTimeout(arrangeChapters, 120);
});
reduced.addEventListener('change', arrangeChapters);

const ribbon = document.querySelector('.ribbon');
for (let n = 14; n >= 0; n--) {
  const layer = document.createElement('i');
  layer.style.setProperty('--n', n);
  ribbon.append(layer);
}

const entrances = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('seen');
      entrances.unobserve(entry.target);
    }
  }
}, {rootMargin: '0px 0px -4% 0px'});
document.querySelectorAll('.reveal').forEach(node => entrances.observe(node));
document.documentElement.classList.add('motion');
