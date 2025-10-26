
interface TabData {
  url: string;
  title: string;
  domain: string;
  topics: string[];
  ts: number;
}

interface ContextMapProps {
  tabs: TabData[];
}

export default function ContextMap({ tabs }: ContextMapProps) {
  return (
    <div style={{ 
      maxHeight: '200px', 
      overflowY: 'auto', 
      border: '1px solid #ddd', 
      borderRadius: '4px',
      padding: '8px',
      backgroundColor: '#fff'
    }}>
      {tabs.length === 0 ? (
        <p style={{ margin: 0, color: '#666', fontSize: '12px' }}>No page analysis performed yet...</p>
      ) : (
        <ul style={{ margin: 0, paddingLeft: '16px' }}>
          {tabs.map(t => (
            <li key={t.url} style={{ marginBottom: '8px', fontSize: '12px' }}>
              <strong style={{ color: '#333' }}>{t.title}</strong><br/>
              <small style={{ color: '#666' }}>{t.domain}</small><br/>
              <small style={{ color: '#888' }}>{t.topics?.join(", ")}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
