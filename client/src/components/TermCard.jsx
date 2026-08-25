import '../styles/theme.css';

export default function TermCard({ term, onNext }) {
  if (!term) return null;

  return (
    <div className="card" style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
      <h1 style={{
        fontSize: 'var(--font-size-3xl)',
        marginBottom: 'var(--space-md)',
        color: 'var(--text-primary)',
      }}>
        {term.term}
      </h1>
      <div style={{
        display: 'flex',
        gap: 'var(--space-md)',
        justifyContent: 'center',
        marginBottom: 'var(--space-lg)',
        color: 'var(--text-secondary)',
        fontSize: 'var(--font-size-sm)',
      }}>
        <span>📚 {term.category}</span>
        <span>•</span>
        <span>
          {term.difficulty === 'easy' && '⭐ 쉬움'}
          {term.difficulty === 'medium' && '⭐⭐ 중간'}
          {term.difficulty === 'hard' && '⭐⭐⭐ 어려움'}
        </span>
      </div>

      {onNext && (
        <button
          className="btn-primary"
          onClick={onNext}
          style={{ marginTop: 'var(--space-lg)' }}
        >
          다음 용어 →
        </button>
      )}
    </div>
  );
}
