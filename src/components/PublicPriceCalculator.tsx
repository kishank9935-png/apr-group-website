'use client';

import React, { useState } from 'react';
import { Calculator } from 'lucide-react';
import { formatINR } from '@/lib/constants';

export default function PublicPriceCalculator() {
  const [mode, setMode] = useState<'area_to_price' | 'budget_to_area'>('area_to_price');
  const [unit, setUnit] = useState<'Sq. Ft.' | 'Sq. Yard' | 'Sq. Meter'>('Sq. Ft.');
  const [area, setArea] = useState('1000');
  const [rate, setRate] = useState('1500');
  const [budget, setBudget] = useState('1500000');

  const areaNum = Math.max(0, Number(area) || 0);
  const rateNum = Math.max(0, Number(rate) || 0);
  const budgetNum = Math.max(0, Number(budget) || 0);

  const estimatedTotal = areaNum * rateNum;
  const estimatedArea = rateNum > 0 ? budgetNum / rateNum : 0;

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-200 max-w-4xl mx-auto" id="public-calculator">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-100">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-sky-50 text-[#2785A8] text-xs font-bold uppercase tracking-wider mb-2">
            Buyer Estimate Tool
          </span>
          <h3 className="text-2xl font-extrabold text-[#123B68]">Public Property Price Calculator</h3>
          <p className="text-xs text-slate-500 mt-1">
            Calculate an estimated property price from area & rate, or estimate land area within your budget.
          </p>
        </div>

        <div className="flex gap-2 bg-slate-100 p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setMode('area_to_price')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              mode === 'area_to_price' ? 'bg-[#123B68] text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            Area → Price
          </button>
          <button
            type="button"
            onClick={() => setMode('budget_to_area')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              mode === 'budget_to_area' ? 'bg-[#123B68] text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            Budget → Area
          </button>
        </div>
      </div>

      {mode === 'area_to_price' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-[#123B68] mb-1">Property Area</label>
            <input
              type="number"
              min="1"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#123B68] mb-1">Area Unit</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as typeof unit)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="Sq. Ft.">Sq. Ft.</option>
              <option value="Sq. Yard">Sq. Yard (Gaj)</option>
              <option value="Sq. Meter">Sq. Meter</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#123B68] mb-1">Rate Per {unit} (₹)</label>
            <input
              type="number"
              min="1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-[#123B68] mb-1">Total Budget (₹)</label>
            <input
              type="number"
              min="1000"
              step="10000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#123B68] mb-1">Preferred Unit</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as typeof unit)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="Sq. Ft.">Sq. Ft.</option>
              <option value="Sq. Yard">Sq. Yard (Gaj)</option>
              <option value="Sq. Meter">Sq. Meter</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#123B68] mb-1">Rate Per {unit} (₹)</label>
            <input
              type="number"
              min="1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
            />
          </div>
        </div>
      )}

      <div className="p-5 rounded-xl bg-gradient-to-r from-[#123B68] to-[#168C91] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
            <Calculator className="w-5 h-5 text-teal-200" />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-sky-200 font-semibold">
              {mode === 'area_to_price' ? 'Estimated Total Property Price' : `Estimated Land Area (${unit})`}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold">
              {mode === 'area_to_price'
                ? formatINR(estimatedTotal)
                : `${estimatedArea.toFixed(2)} ${unit}`}
            </div>
          </div>
        </div>
        <div className="text-xs text-slate-200 sm:text-right">
          {mode === 'area_to_price'
            ? `${areaNum.toLocaleString('en-IN')} ${unit} × ${formatINR(rateNum)}/${unit}`
            : `${formatINR(budgetNum)} ÷ ${formatINR(rateNum)}/${unit}`}
        </div>
      </div>
    </div>
  );
}
