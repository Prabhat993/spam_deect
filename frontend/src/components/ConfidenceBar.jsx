export default function ConfidenceBar({ confidence, isSpam }) {
  const pct = Math.round((confidence || 0) * 100);
  const type = isSpam ? 'spam' : 'ham';

  return (
    <div className="confidence-bar-container">
      <div className="confidence-bar-track">
        <div
          className={`confidence-bar-fill ${type}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="confidence-value">{pct}%</span>
    </div>
  );
}
