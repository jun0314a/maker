import { useState } from 'react';
import { fmt } from '../utils/analysis';

const EXPIRY_AGES = [60, 65, 70, 75, 80, 85, 90, 95, 100];

const DEFAULT_COVERAGE = { amount: '', isRenewal: false, expiryAge: 80, hasCi: false };

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        checked ? 'bg-blue-600' : 'bg-gray-200'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

function CoverageCard({ title, colorClass, borderClass, data, onChange, showCi }) {
  return (
    <div className={`bg-white rounded-xl border-l-4 ${borderClass} shadow-sm p-6`}>
      <h3 className={`font-semibold text-base mb-5 ${colorClass}`}>{title}</h3>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1.5">진단비 금액</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={data.amount}
              onChange={(e) => onChange({ ...data, amount: e.target.value })}
              placeholder="0"
              min="0"
              className="w-36 border border-gray-300 rounded-lg px-3 py-2 text-right text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <span className="text-gray-500 text-sm">만원</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-gray-700">갱신형</span>
            <p className="text-xs text-gray-400 mt-0.5">만기 후 보험료 재산정</p>
          </div>
          <Toggle checked={data.isRenewal} onChange={(v) => onChange({ ...data, isRenewal: v })} />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-gray-700">만기 나이</span>
            <p className="text-xs text-gray-400 mt-0.5">보장 종료 시점</p>
          </div>
          <select
            value={data.expiryAge}
            onChange={(e) => onChange({ ...data, expiryAge: parseInt(e.target.value) })}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {EXPIRY_AGES.map((age) => (
              <option key={age} value={age}>
                {age}세
              </option>
            ))}
          </select>
        </div>

        {showCi && (
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-gray-700">CI보험 포함</span>
              <p className="text-xs text-gray-400 mt-0.5">치명적 질병 선지급 특약</p>
            </div>
            <Toggle checked={data.hasCi} onChange={(v) => onChange({ ...data, hasCi: v })} />
          </div>
        )}
      </div>
    </div>
  );
}

function HistoryPanel({ customers, onLoad, onClose }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <h2 className="font-semibold text-gray-800 text-sm">최근 분석 고객</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">
          &times;
        </button>
      </div>
      <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
        {customers.slice(0, 15).map((c) => {
          const total = (c.cancer?.amount || 0) + (c.brain?.amount || 0) + (c.heart?.amount || 0);
          return (
            <button
              key={c.id}
              onClick={() => onLoad(c)}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-800 text-sm">{c.name}</span>
                <span className="text-xs text-gray-400">{c.age}세</span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-gray-500">합계 {fmt(total)}</span>
                <span className="text-xs text-gray-400">
                  {new Date(c.timestamp).toLocaleDateString('ko-KR')}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function InputForm({ onSubmit, recentCustomers, onLoadCustomer }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [cancer, setCancer] = useState({ ...DEFAULT_COVERAGE });
  const [brain, setBrain] = useState({ ...DEFAULT_COVERAGE });
  const [heart, setHeart] = useState({ ...DEFAULT_COVERAGE });
  const [showHistory, setShowHistory] = useState(false);

  const hasAnyAmount = cancer.amount !== '' || brain.amount !== '' || heart.amount !== '';
  const isValid = name.trim() && age && hasAnyAmount;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmit({
      name: name.trim(),
      age: parseInt(age),
      cancer: { ...cancer, amount: parseInt(cancer.amount) || 0 },
      brain: { ...brain, amount: parseInt(brain.amount) || 0 },
      heart: { ...heart, amount: parseInt(heart.amount) || 0 },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight">보험 보장 공백 분석기</h1>
            <p className="text-xs text-gray-500 mt-0.5">고객의 보험 보장 현황을 진단하고 공백을 분석합니다</p>
          </div>
          {recentCustomers.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-800 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              최근 고객 {recentCustomers.length}건
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* History Sidebar */}
          {showHistory && recentCustomers.length > 0 && (
            <div className="lg:col-span-1 order-2 lg:order-1">
              <HistoryPanel
                customers={recentCustomers}
                onLoad={(c) => { onLoadCustomer(c); setShowHistory(false); }}
                onClose={() => setShowHistory(false)}
              />
            </div>
          )}

          {/* Form */}
          <div className={showHistory && recentCustomers.length > 0 ? 'lg:col-span-2 order-1 lg:order-2' : 'lg:col-span-3'}>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* 기본 정보 */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="font-semibold text-gray-800 mb-5">고객 기본 정보</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">고객 이름</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="홍길동"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">현재 나이</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="45"
                        min="1"
                        max="99"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <span className="text-gray-500 text-sm whitespace-nowrap">세</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 보장 항목 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <CoverageCard
                  title="암 진단비"
                  colorClass="text-blue-700"
                  borderClass="border-blue-500"
                  data={cancer}
                  onChange={setCancer}
                  showCi={true}
                />
                <CoverageCard
                  title="뇌 진단비"
                  colorClass="text-violet-700"
                  borderClass="border-violet-500"
                  data={brain}
                  onChange={setBrain}
                  showCi={true}
                />
                <CoverageCard
                  title="심장 진단비"
                  colorClass="text-rose-700"
                  borderClass="border-rose-500"
                  data={heart}
                  onChange={setHeart}
                  showCi={true}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={!isValid}
                className="w-full bg-slate-800 hover:bg-slate-900 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-colors text-base shadow-sm"
              >
                보장 공백 분석하기
              </button>

              {!isValid && (
                <p className="text-center text-sm text-gray-400">
                  고객 이름, 나이, 그리고 최소 한 가지 진단비를 입력해 주세요.
                </p>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
