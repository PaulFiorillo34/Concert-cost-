export default function JourneyLoading() {
  return (
    <div className="page-sections animate-pulse">
      <div className="h-10 w-72 rounded-lg bg-base-300" />
      <div className="h-10 w-full max-w-2xl rounded-lg bg-base-300" />
      <div className="h-[min(60vh,520px)] rounded-2xl bg-base-300" />
      <div className="grid gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-base-300" />
        ))}
      </div>
    </div>
  );
}
