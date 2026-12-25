const mobileSort = document.querySelector('.mobile-sort');
const sortSelect = document.querySelector(mobileSort.dataset.select);
const filterContainer = mobileSort.parentElement;
const filterButton = filterContainer.querySelector('[aria-controls]');
const sortButton = document.createElement('button');
const sortPanel = document.createElement('div');
sortButton.type = 'button';
sortButton.className = 'mobile-filter-control';
sortButton.setAttribute('aria-controls', 'mobile-sort-options');
sortButton.innerHTML = '<span><small>Ordenar</small><span class="mobile-filter-value"></span></span><i class="mobile-filter-arrow" aria-hidden="true"></i>';
sortPanel.id = 'mobile-sort-options';
sortPanel.className = 'mobile-sort-options';
mobileSort.append(sortButton, sortPanel);

function setSortOpen(open) {
  sortButton.setAttribute('aria-expanded', String(open));
  sortPanel.hidden = !open;
}

function updateMobileSort() {
  sortButton.querySelector('.mobile-filter-value').textContent = sortSelect.selectedOptions[0].textContent;
  sortPanel.replaceChildren(...Array.from(sortSelect.options).map((option, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option.textContent;
    button.setAttribute('aria-pressed', String(option.selected));
    button.addEventListener('click', () => {
      sortSelect.selectedIndex = index;
      sortSelect.dispatchEvent(new Event('change', { bubbles: true }));
      setSortOpen(false);
      sortButton.focus({ preventScroll: true });
    });
    return button;
  }));
}

sortButton.addEventListener('click', () => {
  const open = sortPanel.hidden;
  if (open && filterButton.getAttribute('aria-expanded') === 'true') filterButton.click();
  setSortOpen(open);
});
filterButton.addEventListener('click', () => setSortOpen(false));
filterContainer.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !sortPanel.hidden) {
    setSortOpen(false);
    sortButton.focus({ preventScroll: true });
  }
});
sortSelect.addEventListener('change', updateMobileSort);
setSortOpen(false);
updateMobileSort();
