(function () {
  const formatPrice = (n) => '$' + n.toLocaleString('en-US');
  const formatMiles = (n) => n.toLocaleString('en-US') + ' mi';
  const initials = (make) => make.replace(/[^A-Z]/g, '').slice(0, 3) || make.slice(0, 2).toUpperCase();

  function renderCards(container, cars) {
    if (!cars.length) {
      container.innerHTML = '<div class="no-results">No cars match your filters. Try broadening your search.</div>';
      return;
    }
    container.innerHTML = cars.map(c => `
      <article class="car-card${c.premium ? ' premium' : ''}">
        <div class="car-image">${initials(c.make)}</div>
        <div class="car-info">
          <span class="car-make">${c.make}</span>
          <h3 class="car-model">${c.model}</h3>
          <div class="car-meta">
            <span>${c.year}</span>
            <span>${formatMiles(c.mileage)}</span>
            <span>${c.fuel}</span>
          </div>
          <div class="car-price">${formatPrice(c.price)}</div>
        </div>
      </article>
    `).join('');
  }

  function populateMakeSelect(select, includeAll) {
    if (!select) return;
    const opts = [];
    if (includeAll) opts.push('<option value="">All automakers</option>');
    else opts.push('<option value="">Select automaker</option>');
    AUTOMAKERS.forEach(m => opts.push(`<option value="${m}">${m}</option>`));
    select.innerHTML = opts.join('');
  }

  function inPriceRange(price, range) {
    if (!range) return true;
    const [min, max] = range.split('-');
    if (max === '+') return price >= Number(min);
    return price >= Number(min) && price <= Number(max);
  }

  function initHome() {
    const grid = document.getElementById('carGrid');
    const form = document.getElementById('searchForm');
    const queryInput = document.getElementById('queryInput');
    const makeSelect = document.getElementById('makeSelect');
    const priceSelect = document.getElementById('priceSelect');
    if (!grid || !form) return;

    populateMakeSelect(makeSelect, true);

    function applyFilters() {
      const q = queryInput.value.trim().toLowerCase();
      const make = makeSelect.value;
      const price = priceSelect.value;
      const filtered = CARS.filter(c => {
        if (make && c.make !== make) return false;
        if (!inPriceRange(c.price, price)) return false;
        if (q) {
          const text = (c.make + ' ' + c.model).toLowerCase();
          if (!text.includes(q)) return false;
        }
        return true;
      });
      renderCards(grid, filtered);
    }

    form.addEventListener('submit', (e) => { e.preventDefault(); applyFilters(); });
    queryInput.addEventListener('input', applyFilters);
    makeSelect.addEventListener('change', applyFilters);
    priceSelect.addEventListener('change', applyFilters);
    applyFilters();
  }

  function initPremium() {
    const grid = document.getElementById('premiumGrid');
    if (!grid) return;
    const premium = CARS.filter(c => c.premium).sort((a, b) => b.price - a.price);
    renderCards(grid, premium);
  }

  function initSell() {
    const form = document.getElementById('sellForm');
    const success = document.getElementById('formSuccess');
    const makeSelect = document.getElementById('sellMake');
    if (!form) return;

    populateMakeSelect(makeSelect, false);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const make = data.get('make');
      const model = data.get('model');
      success.textContent = `Thanks! Your ${make} ${model} listing has been submitted for review. We'll email you within 24 hours.`;
      success.style.display = 'block';
      form.reset();
      window.scrollTo({ top: success.offsetTop - 100, behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHome();
    initPremium();
    initSell();
  });
})();
