export default function StatusBadge({ status }) {
  const isDelivered = status === "Delivered";
  const isPending = status === "Pending";

  const styleClass = isDelivered
    ? "border-success text-success bg-surface"
    : isPending
    ? "border-border text-muted bg-surface"
    : "border-accent text-text bg-surface";

  return (
    <span
      className={`inline-block rounded-[2px] border px-2 py-0.5 font-mono text-[12px] font-medium uppercase tracking-[0.06em] ${styleClass}`}
    >
      {status}
    </span>
  );
}
