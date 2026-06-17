import { useTranslation } from "react-i18next";
import { STATUS_META, StatusKey } from "../../../shared/status";

export function StatusBadge({
  status,
  className = "",
}: {
  status: StatusKey;
  className?: string;
}) {
  const { t } = useTranslation();
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${meta.badge} ${className}`}
    >
      {t(meta.labelKey)}
    </span>
  );
}
