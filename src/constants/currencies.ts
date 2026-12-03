export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export const currencies: Currency[] = [
  { code: 'USD', name: 'Dólar Americano', symbol: '$' },
  { code: 'BRL', name: 'Real Brasileiro', symbol: 'R$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'Libra Esterlina', symbol: '£' },
  { code: 'JPY', name: 'Iene Japonês', symbol: '¥' },
  { code: 'CAD', name: 'Dólar Canadense', symbol: 'C$' },
  { code: 'AUD', name: 'Dólar Australiano', symbol: 'A$' },
  { code: 'CHF', name: 'Franco Suíço', symbol: 'Fr' },
  { code: 'RUP', name: 'Rupia de Hyrule', symbol: 'RUP' },
];

export const RUP_PER_USD = 20.0;

export const FALLBACK_PER_USD: Record<string, number> = {
  USD: 1.0,
  BRL: 5.8,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 150.0,
  CAD: 1.4,
  AUD: 1.54,
  CHF: 0.88,
  RUP: RUP_PER_USD,
};

export function getCurrencyByCode(code: string): Currency {
  return currencies.find((c) => c.code === code) ?? currencies[0];
}

export interface RupeeDenomination {
  id: string;
  label: string;
  value: number;
  image: number;
}

export const RUPEE_DENOMINATIONS: RupeeDenomination[] = [
  { id: 'gold', label: 'Dourada', value: 200, image: require('../../assets/rupees/gold.png') },
  { id: 'silver', label: 'Prata', value: 100, image: require('../../assets/rupees/silver.png') },
  { id: 'purple', label: 'Roxa', value: 50, image: require('../../assets/rupees/purple.png') },
  { id: 'red', label: 'Vermelha', value: 20, image: require('../../assets/rupees/red.png') },
  { id: 'blue', label: 'Azul', value: 5, image: require('../../assets/rupees/blue.png') },
  { id: 'green', label: 'Verde', value: 1, image: require('../../assets/rupees/green.png') },
];

export function breakdownRupees(total: number): Array<RupeeDenomination & { count: number }> {
  let remaining = Math.max(0, Math.round(total));
  return RUPEE_DENOMINATIONS.map((rupee) => {
    const count = Math.floor(remaining / rupee.value);
    remaining -= count * rupee.value;
    return { ...rupee, count };
  });
}
