const bar = document.querySelector<HTMLElement>('.filters');
const message = document.querySelector<HTMLElement>('[data-filter-status]');
const cards = document.querySelectorAll<HTMLElement>('[data-filters]');

if (bar && message) {
  const apply = () => {
    const use = bar.querySelector<HTMLInputElement>('input:checked')?.value ?? '';
    let shown = 0;
    for (const card of cards) {
      const match = use === '' || card.dataset.filters!.split('|').includes(use);
      card.classList.toggle('hidden', !match);
      if (match) shown++;
    }
    message.textContent = `Showing ${shown} of ${cards.length} cards`;
  };
  bar.addEventListener('change', apply);
  bar.dataset.ready = '';
  apply();
}
export {};
