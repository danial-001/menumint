export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton mt-3 h-9 w-72" />
      <div className="skeleton mt-3 h-4 w-[28rem] max-w-full" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28" />)}</div>
      <div className="skeleton mt-6 h-72" />
    </div>
  );
}
