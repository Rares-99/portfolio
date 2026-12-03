function setupGradeExplorer(explorer) {
  const yearSelect = explorer.querySelector('#grade-year');
  const status = explorer.querySelector('#grade-status');
  const bars = explorer.querySelector('#grade-bars');
  const barTemplate = explorer.querySelector('#grade-bar-template');
  const passNote = explorer.querySelector('#grade-pass-note');
  const gradeOrder = ['A', 'A1', 'A2', 'B+', 'B', 'C1'];

  // The table is the source for both the displayed grades and the chart.
  const years = [...explorer.querySelectorAll('tbody[data-year]')].map((group) => {
    const gradeCells = group.querySelectorAll('td');
    const counts = new Map();
    let passCount = 0;

    for (const cell of gradeCells) {
      if (cell.hasAttribute('data-pass')) {
        passCount += 1;
      } else {
        const grade = cell.textContent.trim();
        counts.set(grade, (counts.get(grade) ?? 0) + 1);
      }
    }

    return { group, counts, passCount, total: gradeCells.length };
  });

  // Keep the same axis for every year so equal counts have equal bar lengths.
  const largestCount = Math.max(0, ...years.flatMap((year) => [...year.counts.values()]));
  const tickStep = Math.max(1, Math.ceil(largestCount / 4));
  const axisMaximum = tickStep * 4;
  explorer.querySelectorAll('#grade-axis span').forEach((tick, index) => {
    tick.textContent = index * tickStep;
  });

  function showSelectedYear() {
    const selected = years.find((year) => year.group.dataset.year === yearSelect.value);
    if (!selected) return;

    for (const year of years) {
      year.group.hidden = year !== selected;
    }

    const gradeLabels = [...selected.counts.keys()];
    gradeLabels.sort((first, second) => gradeOrder.indexOf(first) - gradeOrder.indexOf(second));
    const newBars = gradeLabels.map((grade) => {
      const count = selected.counts.get(grade);
      const bar = barTemplate.content.firstElementChild.cloneNode(true);
      bar.querySelector('.grade-bar-label').textContent = grade;
      bar.querySelector('.grade-bar-count').textContent = count;
      bar.querySelector('.grade-bar-fill').style.width = `${count / axisMaximum * 100}%`;
      return bar;
    });

    bars.replaceChildren(...newBars);
    passNote.hidden = selected.passCount === 0;
    passNote.textContent = selected.passCount === 1
      ? 'One additional module was recorded as Pass (PS).'
      : `${selected.passCount} additional modules were recorded as Pass (PS).`;
    status.textContent = `${selected.total} modules in Year ${yearSelect.value}.`;
  }

  showSelectedYear();
  yearSelect.addEventListener('change', showSelectedYear);
  explorer.querySelector('#grade-controls').hidden = false;
  explorer.querySelector('#grade-chart-column').hidden = false;
}

setupGradeExplorer(document.querySelector('#grade-explorer'));

function setupSkillFilter(section) {
  const controls = section.querySelector('#skill-filter-controls');
  const grid = section.querySelector('#skill-cards');
  const status = section.querySelector('#skill-filter-status');
  const buttons = controls.querySelectorAll('[data-skill-filter]');
  const skillGroups = grid.querySelectorAll('[data-skill-category]');

  function showSkillCategory(activeButton) {
    const category = activeButton.dataset.skillFilter;
    const showAll = category === 'all';

    for (const group of skillGroups) {
      group.hidden = !showAll && group.dataset.skillCategory !== category;
    }

    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === activeButton));
    }

    grid.toggleAttribute('data-filtered', !showAll);
    status.textContent = showAll
      ? `Showing all ${skillGroups.length} skill groups.`
      : `Showing ${activeButton.textContent.trim().toLowerCase()} skills.`;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => showSkillCategory(button));
  }

  showSkillCategory(controls.querySelector('[data-skill-filter="all"]'));
  controls.hidden = false;
}

setupSkillFilter(document.querySelector('#skills'));

const mobileMenu = document.querySelector('#primary-menu');
const desktopNavigation = window.matchMedia('(min-width: 768px)');

mobileMenu.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || desktopNavigation.matches || !mobileMenu.classList.contains('show')) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;

  // Jump after the menu closes so the target does not move while scrolling.
  event.preventDefault();
  mobileMenu.addEventListener('hidden.bs.collapse', () => {
    window.location.hash = link.hash;
    section.focus();
  }, { once: true });
  bootstrap.Collapse.getOrCreateInstance(mobileMenu, { toggle: false }).hide();
});

const contactModal = document.querySelector('#contact-modal');
const firstContactControl = contactModal.querySelector('.btn-close');
const lastContactControl = contactModal.querySelector('.contact-actions a:last-child');

// Wrap Tab at the edges of the dialog, including when it sits at the end of the page.
contactModal.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;

  const edge = event.shiftKey ? firstContactControl : lastContactControl;
  if (document.activeElement !== edge) return;

  event.preventDefault();
  const destination = event.shiftKey ? lastContactControl : firstContactControl;
  destination.focus();
});
