import { Card } from "@/components/ui/Primitives";

export default function MetricCard({ label, value, subtext, icon: Icon, accent = "brand" }) {
  const accents = {
    brand: "bg-brand-50 text-brand-700",
    amber: "bg-amber-50 text-amber-700",
    sky: "bg-sky-50 text-sky-700",
    violet: "bg-violet-50 text-violet-700",
    rose: "bg-rose-50 text-rose-700",
  };
  return (
    <Card className="flex items-start gap-4 p-5">
      {Icon && <span className={`rounded-xl p-3 ${accents[accent] || accents.brand}`}><Icon size={20} /></span>}
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</p>
        <p className="mt-1 text-2xl font-extrabold text-slate-900">{value}</p>
        {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
      </div>
    </Card>
  );
}
