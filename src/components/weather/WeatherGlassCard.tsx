export function WeatherGlassCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`weather-glass ${className}`}>{children}</div>;
}
