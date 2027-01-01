// Show the full name in the sticky header only after the heading has scrolled behind it.
(() => {
  const header = document.querySelector('header');
  const brand = header.querySelector('.brand');
  const heading = document.querySelector('.hero h1');
  const initials = brand.textContent;
  const fullName = heading.textContent.trim().replace(/\s+/g, ' ');
  let observer;
  new ResizeObserver(() => {
    observer?.disconnect();
    observer = new IntersectionObserver(([entry]) => {
      const next = entry.isIntersecting ? initials : fullName;
      if (brand.textContent !== next) brand.textContent = next;
    }, { rootMargin: '-' + header.offsetHeight + 'px 0px 0px' });
    observer.observe(heading);
  }).observe(header);
})();

// Keep the footer in sync with the single location statement in the overview.
const availability = document.querySelector('.hero .availability');
document.querySelector('.footer-profile').append(availability.cloneNode(true));
document.querySelector('#footer-locations').append(availability.cloneNode(true));

// Build the experience cards from the readable fallback rows.
(() => {
  const panel = document.querySelector('dialog[aria-labelledby="detailTitle"]');
  panel.querySelector('button').onclick = () => panel.close();
  panel.onclick = (e) => {
    if (e.target.closest('a')) panel.close();
    if (e.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      panel.close();
  };
  function tile(role, company, dates, logo, details) {
    const el = document.createElement('button');
    el.className = 'tile';
    el.setAttribute('aria-haspopup', 'dialog');
    el.innerHTML = logo + '<strong>' + company + '</strong><small>' + keepLineEnd(role) + '</small>' + '<span class="more"><span class="plus" aria-hidden="true"></span></span>';
    el.onclick = () => {
      panel.querySelector('h2').textContent = keepLineEnd(role);
      panel.querySelector('.job-company').replaceChildren(el.firstElementChild.cloneNode(true), company);
      panel.querySelector('.job-dates').textContent = dates;
      panel.querySelector('.job-detail').innerHTML = details;
      const source = el.getBoundingClientRect();
      panel.showModal();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && panel.animate) {
        const end = panel.getBoundingClientRect();
        const dx = source.left + source.width / 2 - end.left - end.width / 2;
        const dy = source.top + source.height / 2 - end.top - end.height / 2;
        const ratio = Math.min(0.96, source.width / end.width, source.height / end.height);
        panel.animate(
          [
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + ratio + ')', opacity: 0.4 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 240, easing: 'cubic-bezier(.2,.75,.25,1)' },
        );
      }
    };
    return el;
  }
  // Each role carries its own logo and result, so reordering the HTML is safe.
  const jobs = document.querySelectorAll('#career .row');
  const career = document.createElement('div');
  jobs.forEach((row) => {
    const { result, logo: logoFile } = row.dataset;
    const name = row.querySelector('strong').textContent;
    const role = row.lastElementChild.firstChild.textContent.trim();

    const logo = logoFile
      ? '<img src="images/' + logoFile + '" alt="">'
      : '<span class="monogram" aria-hidden="true">MS</span>';
    career.append(
      tile(
        role,
        name,
        row.querySelector('p').textContent,
        logo,
        '<h3>' + keepLineEnd(result) + '</h3>' +
          row.lastElementChild.querySelector('p').outerHTML,
      ),
    );
    row.remove();
  });
  document.querySelector('.impact-panel').before(career);
  // Pratik appears in the separate featured quote.
  const quotes = document.querySelector('#voices .quotes');
  for (const ref of window.references || []) {
    if (!ref.quote || ref.id === 'pratik') continue;
    const fig = document.createElement('figure');
    const quote = document.createElement('blockquote'),
      caption = document.createElement('figcaption');
    quote.textContent = keepLineEnd('“' + ref.quote + '”');
    caption.textContent = [ref.name, ref.role].filter(Boolean).join(' · ');
    fig.append(quote, caption);
    quotes.append(fig);
  }
  // Keep touch, arrow keys and buttons in step with native horizontal scrolling.
  function gallery(track) {
    track.classList.add('rail');
    track.tabIndex = 0;
    track.setAttribute('role', 'region');
    const label = track.closest('section').querySelector('h2').textContent;
    track.setAttribute('aria-label', label);
    const bar = document.createElement('div');
    bar.className = 'controls';
    bar.innerHTML =
      '<output></output><button aria-label="Previous">‹</button><button aria-label="Next">›</button>';
    track.after(bar);
    const [prev, next] = bar.querySelectorAll('button');
    const items = Array.from(track.children);
    if (items.length < 2) {
      bar.hidden = true;
      return;
    }
    // Measure card geometry on resize, not on every scroll event.
    let step, width, max, gap, visible;
    function measure() {
      step = items[1].offsetLeft - items[0].offsetLeft;
      gap = step - items[0].offsetWidth;
      width = track.clientWidth;
      visible = Math.max(1, Math.floor((width + gap + 2) / step));
      max = track.scrollWidth - width;
      update();
    }
    function move(dir) {
      track.scrollBy({ left: dir * step });
    }
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    track.onkeydown = (e) => {
      if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        move(e.key === 'ArrowRight' ? 1 : -1);
      }
    };
    function update() {
      if (!step) return;
      const left = Math.max(0, Math.min(max, track.scrollLeft));
      const atStart = left < 2, atEnd = left >= max - 2;
      if (prev.disabled !== atStart) prev.disabled = atStart;
      if (next.disabled !== atEnd) next.disabled = atEnd;
      const first = atEnd ? Math.max(1, items.length - visible + 1) : Math.round(left / step) + 1;
      const last = Math.min(
        items.length,
        Math.max(first, Math.floor((left + width + gap + 2) / step)),
      );
      const text = (first === last ? first : first + '–' + last) + ' / ' + items.length;
      if (bar.firstChild.textContent !== text) bar.firstChild.textContent = text;
    }
    track.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(items[0]);
    measure();
  }
  [career, quotes].forEach(gallery);
})();
// Track the current section while scrolling or following a section link.

