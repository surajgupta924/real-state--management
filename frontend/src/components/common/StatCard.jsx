const StatCard = ({ title, value, icon: Icon, color = 'primary', subtitle }) => (
  <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`rounded-lg p-3 bg-${color}-50`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
      )}
    </div>
  </div>
);

export default StatCard;
