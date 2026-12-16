const menuToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const siteNav = document.querySelector<HTMLElement>('[data-site-nav]');

if (menuToggle && siteNav) {
  siteNav.dataset.open = 'false';

  const setMenu = (open: boolean) => {
    menuToggle.setAttribute('aria-expanded', String(open));
    siteNav.dataset.open = String(open);
    document.body.classList.toggle('menu-open', open);
  };

  menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuToggle.focus();
    }
  });

  siteNav.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      setMenu(false);
    }
  });

  const mobileQuery = window.matchMedia('(max-width: 820px)');
  if (!mobileQuery.matches) setMenu(false);
  mobileQuery.addEventListener('change', (event) => {
    if (!event.matches) setMenu(false);
  });
}

const hero = document.querySelector<HTMLElement>('[data-hero-carousel]');
const controls = hero?.querySelector<HTMLElement>('[data-hero-controls]');

if (hero && controls) {
  const slides = hero.querySelectorAll<HTMLElement>('[data-hero-slide]');
  const position = controls.querySelector<HTMLElement>('[data-hero-position]');
  let current = 0;

  function step(delta: number) {
    slides[current].hidden = true;
    current = (current + delta + slides.length) % slides.length;
    slides[current].hidden = false;
    if (position) position.textContent = `${current + 1} / ${slides.length}`;
  }

  controls.hidden = false;
  controls.querySelector('[data-hero-prev]')?.addEventListener('click', () => step(-1));
  controls.querySelector('[data-hero-next]')?.addEventListener('click', () => step(1));
  controls.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
}

const publicationControls = document.querySelector<HTMLElement>('[data-publication-controls]');
const searchInput = document.querySelector<HTMLInputElement>('[data-publication-search]');
const yearSelect = document.querySelector<HTMLSelectElement>('[data-publication-year]');
const resetButton = document.querySelector<HTMLButtonElement>('[data-publication-reset]');
const resultCount = document.querySelector<HTMLElement>('#publication-count');
const noResults = document.querySelector<HTMLElement>('#no-results');

if (publicationControls && searchInput && yearSelect && resetButton && resultCount) {
  publicationControls.hidden = false;
  const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-publication]'));

  const applyFilters = () => {
    const terms = searchInput.value
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const selectedYear = yearSelect.value;
    let visibleCount = 0;

    for (const row of rows) {
      const searchText = row.dataset.search ?? '';
      const matchesYear = !selectedYear || row.dataset.year === selectedYear;
      const matchesTerms = terms.every((term) => searchText.includes(term));
      const visible = matchesYear && matchesTerms;
      row.hidden = !visible;
      if (visible) visibleCount += 1;
    }

    resultCount.textContent = `${visibleCount} publication${visibleCount === 1 ? '' : 's'}`;
    if (noResults) noResults.hidden = visibleCount !== 0;
  };

  searchInput.addEventListener('input', applyFilters);
  yearSelect.addEventListener('change', applyFilters);
  resetButton.addEventListener('click', () => {
    searchInput.value = '';
    yearSelect.value = '';
    applyFilters();
    searchInput.focus();
  });
}
