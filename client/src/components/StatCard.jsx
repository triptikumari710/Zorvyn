const StatCard = ({ label, value, color = 'text-gray-900', sub }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-1">
    <span className="text-xs text-gray-500 uppercase tracking-wide">{label}</span>
    <span className={`text-2xl font-bold ${color}`}>{value}</span>
    {sub && <span className="text-xs text-gray-400">{sub}</span>}
  </div>
);

export default StatCard;
