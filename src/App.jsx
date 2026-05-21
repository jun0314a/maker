import { useState, useEffect } from 'react';
import InputForm from './components/InputForm';
import ResultView from './components/ResultView';
import { saveAnalysis, getHistory } from './utils/storage';

export default function App() {
  const [view, setView] = useState('form');
  const [analysisData, setAnalysisData] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleAnalyze = (formData) => {
    const saved = saveAnalysis(formData);
    setAnalysisData({ ...formData, id: saved.id, timestamp: saved.timestamp });
    setHistory(getHistory());
    setView('result');
    window.scrollTo(0, 0);
  };

  const handleReset = () => {
    setAnalysisData(null);
    setView('form');
    window.scrollTo(0, 0);
  };

  const handleLoadCustomer = (customer) => {
    setAnalysisData(customer);
    setView('result');
    window.scrollTo(0, 0);
  };

  return (
    <div>
      {view === 'form' ? (
        <InputForm
          onSubmit={handleAnalyze}
          recentCustomers={history}
          onLoadCustomer={handleLoadCustomer}
        />
      ) : (
        <ResultView data={analysisData} onReset={handleReset} />
      )}
    </div>
  );
}
