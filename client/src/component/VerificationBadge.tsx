import type { Company } from "../lib/types";

export function VerificationBadge({ status }: { status: Company["verificationStatus"] }) {
  const map = {
    VERIFIED: { cls: "badge-success", label: "Verified" },
    PENDING: { cls: "badge-warning", label: "Verification pending" },
    REJECTED: { cls: "badge-danger", label: "Verification rejected" },
  } as const;
  const info = map[status];
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}
