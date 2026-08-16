import { useEffect, useState } from "react";
import { apiFetch } from "../lib/api";
import styles from "./ApiStatus.module.css";

type HealthResponse = {
  status: "ok" | "degraded";
  database: "connected" | "unreachable";
  error?: string;
};

export function ApiStatus() {
  const [state, setState] = useState<
    { loading: true } | { loading: false; data: HealthResponse } | { loading: false; error: string }
  >({ loading: true });

  useEffect(() => {
    let cancelled = false;

    apiFetch("/api/health")
      .then(async (res) => {
        const data = (await res.json()) as HealthResponse;
        if (!cancelled) setState({ loading: false, data });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: err instanceof Error ? err.message : "Failed to reach API",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (state.loading) {
    return <p className={styles.status}>Checking API connection…</p>;
  }

  if ("error" in state) {
    return (
      <p className={`${styles.status} ${styles.error}`}>
        Could not reach the API: {state.error}
      </p>
    );
  }

  const { data } = state;
  return (
    <p className={`${styles.status} ${data.status === "ok" ? styles.ok : styles.warn}`}>
      API: {data.status} · database: {data.database}
    </p>
  );
}
