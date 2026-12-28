import { Card } from "@/components/ui/Primitives";

export default function BarChart({ title, data = [], valueKey = "value", labelKey = "label", color = "bg-brand-600" }) {
  const max = Math.max(1, ...data.map((d) => Number(d[valueKey]) || 0));
  return (
    <Card className="p-5">
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      {data.length === 0 ? (
        <p className="mt-6 text-center text-xs text-slate-500">No data yet.</p>
      ) : (
        <div className="mt-5 flex h-44 items-end gap-2 overflow-x-auto pb-1">
          {data.map((item, i) => {
            const value = Number(item[valueKey]) || 0;
            const height = Math.max(4, Math.round((value / max) * 100));
            return (
              <div key={`${item[labelKey]}-${i}`} className="flex min-w-10 flex-1 flex-col items-center gap-1.5">
                <span className="text-[10px] font-semibold text-slate-600">{value.toLocaleString()}</span>
                <div className={`w-full max-w-10 rounded-t-lg ${color}`} style={{ height: `${height}%` }} />
                <span className="truncate text-[10px] text-slate-500">{item[labelKey]}</span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
