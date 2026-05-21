export const fmt = (amount) => {
  if (!amount || amount === 0) return '0만원';
  return `${Number(amount).toLocaleString()}만원`;
};

export const analyzeRisks = ({ cancer, brain, heart }) => {
  const risks = [];

  // 보장 없음 위험
  const noItems = [];
  if (!cancer.amount) noItems.push('암 진단비');
  if (!brain.amount) noItems.push('뇌 진단비');
  if (!heart.amount) noItems.push('심장 진단비');

  if (noItems.length > 0) {
    risks.push({
      type: 'nocoverage',
      severity: 'high',
      title: '보장 없음',
      description: `${noItems.join(', ')}에 대한 보장이 전혀 없습니다. 진단 시 치료비 전액이 본인 부담이 됩니다.`,
      items: noItems,
      suggestion: '3대 질환(암·뇌·심장)은 발병 시 고액의 치료비가 발생합니다. 보장이 없는 항목은 즉시 가입을 검토하세요.',
    });
  }

  // 갱신형 위험
  const renewalItems = [];
  if (cancer.amount > 0 && cancer.isRenewal) renewalItems.push('암 진단비');
  if (brain.amount > 0 && brain.isRenewal) renewalItems.push('뇌 진단비');
  if (heart.amount > 0 && heart.isRenewal) renewalItems.push('심장 진단비');

  if (renewalItems.length > 0) {
    risks.push({
      type: 'renewal',
      severity: 'high',
      title: '갱신형 보험료 급등 위험',
      description: `${renewalItems.join(', ')}이(가) 갱신형으로 설정되어 있습니다. 갱신 시점마다 나이에 따라 보험료가 크게 오를 수 있으며, 고령에는 납부가 어려워질 수 있습니다.`,
      items: renewalItems,
      suggestion: '갱신형 보험은 단기 보험료가 낮지만 장기적으로 총 납부액이 크게 증가합니다. 비갱신형 상품으로 전환하거나, 갱신 후 보험료 부담을 대비한 자산을 별도로 준비하는 것이 좋습니다.',
    });
  }

  // 만기 소멸 위험
  const expiryItems = [];
  if (cancer.amount > 0 && cancer.expiryAge < 100)
    expiryItems.push({ name: '암 진단비', age: cancer.expiryAge, amount: cancer.amount });
  if (brain.amount > 0 && brain.expiryAge < 100)
    expiryItems.push({ name: '뇌 진단비', age: brain.expiryAge, amount: brain.amount });
  if (heart.amount > 0 && heart.expiryAge < 100)
    expiryItems.push({ name: '심장 진단비', age: heart.expiryAge, amount: heart.amount });

  if (expiryItems.length > 0) {
    const desc = expiryItems
      .map((i) => `${i.name}(${i.age}세 만기)`)
      .join(', ');
    risks.push({
      type: 'expiry',
      severity: 'high',
      title: '만기 소멸 위험',
      description: `${desc}의 보장이 만기 전에 소멸됩니다. 암·뇌·심장 질환의 발병률은 고령일수록 급증하므로 보장 공백이 발생할 수 있습니다.`,
      items: expiryItems,
      suggestion: '발병 위험이 높은 고령 구간(80세 이후)까지 보장이 이어지도록 100세 만기 또는 종신 보장 상품으로 보완을 검토하세요.',
    });
  }

  // CI 포함 위험
  const ciItems = [];
  if (cancer.amount > 0 && cancer.hasCi) ciItems.push('암 진단비');
  if (brain.amount > 0 && brain.hasCi) ciItems.push('뇌 진단비');
  if (heart.amount > 0 && heart.hasCi) ciItems.push('심장 진단비');

  if (ciItems.length > 0) {
    risks.push({
      type: 'ci',
      severity: 'medium',
      title: 'CI 특약 포함 — 지급 요건 주의',
      description: `${ciItems.join(', ')}에 CI(치명적 질병) 특약이 포함되어 있습니다. CI는 일반 진단비보다 지급 요건이 훨씬 까다로워, 같은 질병이라도 CI 기준을 충족하지 못하면 보험금이 지급되지 않아 보장 공백이 생길 수 있습니다.`,
      items: ciItems,
      suggestion: 'CI 특약은 지급 기준이 일반 진단비보다 엄격합니다. CI 의존도가 높다면 일반 진단비 위주로 재설계하거나, CI 지급 기준을 계약서에서 반드시 확인하세요.',
    });
  }

  // 권장 금액 미달 위험
  const RECOMMENDED = { cancer: 5000, brain: 3000, heart: 3000 };
  const shortItems = [];
  if (cancer.amount > 0 && cancer.amount < RECOMMENDED.cancer)
    shortItems.push({ name: '암 진단비', current: cancer.amount, recommended: RECOMMENDED.cancer });
  if (brain.amount > 0 && brain.amount < RECOMMENDED.brain)
    shortItems.push({ name: '뇌 진단비', current: brain.amount, recommended: RECOMMENDED.brain });
  if (heart.amount > 0 && heart.amount < RECOMMENDED.heart)
    shortItems.push({ name: '심장 진단비', current: heart.amount, recommended: RECOMMENDED.heart });

  if (shortItems.length > 0) {
    const desc = shortItems
      .map((i) => `${i.name}(현재 ${fmt(i.current)} / 권장 ${fmt(i.recommended)})`)
      .join(', ');
    risks.push({
      type: 'insufficient',
      severity: 'medium',
      title: '권장 보장 금액 미달',
      description: `${desc}이(가) 권장 금액에 미치지 못합니다. 실제 치료비 부담을 고려할 때 보장이 부족할 수 있습니다.`,
      items: shortItems,
      suggestion: '3대 진단비의 권장 수준은 암 5,000만원, 뇌·심장 각 3,000만원입니다. 현재 보장 금액이 부족하다면 추가 가입이나 증액을 검토하세요.',
    });
  }

  return risks;
};

