// Ненавязчивые подсказки проверки каракалпакского перевода (api/_lib/qqCheck.js).
export default function QqWarnings({ T, check }) {
  const fixes = check?.fixes || [];
  const warnings = check?.warnings || [];
  if (!fixes.length && !warnings.length) return null;

  const unknown = warnings.filter(w => w.type === 'unknown');
  const foreign = warnings.filter(w => w.type === 'foreign');
  const row = { fontSize: 11, lineHeight: 1.5, color: T.textMuted, fontFamily: 'Inter,sans-serif', whiteSpace: 'normal' };
  const word = { color: T.gold }; // goldDim в светлой теме слишком бледный на белом

  return (
    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 2 }}>
      {fixes.length > 0 && (
        <div style={row}>
          ✓ Исправлено:{' '}
          {fixes.map((f, i) => (
            <span key={i}>{i > 0 && ', '}<s style={{ opacity: 0.7 }}>{f.from}</s> → <span style={word}>{f.to}</span></span>
          ))}
        </div>
      )}
      {foreign.length > 0 && (
        <div style={row}>
          ⚠ Возможно, не каракалпакское:{' '}
          {foreign.map((w, i) => (
            <span key={i}>{i > 0 && ', '}<span style={word}>{w.word}</span>{w.right && ` → ${w.right}`}</span>
          ))}
        </div>
      )}
      {unknown.length > 0 && (
        <div style={row} title="Формы с окончаниями, имена и новые слова могут быть верными">
          ? Нет в словаре:{' '}
          {unknown.map((w, i) => (
            <span key={i}>{i > 0 && ', '}<span style={word}>{w.word}</span>{w.suggest?.length > 0 && ` (${w.suggest.join(', ')}?)`}</span>
          ))}
        </div>
      )}
    </div>
  );
}
