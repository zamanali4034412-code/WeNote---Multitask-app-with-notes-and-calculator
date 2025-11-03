import React, { useState } from 'react';

const Calculator: React.FC = () => {
  const [displayValue, setDisplayValue] = useState('0');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false);

  const inputDigit = (digit: string) => {
    if (waitingForSecondOperand) {
      setDisplayValue(digit);
      setWaitingForSecondOperand(false);
    } else {
      setDisplayValue(displayValue === '0' ? digit : displayValue + digit);
    }
  };

  const inputDecimal = () => {
    if (!displayValue.includes('.')) {
      setDisplayValue(displayValue + '.');
    }
  };

  const clearInput = () => {
    setDisplayValue('0');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecondOperand(false);
  };

  const performOperation = (nextOperator: string) => {
    const inputValue = parseFloat(displayValue);

    if (firstOperand === null) {
      setFirstOperand(inputValue);
    } else if (operator) {
      const result = calculate(firstOperand, inputValue, operator);
      setDisplayValue(String(result));
      setFirstOperand(result);
    }

    setWaitingForSecondOperand(true);
    setOperator(nextOperator);
  };
  
  const calculate = (first: number, second: number, op: string): number => {
    if (op === '+') return first + second;
    if (op === '-') return first - second;
    if (op === '*') return first * second;
    if (op === '/') return first / second;
    return second;
  };
  
  const handleEquals = () => {
    const inputValue = parseFloat(displayValue);
    if (operator && firstOperand !== null) {
      const result = calculate(firstOperand, inputValue, operator);
      setDisplayValue(String(result));
      setFirstOperand(null);
      setOperator(null);
      setWaitingForSecondOperand(false);
    }
  }

  const buttons = [
    'AC', '±', '%', '/',
    '7', '8', '9', '*',
    '4', '5', '6', '-',
    '1', '2', '3', '+',
    '0', '.', '='
  ];

  const getButtonClass = (btn: string) => {
    if (['/', '*', '-', '+', '='].includes(btn)) return 'bg-accent hover:bg-indigo-500';
    if (['AC', '±', '%'].includes(btn)) return 'bg-gray-500 hover:bg-gray-600';
    return 'bg-secondary hover:bg-gray-700';
  };
  
  const handleButtonClick = (btn: string) => {
    switch(btn) {
      case 'AC': clearInput(); break;
      case '.': inputDecimal(); break;
      case '+':
      case '-':
      case '*':
      case '/':
        performOperation(btn);
        break;
      case '=': handleEquals(); break;
      case '±': setDisplayValue(String(parseFloat(displayValue) * -1)); break;
      case '%': setDisplayValue(String(parseFloat(displayValue) / 100)); break;
      default:
        if (!isNaN(Number(btn))) {
          inputDigit(btn);
        }
    }
  }

  return (
    <div className="flex justify-center items-center h-full">
      <div className="w-full max-w-xs mx-auto bg-primary rounded-xl shadow-lg p-4">
        <div className="bg-secondary text-right p-4 rounded-lg mb-4">
          <p className="text-4xl text-text-primary break-all">{displayValue}</p>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {buttons.map((btn, i) => (
            <button
              key={i}
              onClick={() => handleButtonClick(btn)}
              className={`text-2xl font-semibold text-white rounded-lg h-16 transition-colors ${getButtonClass(btn)} ${btn === '0' ? 'col-span-2' : ''}`}
            >
              {btn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Calculator;
