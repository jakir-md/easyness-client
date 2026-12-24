export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="h-16 w-72 animate-pulse rounded-2xl bg-secondary" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-secondary" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-2xl bg-secondary" />
    </div>
  );
}
