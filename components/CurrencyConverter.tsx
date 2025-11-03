import React, { useState, useEffect, useCallback } from 'react';
import { getExchangeRate } from '../services/geminiService';

const commonCurrencies = [
  "USD", "EUR", "JPY", "GBP", "AUD", "CAD", "CHF", "CNY", "SEK", "NZD", "MXN", "SGD", "HKD", "NOK", "KRW", "TRY", "INR", "RUB", "BRL", "ZAR"
];

const CurrencyConverter: React.FC = () => {
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState('1');
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rate, setRate] = useState<number | null>(null);

  const fetchRate = useCallback(async () => {
    if (!fromCurrency || !toCurrency || fromCurrency === toCurrency) return;
    setIsLoading(true);
    setError(null);
    setResult(null);
    setRate(null);

    const fetchedRate = await getExchangeRate(fromCurrency, toCurrency);
    setIsLoading(false);
    if (fetchedRate !== null) {
      setRate(fetchedRate);
    } else {
      setError('Could not fetch exchange rate. Please try again.');
    }
  }, [fromCurrency, toCurrency]);
  
  useEffect(() => {
    fetchRate();
  }, [fetchRate]);
  
  useEffect(() => {
    if (rate !== null) {
      const numericAmount = parseFloat(amount);
      if (!isNaN(numericAmount)) {
        setResult((numericAmount * rate).toFixed(4));
      } else {
        setResult(null);
      }
    }
  }, [amount, rate]);

  const handleSwapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*\.?\d*$/.test(value)) {
      setAmount(value);
    }
  }

  const CurrencySelector: React.FC<{ value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void }> = ({ value, onChange }) => (
    <select
      value={value}
      onChange={onChange}
      className="w-full bg-secondary border border-gray-600 rounded-lg p-3 appearance-none focus:outline-none focus:ring-2 focus:ring-accent"
    >
      {commonCurrencies.map(currency => (
        <option key={currency} value={currency}>{currency}</option>
      ))}
    </select>
  );

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-md mx-auto">
      <div className="w-full p-6 bg-secondary rounded-xl shadow-lg space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-text-secondary">Amount</label>
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={handleAmountChange}
            className="w-full text-3xl font-bold bg-transparent border-b-2 border-gray-600 focus:border-accent p-2 focus:outline-none"
          />
        </div>

        <div className="flex items-center space-x-4">
          <div className="w-full space-y-2">
            <label className="text-sm font-medium text-text-secondary">From</label>
            <CurrencySelector value={fromCurrency} onChange={(e) => setFromCurrency(e.target.value)} />
          </div>

          <button onClick={handleSwapCurrencies} className="mt-8 p-2 rounded-full bg-primary hover:bg-gray-700 transition-colors">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </button>

          <div className="w-full space-y-2">
            <label className="text-sm font-medium text-text-secondary">To</label>
            <CurrencySelector value={toCurrency} onChange={(e) => setToCurrency(e.target.value)} />
          </div>
        </div>

        <div className="text-center pt-4">
          {isLoading ? (
            <div className="animate-pulse text-text-secondary">Fetching rate...</div>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : result !== null ? (
            <div>
              <p className="text-4xl font-bold text-accent">{result}</p>
              <p className="text-sm text-text-secondary mt-1">1 {fromCurrency} = {rate?.toFixed(6)} {toCurrency}</p>
            </div>
          ) : null}
        </div>
      </div>
      <p className="text-xs text-text-secondary mt-4 text-center">Exchange rates are provided by Gemini and are for informational purposes only.</p>
    </div>
  );
};

export default CurrencyConverter;
