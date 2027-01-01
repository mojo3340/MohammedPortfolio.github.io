// Match filter buttons to the themes in the source records.
const records = window.references;
const topics = {
  All: [],
  Leadership: ['Trusted leadership'],
  Analysis: ['Finance transformation', 'Commercial strategy'],
  Communication: ['Stakeholder influence'],
  Mentoring: ['Developing others'],
};

// Reader layout and selection.
const people = document.querySelector('#people');
const preview = document.querySelector('#preview');
const filters = document.querySelector('#filters');
const mobile = matchMedia('(max-width: 950px)');
let pinned;
let selected;

// Insert text without interpreting it as HTML.
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

// Show the selected source alongside the list or under its mobile row.
function show(person) {
  if (selected === person) return;
  selected = person;
  const row = rows.get(person);
  people.querySelector('.selected')?.classList.remove('selected');
  row.classList.add('selected');
  if (mobile.matches) row.after(preview);
  preview.scrollTop = 0;
  preview.replaceChildren(
    element('h2', person.name),
    element('p', person.role),
    element('blockquote', keepLineEnd('“' + person.quote + '”')),
  );
  // LinkedIn provides a section link.
  const sources = element('div', '', 'reference-sources');
  for (const source of person.sources) {
    if (source === 'LinkedIn') {
      const link = element('a', 'View recommendations on LinkedIn\u00a0↗');
      link.href = 'https://www.linkedin.com/in/mohammedafhussain/details/recommendations/';
      link.target = '_blank';
      link.rel = 'noopener';
      sources.append(link);
    } else {
      sources.append(element('span', source));
    }
  }
  if (sources.childElementCount) preview.append(sources);

  // Keep the text and its attribution together in the reader.
  for (const entry of person.texts) {
    const details = element('details');
    details.append(element('summary', keepLineEnd(entry.title)), element('p', keepLineEnd(entry.text), 'letter'));
    details.addEventListener('toggle', () => {
      if (details.open && details.isConnected) pin(person);
    });
    preview.append(details);
  }
  const release = element('button', 'Unpin preview', 'unpin');
  release.hidden = !pinned;
  release.onclick = unpin;
  preview.append(release);
}

// Keep a chosen preview open while browsing other names.
function pin(person) {
  pinned = person;
  show(person);
  preview.querySelector('.unpin').hidden = false;
  for (const row of people.querySelectorAll('.person')) {
    row.setAttribute('aria-pressed', String(row.dataset.id === person.id));
  }
}

function unpin() {
  pinned = null;
  preview.querySelector('.unpin').hidden = true;
  people.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
}

// Reuse each person's button and its event handlers across filters.
const rows = new Map(records.map(person => {
  const row = element('button', '', 'person');
  row.dataset.id = person.id;
  row.setAttribute('aria-pressed', 'false');
  row.setAttribute('aria-controls', 'preview');
  const info = element('span');
  info.append(
    element('strong', person.name),
    element('span', person.role, 'role'),
  );
  row.append(element('span', person.initials, 'initials'), info);
  const peek = () => {
    if (!mobile.matches && !pinned) show(person);
  };
  row.onmouseenter = peek;
  row.onfocus = peek;
  row.onclick = () => {
    if (pinned === person) unpin();
    else pin(person);
    if (mobile.matches) row.scrollIntoView();
  };
  return [person, row];
}));

// Select the first matching result.
function filter(topic) {
  pinned = null;
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.textContent === topic));
  }
  const matches = records.filter(
    (person) => topic === 'All' || person.themes.some((theme) => topics[topic].includes(theme)),
  );
  // Use the same result set for the visible rows and accessible status.
  document.getElementById('match-count').textContent =
    topic === 'All'
      ? 'Showing all ' + records.length + ' people'
      : 'Showing ' + matches.length + ' of ' + records.length + ' people for ' + topic;
  people.querySelector('.selected')?.classList.remove('selected');
  people.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
  people.replaceChildren(...matches.map(person => rows.get(person)));
  selected = null;
  if (matches.length) show(matches[0]);
  else preview.replaceChildren(element('p', 'No recommendations match this skill yet.'));
}

// Build the filter controls once.
for (const topic of Object.keys(topics)) {
  const button = element('button', topic);
  button.onclick = () => filter(topic);
  filters.append(button);
}
mobile.onchange = () => {
  const anchor = mobile.matches && selected ? people.querySelector('.selected') : people;
  anchor.after(preview);
};
filter('All');

document.querySelector('#counts').textContent = records.length + ' recommendations';

// Only build the complete portfolio when the browser prints it.
const printed = document.querySelector('#printed');
window.addEventListener('beforeprint', () => {
  printed.replaceChildren();
  for (const person of records) {
    printed.append(element('h2', person.name), element('p', person.role));
    for (const entry of person.texts) {
      printed.append(element('h3', entry.title), element('p', keepLineEnd(entry.text), 'letter'));
    }
  }
});
window.addEventListener('afterprint', () => printed.replaceChildren());
document.querySelector('#print').onclick = () => window.print();
