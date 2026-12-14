const service = document.querySelector('#service');
const vehicle = document.querySelector('#class');
const result = document.querySelector('#result');
const prices = { polish: 12000, coat: 18000, clean: 9000 };
const rubles = new Intl.NumberFormat('ru-RU');
function updatePrice() {
  result.textContent = `от ${rubles.format(prices[service.value] * Number(vehicle.value))} ₽`;
}
for (const field of [service, vehicle]) {
  field.addEventListener('change', updatePrice);
}
for (const link of document.querySelectorAll('[data-service]')) {
  link.addEventListener('click', () => {
    service.value = link.dataset.service;
    updatePrice();
  });
}
updatePrice();
