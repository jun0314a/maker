const STORAGE_KEY = 'insurance_analysis_history';

export const saveAnalysis = (data) => {
  const history = getHistory();
  const entry = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    ...data,
  };
  const updated = [entry, ...history].slice(0, 30);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return entry;
};

export const getHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

export const deleteAnalysis = (id) => {
  const updated = getHistory().filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};
