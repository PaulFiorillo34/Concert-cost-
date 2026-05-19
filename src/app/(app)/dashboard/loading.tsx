export default function DashboardLoading() {
  return (
    <div className="page-sections">
      <div className="space-y-2">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="app-card">
            <div className="card-body gap-3">
              <div className="skeleton h-8 w-8 rounded-lg" />
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-6 w-32" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="app-card">
            <div className="card-body">
              <div className="skeleton mb-4 h-5 w-40" />
              <div className="skeleton h-64 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