export const calcEffective = ({ cancer, brain, heart }) => {
  const isZero = (d) => d.isRenewal || (d.expiryAge || 100) <= 90 || d.hasCi;
  const reasons = (d) => {
    const r = [];
    if (d.isRenewal) r.push('갱신형');
    if ((d.expiryAge || 100) <= 90) r.push(`${d.expiryAge}세 만기`);
    if (d.hasCi) r.push('CI 포함');
    return r;
  };

  const cN = cancer.amount || 0;
  const bN = brain.amount || 0;
  const hN = heart.amount || 0;

  const cE = cN > 0 && isZero(cancer) ? 0 : cN;
  const bE = bN > 0 && isZero(brain) ? 0 : bN;
  const hE = hN > 0 && isZero(heart) ? 0 : hN;

  return {
    cancer:  { nominal: cN, effective: cE, isZero: cN > 0 && isZero(cancer), reasons: reasons(cancer) },
    brain:   { nominal: bN, effective: bE, isZero: bN > 0 && isZero(brain),  reasons: reasons(brain)  },
    heart:   { nominal: hN, effective: hE, isZero: hN > 0 && isZero(heart),  reasons: reasons(heart)  },
    totalNominal:   cN + bN + hN,
    totalEffective: cE + bE + hE,
  };
};

export const calcCoverage = ({ cancer, brain, heart }) => {
  const nominal = (cancer.amount || 0) + (brain.amount || 0) + (heart.amount || 0);

  // 갱신형: 보험료 부담 위험 반영 (20% 실질 가치 할인 — 표시용)
  let renewalLoss = 0;
  if (cancer.isRenewal) renewalLoss += (cancer.amount || 0) * 0.2;
  if (brain.isRenewal) renewalLoss += (brain.amount || 0) * 0.2;
  if (heart.isRenewal) renewalLoss += (heart.amount || 0) * 0.2;
  const afterRenewal = nominal - renewalLoss;

  // 만기 소멸: 만기 나이가 낮을수록 고령 위험 구간 미보장 (비율 반영)
  let expiryLoss = 0;
  const expiryCalc = (amount, age) => amount * Math.max(0, (100 - age) / 60);
  if (cancer.expiryAge < 100) expiryLoss += expiryCalc(cancer.amount || 0, cancer.expiryAge);
  if (brain.expiryAge < 100) expiryLoss += expiryCalc(brain.amount || 0, brain.expiryAge);
  if (heart.expiryAge < 100) expiryLoss += expiryCalc(heart.amount || 0, heart.expiryAge);
  const afterExpiry = afterRenewal - expiryLoss;

  return {
    nominal,
    renewalLoss: Math.round(renewalLoss),
    afterRenewal: Math.round(Math.max(0, afterRenewal)),
    expiryLoss: Math.round(expiryLoss),
    afterExpiry: Math.round(Math.max(0, afterExpiry)),
    effective: Math.round(Math.max(0, afterExpiry)),
  };
};
