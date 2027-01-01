// Press and release feedback for action buttons on every page.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let held;
  function press(e) {
    const link = e.target.closest('.btn,.pill');
    if (!link || reduced.matches) return;
    held = link;
    link.classList.remove('rebound');
    link.classList.add('pressed');
  }
  function release() {
    if (!held) return;
    const link = held;
    held = null;
    link.classList.remove('pressed');
    link.classList.add('rebound');
  }
  document.addEventListener('pointerdown', (e) => {
    if (e.button === 0) press(e);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.repeat) press(e);
  });
  for (const event of ['pointerup', 'pointercancel', 'keyup', 'blur'])
    window.addEventListener(event, release);
  document.addEventListener('animationend', (e) => {
    if (e.animationName === 'rebound') e.target.classList.remove('rebound');
  });
  // Replay the release when a new tab took focus before the first frame.
  let away;
  window.addEventListener('blur', () => {
    away = document.querySelector('.pill.rebound,.btn.rebound');
  });
  window.addEventListener('focus', () => {
    if (!away || reduced.matches) return;
    away.classList.remove('rebound');
    void away.offsetWidth;
    away.classList.add('rebound');
    away = null;
  });
  // Older browsers can animate direct links without intercepting modified clicks.
  if (!('onpagereveal' in window) && !reduced.matches && document.body.animate) {
    const isHome = document.documentElement.classList.contains('portfolio');
    const homePath = location.pathname.replace(/(?:references\/index|index)\.html$/, '').replace(/references\/$/, '');
    const homepage = url => url.origin === location.origin &&
      (url.pathname === homePath || url.pathname === homePath + 'index.html');
    const previous = document.referrer && new URL(document.referrer);
    if (!isHome && previous && homepage(previous)) {
      document.body.animate(
        [{ transform: 'scale(.78)', opacity: 0, transformOrigin: '50% 35vh' }, { transform: 'scale(1)', opacity: 1, transformOrigin: '50% 35vh' }],
        { duration: 440, easing: 'cubic-bezier(.22,.75,.18,1)' }
      );
    }
    if (!isHome) document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || link.target || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.shiftKey || event.metaKey || event.altKey ||
          reduced.matches || !homepage(new URL(link.href))) return;
      event.preventDefault();
      const animation = document.body.animate(
        [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.8)', opacity: 0 }],
        { duration: 300, easing: 'ease-in', fill: 'forwards' }
      );
      window.addEventListener('pagehide', () => animation.cancel(), { once: true });
      animation.finished.then(() => location.assign(link.href), () => {});
    });
  }
})();
// Share the same sliding indicator across section links and skill filters.
function positionPortfolioTab(strip, item, instant = false) {
  if (!item) return;
  const marker = strip.querySelector('.slider');
  const { offsetLeft: left, offsetWidth: width } = item;
  if (item.parentElement.id === 'filters' && !marker.getClientRects().length) {
    const start = left - 4;
    const end = left + width + 4 - strip.clientWidth;
    if (start < strip.scrollLeft) strip.scrollLeft = start;
    else if (end > strip.scrollLeft) strip.scrollLeft = end;
    return;
  }
  const center = left + (width - strip.clientWidth) / 2;
  marker.style.width = width + 'px';
  marker.style.transform = 'translateX(' + left + 'px)';
  strip.scrollTo({
    left: center,
    behavior: instant || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}

(() => {
  const strip = document.querySelector('.strip');
  if (!strip) return;
  const position = (instant) =>
    positionPortfolioTab(strip, strip.querySelector('[aria-pressed=true],[aria-current]'), instant);
  position(true);
  requestAnimationFrame(() => strip.classList.add('ready'));
  new ResizeObserver(() => position(true)).observe(strip);
  strip.querySelector('#filters')?.addEventListener('click', () => position(false));
})();

(() => {
  // Close the disclosure on outside clicks, focus changes or Escape.
  const menu = document.querySelector('.site-menu');
  if (!menu) return;
  if (document.body.classList.contains('references'))
    menu.querySelector('a:last-child').setAttribute('aria-current', 'page');
  const close = () => {
    menu.open = false;
  };
  for (const event of ['click', 'focusin'])
    document.addEventListener(event, (e) => {
      if (!menu.contains(e.target) || (e.type === 'click' && e.target.closest('a'))) close();
    });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      close();
      menu.querySelector('summary').focus();
    }
  });
  window.addEventListener('pagehide', close);
})();

// Keep the final pair together in each paragraph without editing the reference records.
function keepLineEnd(text) {
  return text.replace(/(\S) +(\S+)(?= *$)/gm, '$1\u00a0$2');
}

// Both footers use the same notice, with no external content loaded on open.
(() => {
  const trigger = document.querySelector('footer .privacy-link');
  if (!trigger) return;
  const panel = document.createElement('dialog');
  panel.className = 'privacy-notice';
  panel.setAttribute('aria-labelledby', 'privacy-title');
  panel.innerHTML = `
    <div class="privacy-heading">
      <h2 id="privacy-title">Privacy notice</h2>
      <button type="button" aria-label="Close privacy notice" autofocus>&times;</button>
    </div>
    <div class="privacy-copy" tabindex="0" role="region" aria-label="Privacy information">
      <p>Welcome to my portfolio. I&rsquo;m Mohammed Hussain, and this notice explains how I look after your personal information.</p>
      <h3>Visiting this site</h3>
      <p>This site uses no analytics, advertising trackers or cookies. It does not save preferences in your browser. GitHub Pages hosts the site and logs visitors&rsquo; IP addresses for security. See the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement</a>.</p>
      <p>Reports and models open on Microsoft&rsquo;s sites. When you follow an external link, the destination&rsquo;s privacy and cookie policies apply.</p>
      <h3>Getting in touch</h3>
      <p>If you email me or message me on LinkedIn, I use your name, contact details and message to respond. I keep correspondence for as long as I need it to handle your enquiry and any follow-up.</p>
      <h3>Recommendations</h3>
      <p>I publish names, professional roles and recommendations from LinkedIn and references shared with me to show examples of my work. Anyone can read them. I keep them on the site while they remain relevant to my portfolio. You can ask me to correct or remove yours.</p>
      <h3>Why I use this information</h3>
      <p>I rely on my legitimate interests in presenting my professional experience and responding to enquiries. GitHub, my email provider and LinkedIn may process information outside the UK. Their privacy statements explain the safeguards they use.</p>
      <h3>Your rights and questions</h3>
      <p>You can request access to, correction or deletion of your personal information, restrict its processing or object to its use.</p>
      <p>If you have any questions or concerns, please contact me at <a href="mailto:mohammed.hussain23@hotmail.com">mohammed.hussain23@hotmail.com</a>.</p>
      <p>You also have the right to lodge a complaint with the relevant data protection authority.</p>
    </div>`;
  document.body.append(panel);
  trigger.hidden = false;
  trigger.onclick = () => {
    panel.showModal();
    panel.querySelector('.privacy-copy').scrollTop = 0;
  };
  panel.querySelector('button').onclick = () => panel.close();
  panel.onclick = event => {
    if (event.target !== panel) return;
    const box = panel.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) panel.close();
  };
})();