(() => {
  const bar = document.querySelector('.sections');
  const links = [...bar.querySelectorAll('a')];
  const targets = links.map((link) => document.getElementById(link.hash.slice(1)));
  let active, pending, timer;
  function select(link, force = false) {
    if (active === link && !force) return;
    active?.removeAttribute('aria-current');
    active = link;
    link.setAttribute('aria-current', 'location');
    positionPortfolioTab(bar, link, force);
  }
  function sync(force = false) {
    if (pending) return;
    const last = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    // Allow for the sticky header and small shifts as mobile content settles.
    const activationLine = bar.getBoundingClientRect().bottom + 64;
    let index = 0;
    targets.forEach((target, i) => {
      if (target.getBoundingClientRect().top <= activationLine) index = i;
    });
    select(links[last ? links.length - 1 : index], force);
  }
  function release() {
    pending = false;
    sync();
  }
  function settle() {
    clearTimeout(timer);
    timer = setTimeout(release, 180);
  }
  links.forEach((link) =>
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      pending = true;
      select(link);
      settle();
    }),
  );
  addEventListener(
    'scroll',
    () => {
      if (pending) settle();
      else sync();
    },
    { passive: true },
  );
  new ResizeObserver(() => sync(true)).observe(bar);
  sync(true);
  requestAnimationFrame(() => bar.classList.add('ready'));
})();

// Project notes and direct links.
(() => {
  const group = document.querySelector(".samples");
  const activeNotes = () => document.querySelector('.method[open]');
  window.addEventListener('hashchange', () => activeNotes()?.close());
  for (const trigger of group.querySelectorAll('.build')) {
    const card = trigger.closest('article');
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    function openNotes() {
      for (const section of panel.querySelectorAll('details[open]')) section.open = false;
      panel.showModal();
      panel.querySelector('.method-body').scrollTop = 0;
    }
    trigger.addEventListener('click', openNotes);
    panel.querySelector('.close').onclick = () => panel.close();
    panel.onclick = event => {
      if (event.target !== panel) return;
      const box = panel.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) panel.close();
    };
    function followBookmark() {
      if (location.hash !== '#' + card.id) return;
      openNotes();
      card.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    window.addEventListener('hashchange', followBookmark);
    followBookmark();
  }
})();

// A horizontal swipe on the explanation changes the selected result.
// Keep vertical page scrolling and native radio behaviour intact.
(() => {
  const copy = document.querySelector('.impact-copy');
  const choices = [...document.querySelectorAll('.metrics input')];
  let start;
  copy.addEventListener('pointerdown', (event) => {
    if (event.isPrimary && event.pointerType === 'touch') start = event;
  });
  copy.addEventListener('pointercancel', () => { start = null; });
  copy.addEventListener('pointerup', (event) => {
    if (event.pointerId !== start?.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
    const current = choices.findIndex(input => input.checked);
    choices[current - Math.sign(dx)]?.click();
  });
})();
