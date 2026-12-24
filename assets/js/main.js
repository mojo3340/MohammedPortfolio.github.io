// Keep all navigation links visible if JavaScript is unavailable.
(() => {
  const header = document.querySelector('header');
  const nav = header.querySelector('nav');
  const mobile = matchMedia('(max-width: 1000px)');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'menu-toggle';
  nav.id = 'site-nav';
  toggle.setAttribute('aria-controls', nav.id);
  nav.before(toggle);

  // Keep the accessible label in sync with the menu.
  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  setOpen(false);
  toggle.onclick = () => setOpen(!isOpen());

  // Close on selection, outside clicks, Escape or focus leaving the header.
  document.addEventListener('click', event => {
    if (isOpen() && !toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  mobile.onchange = () => setOpen(false);

  // Match anchor offsets to the actual bar height, including text zoom.
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--bar-height', header.offsetHeight + 'px');
  }).observe(header);
})();

// Show inclusive tenure. Roles without an end date run through this month.
const career = document.querySelector('.career');
if (career) {
  const now = new Date();
  const current = now.getFullYear() * 12 + now.getMonth() + 1;
  function monthIndex(date) {
    const [year, month] = date.split('-').map(Number);
    return year * 12 + month;
  }

  for (const role of career.children) {
    const { start, end } = role.dataset;
    const total = (end ? monthIndex(end) : current) - monthIndex(start) + 1;
    const years = Math.floor(total / 12);
    const months = total % 12;
    const parts = [];
    if (years) parts.push(years + (years === 1 ? ' year' : ' years'));
    if (months) parts.push(months + (months === 1 ? ' month' : ' months'));

    const label = role.querySelector('small');
    label.title = label.textContent;
    label.textContent = parts.join(' ') + (end ? '' : ' · Current');
  }
}

// Homepage carousel. Keep Pratik first regardless of the source order.
const quotes = document.querySelector('.quotes');
if (quotes && window.references?.length > 1) startCarousel(quotes, window.references);

function startCarousel(panel, records) {
  const slides = panel.querySelector('.slides');
  const tools = panel.querySelector('.quote-tools');
  const [playback, previous, next] = tools.querySelectorAll(':scope > button');
  const position = panel.querySelector('.position');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches;
  let index = 0;
  let timer;
  let visible = true;

  // Use the same quotes and roles as the full recommendations page.
  // Replace the static fallback once the shared records are available.
  slides.replaceChildren();
  for (const person of records) {
    const slide = document.createElement('div');
    const quote = document.createElement('blockquote');
    const name = document.createElement('strong');
    quote.textContent = '“' + person.quote + '”';
    name.textContent = person.name;
    slide.append(quote, name, document.createElement('br'), person.role);
    if (person.id === 'pratik') slides.prepend(slide);
    else slides.append(slide);
  }

  // Let visitors jump straight to a recommendation.
  const dots = panel.querySelector('.quote-dots');
  const slidesList = Array.from(slides.children);
  slidesList.forEach((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Show recommendation from ' + slide.querySelector('strong').textContent);
    dot.onclick = () => { playing = false; move(i - index); };
    dots.append(dot);
  });

  // Allow extra reading time for the featured endorsement.
  function schedule() {
    clearTimeout(timer);
    playback.textContent = playing ? 'Pause' : 'Play';
    slides.setAttribute('aria-live', playing ? 'off' : 'polite');
    if (playing && visible && !document.hidden) {
      timer = setTimeout(() => move(1), index === 0 ? 12000 : 8000);
    }
  }

  function move(step) {
    const count = slidesList.length;
    index = (index + step + count) % count;
    slidesList.forEach((slide, i) => {
      dots.children[i].setAttribute('aria-current', String(i === index));
      slide.setAttribute('aria-hidden', String(i !== index));
    });
    position.textContent = (index + 1) + ' / ' + count;
    schedule();
  }

  // Manual navigation pauses rotation until the visitor chooses Play.
  playback.onclick = () => { playing = !playing; schedule(); };
  previous.onclick = () => { playing = false; move(-1); };
  next.onclick = () => { playing = false; move(1); };
  panel.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) {
      playing = false;
      schedule();
    }
  });
  motion.onchange = () => { playing = false; schedule(); };
  // Suspend the timer when the tab or the carousel is out of view.
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return;
      visible = entry.isIntersecting;
      schedule();
    }).observe(panel);
  }
  panel.querySelector('.quote-label').hidden = false;
  tools.hidden = false;
  move(0);
}
