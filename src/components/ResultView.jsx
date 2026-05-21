import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { analyzeRisks, calcEffective, fmt } from '../utils/analysis';

const SEVERITY_STYLES = {
  high: {
    border: 'border-slate-400',
    bg: 'bg-slate-50',
    badge: 'bg-slate-200 text-slate-600',
    icon: 'text-slate-400',
    label: '높은 위험',
  },
  medium: {
    border: 'border-slate-400',
    bg: 'bg-slate-50',
    badge: 'bg-slate-200 text-slate-600',
    icon: 'text-slate-400',
    label: '중간 위험',
  },
};

function WarningIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    </svg>
  );
}

const COVERAGE_META = [
  { key: 'cancer', label: '암 진단비',   dot: 'bg-blue-500',   bar: 'bg-blue-400',   barFull: 'bg-blue-500',   recommended: 5000 },
  { key: 'brain',  label: '뇌 진단비',   dot: 'bg-violet-500', bar: 'bg-violet-400', barFull: 'bg-violet-500', recommended: 3000 },
  { key: 'heart',  label: '심장 진단비',  dot: 'bg-rose-500',   bar: 'bg-rose-400',   barFull: 'bg-rose-500',   recommended: 3000 },
];

function CoverageComparison({ eff }) {
  const { totalNominal, totalEffective } = eff;
  const effectivePct = totalNominal > 0 ? Math.round((totalEffective / totalNominal) * 100) : 0;
  const rows = COVERAGE_META;

  return (
    <div>
      {/* 범례 헤더 */}
      <div className="flex items-center gap-4 mb-4 text-xs text-gray-400">
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-8 h-2.5 rounded-full bg-gray-300 opacity-60" />
          명목 보장
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-8 h-2.5 rounded-full bg-gray-500" />
          실질 보장
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-8 h-2.5 rounded-full bg-red-200" />
          보장 공백 (0원)
        </div>
      </div>

      <div className="space-y-5">
        {rows.map(({ key, label, dot, bar, barFull, recommended }) => {
          const { nominal, effective, isZero, reasons } = eff[key];
          const max = Math.max(nominal, recommended);
          const nomPct = Math.min(100, (nominal / max) * 100);
          const effPct = Math.min(100, (effective / max) * 100);
          const recPct = Math.min(100, (effective / recommended) * 100);
          const gap = recommended - effective;
          return (
            <div key={key} className="pb-4 border-b border-gray-100 last:border-0">
              {/* 카테고리 이름 + 공백 사유 태그 */}
              <div className="flex items-center gap-2 mb-2">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dot}`} />
                <span className="text-sm font-semibold text-gray-800">{label}</span>
                {isZero && reasons.map((r) => (
                  <span key={r} className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium">
                    {r}
                  </span>
                ))}
              </div>

              {/* 명목 바 */}
              <div className="grid grid-cols-[44px_1fr_80px] items-center gap-2 mb-1.5">
                <span className="text-xs text-gray-400 text-right">명목</span>
                <div className="h-5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${bar} opacity-60`} style={{ width: `${nomPct}%` }} />
                </div>
                <span className="text-xs text-gray-500 text-right font-medium">{fmt(nominal)}</span>
              </div>

              {/* 실질 바 */}
              <div className="grid grid-cols-[44px_1fr_80px] items-center gap-2 mb-2">
                <span className="text-xs text-gray-400 text-right">실질</span>
                <div className="h-5 bg-gray-100 rounded-full overflow-hidden">
                  {effective > 0 ? (
                    <div className={`h-full rounded-full ${barFull}`} style={{ width: `${effPct}%` }} />
                  ) : (
                    <div className="h-full w-full rounded-full bg-red-100 flex items-center justify-center">
                      <span className="text-xs text-red-400 font-medium">보장 공백</span>
                    </div>
                  )}
                </div>
                <span className={`text-xs text-right font-bold ${effective === 0 ? 'text-red-500' : 'text-gray-800'}`}>
                  {effective === 0 ? '0원' : fmt(effective)}
                </span>
              </div>

              {/* 권장 금액 비교 */}
              <div className="grid grid-cols-[44px_1fr_80px] items-center gap-2">
                <span className="text-xs text-amber-500 text-right font-medium">권장</span>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${gap > 0 ? 'bg-amber-300' : 'bg-emerald-400'}`}
                    style={{ width: `${recPct}%` }}
                  />
                </div>
                <span className={`text-xs text-right font-medium ${gap > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {gap > 0 ? `${fmt(gap)} 부족` : '충족'}
                </span>
              </div>
              <div className="mt-1 pl-[52px]">
                <span className="text-xs text-gray-400">권장 기준 {fmt(recommended)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 합계 */}
      <div className="mt-6 pt-5 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-500 w-16">명목 합계</span>
              <span className="font-semibold text-gray-800">{fmt(totalNominal)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-500 w-16">실질 합계</span>
              <span className={`font-bold text-lg ${totalEffective === 0 ? 'text-red-600' : 'text-gray-900'}`}>
                {totalEffective === 0 ? '0원' : fmt(totalEffective)}
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-bold ${effectivePct === 0 ? 'text-red-600' : effectivePct < 60 ? 'text-orange-500' : 'text-gray-800'}`}>
              {effectivePct}%
            </div>
            <div className="text-xs text-gray-400 mt-0.5">실질 보장률</div>
          </div>
        </div>
        <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${effectivePct === 0 ? 'bg-red-400' : effectivePct < 60 ? 'bg-orange-400' : 'bg-slate-600'}`}
            style={{ width: `${effectivePct}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          * 갱신형 · 90세 이하 만기 · CI 포함 항목은 실질 보장 0원으로 처리됩니다.
        </p>
      </div>
    </div>
  );
}

function RiskCard({ risk }) {
  const style = SEVERITY_STYLES[risk.severity] || SEVERITY_STYLES.medium;
  return (
    <div className={`border-l-4 ${style.border} ${style.bg} rounded-r-lg p-4`}>
      <div className="flex items-start gap-3">
        <WarningIcon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${style.icon}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-800 text-sm">{risk.title}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${style.badge}`}>
              {style.label}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-1 leading-relaxed">{risk.description}</p>
        </div>
      </div>
    </div>
  );
}

function ImprovementSection({ risks }) {
  if (risks.length === 0) return null;
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="font-semibold text-gray-800 mb-4">개선 방향 제안</h2>
      <div className="space-y-4">
        {risks.map((risk, i) => (
          <div key={risk.type} className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-slate-700 text-white rounded-full flex items-center justify-center text-xs font-bold">
              {i + 1}
            </span>
            <div>
              <p className="text-sm font-medium text-gray-700">{risk.title} 대응</p>
              <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{risk.suggestion}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 pt-4 border-t border-gray-100 bg-blue-50 -mx-6 -mb-6 px-6 pb-6 rounded-b-xl">
        <p className="text-xs text-blue-700">
          위 분석은 고객 제공 정보를 기반으로 한 참고용 진단이며, 실제 보험 상품 설계는 전문 설계사와 상담을 통해 결정하시기 바랍니다.
        </p>
      </div>
    </div>
  );
}

function CoverageScopeSection() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="font-semibold text-gray-800 mb-1">보장 범위 안내</h2>
      <p className="text-xs text-gray-400 mb-6">
        보험 상품에 따라 보장하는 질환 범위가 다릅니다. 원이 클수록 더 넓은 범위를 보장합니다.
      </p>
      <div className="space-y-6">
        <img
          src="/brain-scope.png"
          alt="뇌혈관질환 범위별 명칭"
          className="w-full rounded-lg object-contain"
        />
        <img
          src="/heart-scope.png"
          alt="허혈성심장질환 범위별 명칭"
          className="w-full rounded-lg object-contain"
        />
      </div>
    </div>
  );
}

async function captureAndDownload(el, filename) {
  const dataUrl = await toPng(el, {
    pixelRatio: 2,
    backgroundColor: '#f9fafb',
  });
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export default function ResultView({ data, onReset }) {
  const { name, age, cancer, brain, heart, timestamp } = data;
  const risks = analyzeRisks({ cancer, brain, heart });
  const eff = calcEffective({ cancer, brain, heart });
  const analysisDate = timestamp
    ? new Date(timestamp).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });

  const sec1Ref = useRef(null); // 고객 요약 + 보장 비교
  const sec2Ref = useRef(null); // 위험 항목 + 개선 방향
  const sec3Ref = useRef(null); // 보장 범위 안내

  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const safeName = name.replace(/\s+/g, '_');
      const sections = [
        { ref: sec1Ref, label: '1_보장현황' },
        { ref: sec2Ref, label: '2_위험항목' },
        { ref: sec3Ref, label: '3_보장범위' },
      ].filter(({ ref }) => ref.current);

      for (const { ref, label } of sections) {
        await captureAndDownload(ref.current, `${safeName}_${label}.png`);
        await new Promise((r) => setTimeout(r, 400));
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 no-print">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">보험 보장 공백 분석기</h1>
            <p className="text-xs text-gray-500 mt-0.5">분석 결과</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              {downloading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  저장 중...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  이미지 저장 (3장)
                </>
              )}
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              인쇄 / PDF
            </button>
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 text-sm bg-slate-800 text-white rounded-lg px-3 py-1.5 hover:bg-slate-900 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              새 고객 분석
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-5">

        {/* ── 이미지 1: 고객 요약 + 보장 비교 ── */}
        <div ref={sec1Ref} className="space-y-5 bg-gray-50 rounded-2xl p-1">
          {/* 고객 요약 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{name} 고객</h2>
                <p className="text-sm text-gray-500 mt-0.5">만 {age}세 · 분석일 {analysisDate}</p>
              </div>
              <div className="flex gap-3">
                {risks.length === 0 ? (
                  <span className="px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    위험 항목 없음
                  </span>
                ) : (
                  <>
                    {risks.filter((r) => r.severity === 'high').length > 0 && (
                      <span className="px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                        높은 위험 {risks.filter((r) => r.severity === 'high').length}건
                      </span>
                    )}
                    {risks.filter((r) => r.severity === 'medium').length > 0 && (
                      <span className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                        중간 위험 {risks.filter((r) => r.severity === 'medium').length}건
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 명목 / 실질 보장 비교 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-800 mb-1">명목 / 실질 보장 비교</h2>
            <p className="text-xs text-gray-400 mb-5">갱신형 · 90세 이하 만기 · CI 포함 시 해당 항목 실질 보장 0원</p>
            {eff.totalNominal > 0 ? (
              <CoverageComparison eff={eff} />
            ) : (
              <p className="text-gray-400 text-sm">입력된 보장 금액이 없습니다.</p>
            )}
          </div>
        </div>

        {/* ── 이미지 2: 위험 항목 + 개선 방향 ── */}
        <div ref={sec2Ref} className="space-y-5 bg-gray-50 rounded-2xl p-1">
          {risks.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="font-semibold text-gray-800 mb-4">
                발견된 위험 항목 <span className="text-red-500">({risks.length}건)</span>
              </h2>
              <div className="space-y-3">
                {risks.map((risk) => (
                  <RiskCard key={risk.type} risk={risk} />
                ))}
              </div>
            </div>
          )}

          {risks.length === 0 && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
              <svg className="w-10 h-10 text-green-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-green-700 font-semibold">특별한 보장 공백이 발견되지 않았습니다.</p>
              <p className="text-green-600 text-sm mt-1">갱신형 없음, 95세 이상 만기, CI 미포함 — 모든 조건 충족</p>
            </div>
          )}

          <ImprovementSection risks={risks} />
        </div>

        {/* ── 이미지 3: 보장 범위 안내 ── */}
        <div ref={sec3Ref} className="bg-gray-50 rounded-2xl p-1">
          <CoverageScopeSection />
        </div>

        {/* Print footer */}
        <div className="hidden print:block text-center text-xs text-gray-400 pt-4 border-t border-gray-200">
          본 분석 결과는 참고용이며 실제 보험 계약 내용과 다를 수 있습니다.
        </div>
      </main>
    </div>
  );
}
