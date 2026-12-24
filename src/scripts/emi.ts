import { formatNumber, formatRupees, parseNumber, readForm, type Field, type Unit } from '../lib/emi';

const form = document.querySelector<HTMLFormElement>('#emi');
if (form) {
  const fields: Field[] = ['amount', 'rate', 'period'];
  const input = (name: Field) => form.querySelector<HTMLInputElement>(`#emi-${name}`)!;
  const unit = () => form.querySelector<HTMLInputElement>('[name=unit]:checked')!.value as Unit;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  let timer: number | undefined;

  const update = () => {
    const out = readForm({ amount: input('amount').value, rate: input('rate').value, period: input('period').value }, unit());
    const errors = 'errors' in out ? out.errors : {};
    for (const name of fields) {
      input(name).setAttribute('aria-invalid', String(name in errors));
      form.querySelector(`#emi-${name}-error`)!.textContent = errors[name] ?? '';
    }
    for (const key of ['monthly', 'totalInterest', 'totalPayment'] as const) {
      form.querySelector(`[data-out=${key}]`)!.textContent = 'result' in out ? formatRupees(out.result[key]) : '–';
    }
    // Wait for a pause in typing before a screen reader announces the result.
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      status.textContent = 'result' in out ? `Estimated monthly EMI ${formatRupees(out.result.monthly)}` : Object.values(errors).join(' ');
    }, 800);
  };

  form.addEventListener('input', (event) => {
    const target = event.target as HTMLInputElement;
    if (target.name === 'unit') {
      // Keep the same loan period when the visitor switches between years and months.
      const period = parseNumber(input('period').value);
      if (period !== null) {
        const converted = target.value === 'years' ? Math.round((period / 12) * 100) / 100 : Math.round(period * 12);
        input('period').value = String(converted);
      }
    }
    update();
  });
  input('amount').addEventListener('blur', () => {
    const amount = parseNumber(input('amount').value);
    if (amount !== null) input('amount').value = formatNumber(amount);
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  update(); // The browser may have restored earlier values.
}
