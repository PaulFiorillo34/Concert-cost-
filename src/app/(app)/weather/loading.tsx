export default function WeatherLoading() {
  return (
    <div className="page-sections animate-pulse">
      <div className="h-10 w-64 rounded-lg bg-base-300" />
      <div className="h-8 w-48 rounded-lg bg-base-300" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-base-300" />
        ))}
      </div>
      <div className="h-48 rounded-2xl bg-base-300" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 rounded-2xl bg-base-300" />
        <div className="h-72 rounded-2xl bg-base-300" />
      </div>
    </div>
  );
}
