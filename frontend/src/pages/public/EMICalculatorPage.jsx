import { useState } from 'react';
import { Calculator } from 'lucide-react';

const EMICalculatorPage = () => {
  const [loan, setLoan] = useState({ amount: 5000000, rate: 8.5, tenure: 20 });
  const [result, setResult] = useState(null);

  const calculate = () => {
    const principal = Number(loan.amount);
    const monthlyRate = Number(loan.rate) / 12 / 100;
    const months = Number(loan.tenure) * 12;

    if (principal <= 0 || monthlyRate <= 0 || months <= 0) return;

    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalPayment = emi * months;
    const totalInterest = totalPayment - principal;

    setResult({
      emi: Math.round(emi),
      totalPayment: Math.round(totalPayment),
      totalInterest: Math.round(totalInterest),
      principal,
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <Calculator className="mx-auto h-12 w-12 text-primary-600" />
        <h1 className="mt-4 text-3xl font-bold text-slate-900">EMI Calculator</h1>
        <p className="mt-2 text-slate-500">Calculate your monthly home loan EMI instantly</p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Loan Amount (₹)</label>
            <input
              type="number"
              value={loan.amount}
              onChange={(e) => setLoan({ ...loan, amount: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-4 py-3"
            />
            <input type="range" min="100000" max="50000000" step="100000" value={loan.amount} onChange={(e) => setLoan({ ...loan, amount: e.target.value })} className="w-full mt-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Interest Rate (% per annum)</label>
            <input type="number" step="0.1" value={loan.rate} onChange={(e) => setLoan({ ...loan, rate: e.target.value })} className="w-full rounded-lg border border-slate-200 px-4 py-3" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tenure (Years)</label>
            <input type="number" value={loan.tenure} onChange={(e) => setLoan({ ...loan, tenure: e.target.value })} className="w-full rounded-lg border border-slate-200 px-4 py-3" />
          </div>
          <button onClick={calculate} className="w-full rounded-lg bg-primary-600 py-3 font-semibold text-white hover:bg-primary-700 transition">
            Calculate EMI
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          {result ? (
            <div className="space-y-6">
              <div className="text-center rounded-xl bg-primary-50 p-6">
                <p className="text-sm text-primary-600 font-medium">Monthly EMI</p>
                <p className="text-4xl font-bold text-primary-700 mt-1">₹{result.emi.toLocaleString('en-IN')}</p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Principal Amount</span>
                  <span className="font-medium">₹{result.principal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Total Interest</span>
                  <span className="font-medium">₹{result.totalInterest.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-slate-200 pt-3">
                  <span className="text-slate-500">Total Payment</span>
                  <span className="font-bold text-slate-900">₹{result.totalPayment.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="h-4 rounded-full overflow-hidden flex">
                <div className="bg-primary-600" style={{ width: `${(result.principal / result.totalPayment) * 100}%` }} />
                <div className="bg-primary-200" style={{ width: `${(result.totalInterest / result.totalPayment) * 100}%` }} />
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Principal</span>
                <span>Interest</span>
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">
              Enter loan details and click Calculate
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EMICalculatorPage;
