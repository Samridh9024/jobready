export default function WorkspaceLoading() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Loading workspace page"
    >
      <div className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
        <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
        <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
    </div>
  );
}
