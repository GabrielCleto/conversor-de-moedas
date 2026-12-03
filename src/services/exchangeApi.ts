import { currencies, FALLBACK_PER_USD, RUP_PER_USD } from '../constants/currencies';

export interface RatesResponse {
  rates: Record<string, number>;
  isLive: boolean;
  updatedAt: string;
}

function buildFallbackRates(baseCode: string): Record<string, number> {
  const basePerUsd = FALLBACK_PER_USD[baseCode] ?? 1;
  const rates: Record<string, number> = {};
  for (const currency of currencies) {
    const targetPerUsd = FALLBACK_PER_USD[currency.code] ?? 1;
    rates[currency.code] = targetPerUsd / basePerUsd;
  }
  return rates;
}

export async function fetchExchangeRates(baseCode: string): Promise<RatesResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  const apiBase = baseCode === 'RUP' ? 'USD' : baseCode;

  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${apiBase}`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      result?: string;
      rates?: Record<string, number>;
    };

    if (data.result !== 'success' || !data.rates) {
      throw new Error('Invalid API payload');
    }

    const rates: Record<string, number> = { ...data.rates };

    if (baseCode === 'RUP') {
      for (const code of Object.keys(rates)) {
        rates[code] = rates[code] / RUP_PER_USD;
      }
      rates.RUP = 1;
    } else {
      const usdRate = baseCode === 'USD' ? 1 : (rates.USD ?? 1);
      rates.RUP = usdRate * RUP_PER_USD;
    }

    return {
      rates,
      isLive: true,
      updatedAt: new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  } catch {
    return {
      rates: buildFallbackRates(baseCode),
      isLive: false,
      updatedAt: 'Offline',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
