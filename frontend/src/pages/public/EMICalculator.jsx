import { useState, useEffect } from 'react';
import { Calculator } from 'lucide-react';

export default function EMICalculatorPage() {
  const [loanAmount, setLoanAmount] = useState(5000000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);
  const [emi, setEmi] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);

  useEffect(() => {
    const principal = loanAmount;
    const monthlyRate = interestRate / 12 / 100;
    const months = tenure * 12;

    if (monthlyRate === 0) {
      const monthlyEmi = principal / months;
      setEmi(monthlyEmi);
      setTotalPayment(principal);
      setTotalInterest(0);
    } else {
      const monthlyEmi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
      const total = monthlyEmi * months;
      setEmi(monthlyEmi);
      setTotalPayment(total);
      setTotalInterest(total - principal);
    }
  }, [loanAmount, interestRate, tenure]);

  const formatINR = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <Calculator className="w-12 h-12 text-primary-600 mx-auto mb-4" />
        <h1 className="section-title">EMI Calculator</h1>
        <p className="section-subtitle">Plan your home loan with our easy calculator</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Loan Amount: {formatINR(loanAmount)}</label>
            <input type="range" min={100000} max={50000000} step={100000} value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value))} className="w-full accent-primary-600" />
            <input type="number" value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value))} className="input-field mt-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Interest Rate: {interestRate}% p.a.</label>
            <input type="range" min={1} max={20} step={0.1} value={interestRate} onChange={(e) => setInterestRate(Number(e.target.value))} className="w-full accent-primary-600" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Tenure: {tenure} years</label>
            <input type="range" min={1} max={30} step={1} value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="w-full accent-primary-600" />
          </div>
        </div>

        <div className="card p-6 bg-primary-50 border-primary-200">
          <h3 className="font-semibold text-lg mb-6">Loan Summary</h3>
          <div className="space-y-4">
            <div className="flex justify-between py-3 border-b">
              <span className="text-gray-600">Monthly EMI</span>
              <span className="font-bold text-2xl text-primary-700">{formatINR(emi)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Principal Amount</span>
              <span className="font-semibold">{formatINR(loanAmount)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Total Interest</span>
              <span className="font-semibold text-orange-600">{formatINR(totalInterest)}</span>
            </div>
            <div className="flex justify-between py-2 border-t pt-4">
              <span className="text-gray-600">Total Payment</span>
              <span className="font-bold text-lg">{formatINR(totalPayment)}</span>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex h-4 rounded-full overflow-hidden">
              <div className="bg-primary-600" style={{ width: `${(loanAmount / totalPayment) * 100}%` }} />
              <div className="bg-orange-400" style={{ width: `${(totalInterest / totalPayment) * 100}%` }} />
            </div>
            <div className="flex justify-between text-xs mt-2 text-gray-500">
              <span>Principal</span>
              <span>Interest</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
