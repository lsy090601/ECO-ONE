import { useState } from 'react';
import { api } from '../api/client';
import TermCard from '../components/TermCard';
import Loader from '../components/ui/Loader';
import ErrorBanner from '../components/ui/ErrorBanner';
import '../styles/theme.css';

export default function LearnPage() {
  const [term, setTerm] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | loading | error
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoadTerm = async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const data = await api.getRandomTerm();
      setTerm(data);
      setStatus('idle');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message);
    }
  };

  const handleCheckHealth = async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const data = await api.checkHealth();
      alert(`✓ Server healthy: ${data.status} at ${data.timestamp}`);
      setStatus('idle');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
        <h1 style={{ marginBottom: 'var(--space-md)' }}>ECO:ONE</h1>
        <p style={{ color: 'var(--text-secondary)' }}>경제 용어를 배워보세요</p>
      </div>

      {/* Error Banner */}
      {status === 'error' && <ErrorBanner message={errorMsg} />}

      {/* Loading State */}
      {status === 'loading' && <Loader />}

      {/* Main Content */}
      {status === 'idle' && (
        <div>
          {!term ? (
            <div style={{ textAlign: 'center' }}>
              <p style={{ marginBottom: 'var(--space-lg)', color: 'var(--text-secondary)' }}>
                새로운 용어를 배워보세요
              </p>
              <button className="btn-primary" onClick={handleLoadTerm} style={{ padding: '16px 32px' }}>
                새 용어 받기
              </button>
            </div>
          ) : (
            <div>
              <TermCard term={term} onNext={handleLoadTerm} />
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
                다음 단계: 설명 보기 및 평가 기능이 곧 추가됩니다
              </p>
            </div>
          )}

          {/* Debug Section */}
          <div style={{ marginTop: 'var(--space-xl)', paddingTop: 'var(--space-lg)', borderTop: '1px solid var(--border-color)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-md)' }}>
              개발 도구
            </p>
            <button className="btn-secondary" onClick={handleCheckHealth}>
              서버 상태 확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
