
interface SuggestionCardProps {
  title: string;
  content: string;
  onCopy: () => void;
}

export default function SuggestionCard({ title, content, onCopy }: SuggestionCardProps) {
  return (
    <div style={{
      border: '1px solid #e9ecef',
      borderRadius: '4px',
      padding: '12px',
      marginBottom: '12px',
      backgroundColor: '#f8f9fa'
    }}>
      <h5 style={{ margin: '0 0 8px 0', color: '#555' }}>{title}</h5>
      <div style={{
        fontSize: '12px',
        whiteSpace: 'pre-wrap',
        maxHeight: '100px',
        overflowY: 'auto',
        marginBottom: '8px'
      }}>
        {content}
      </div>
      <button 
        onClick={onCopy}
        style={{
          padding: '4px 8px',
          backgroundColor: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '11px'
        }}
      >
        📋 Copy
      </button>
    </div>
  );
}
