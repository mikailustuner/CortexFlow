
interface ModesToggleProps {
  mode: string;
  onModeChange: (mode: string) => void;
}

export default function ModesToggle({ mode, onModeChange }: ModesToggleProps) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Learning Mode: </label>
      <select 
        value={mode} 
        onChange={e => onModeChange(e.target.value)}
        style={{ 
          width: '100%', 
          padding: '8px', 
          border: '1px solid #ddd', 
          borderRadius: '4px',
          fontSize: '14px'
        }}
      >
        <option value="plain">📄 Plain Text</option>
        <option value="bullets">📋 Bullet Points</option>
        <option value="examples">💡 With Examples</option>
      </select>
    </div>
  );
}
