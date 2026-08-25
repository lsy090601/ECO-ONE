import '../../../styles/theme.css';

export default function ErrorBanner({ message }) {
  return (
    <div style={{
      background: 'rgba(220, 38, 38, 0.1)',
      border: '1px solid rgba(220, 38, 38, 0.3)',
      color: '#fca5a5',
      padding: 'var(--space-md)',
      borderRadius: 'var(--radius-md)',
      marginBottom: 'var(--space-md)',
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-md)',
    }}>
      <span style={{ fontSize: '20px' }}>⚠️</span>
      <div>
        <strong>Error:</strong> {message}
      </div>
    </div>
  );
}
