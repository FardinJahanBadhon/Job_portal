import styles from "./profile.module.css";

export function CompletenessMeter({
  percentage,
  missingSections,
}: {
  percentage: number;
  missingSections: string[];
}) {
  return (
    <div className={`card ${styles.section}`}>
      <div className={styles.completenessWrap}>
        <span className={styles.completenessLabel}>{percentage}% complete</span>
        <div className={styles.completenessTrack}>
          <div className={styles.completenessFill} style={{ width: `${percentage}%` }} />
        </div>
      </div>
      {missingSections.length > 0 && (
        <ul className={styles.missingList}>
          {missingSections.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
