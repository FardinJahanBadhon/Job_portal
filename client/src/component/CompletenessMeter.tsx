import "../style/component/CompletenessMeter.css";

export function CompletenessMeter({
  percentage,
  missingSections,
}: {
  percentage: number;
  missingSections: string[];
}) {
  return (
    <div className="card completeness-meter section">
      <div className="completeness-wrap">
        <span className="completeness-label">{percentage}% complete</span>
        <div className="completeness-track">
          <div className="completeness-fill" style={{ width: `${percentage}%` }} />
        </div>
      </div>
      {missingSections.length > 0 && (
        <ul className="missing-list">
          {missingSections.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
