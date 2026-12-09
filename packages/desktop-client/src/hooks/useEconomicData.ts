import { useEffect, useState } from 'react';
import { useLocalStorage } from 'usehooks-ts';

const ECONOMIC_DATA_URL =
  'https://raw.githubusercontent.com/omermassa/sela/main/economic-data.json';

const REFRESH_INTERVAL = 3 * 60 * 60 * 1000;

export type EconomicData = {
  interest: {
    bankRate: number;
    primeRate: number;
    nextDecision: string;
    lastPublished: string;
  };
  dollar: {
    rate: number;
    change: number;
    lastUpdate: string;
  };
  cpi: {
    value: number;
    monthlyChange: number;
    yearlyChange: number;
    month: number;
    monthName: string;
    year: number;
  };
  updatedAt: string;
};

export function useEconomicData() {
  const [data, setData] = useLocalStorage<EconomicData | null>(
    'sela-economic-data',
    null,
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchEconomicData() {
      try {
        const response = await fetch(ECONOMIC_DATA_URL, {
          signal: controller.signal,
          cache: 'no-cache',
        });

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        const result: EconomicData = await response.json();

        if (!controller.signal.aborted) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : 'Unknown error',
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchEconomicData();

    const interval = setInterval(() => {
      void fetchEconomicData();
    }, REFRESH_INTERVAL);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [setData]);

  return { data, loading, error };
}
