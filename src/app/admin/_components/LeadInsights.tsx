// Enquiry figures on the dashboard. Server component: it reads with the signed-in
// admin's client, so row level security applies.
import type { requireAdmin } from "@/lib/admin/supabase";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/admin/fields";
import { panel } from "./ui-classes";

type Client = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

const DAY = 24 * 60 * 60 * 1000;
const IST_OFFSET = 5.5 * 60 * 60 * 1000;

/** Start times of today (India), the last 7 days and the last 30 days. */
function periods() {
  const now = Date.now();
  const today = Math.floor((now + IST_OFFSET) / DAY) * DAY - IST_OFFSET;
  return [today, now - 7 * DAY, now - 30 * DAY].map((time) => new Date(time).toISOString());
}

const statusStyle: Record<EnquiryStatus, { label: string; bar: string }> = {
  new: { label: "New", bar: "bg-rose-500" },
  contacted: { label: "Contacted", bar: "bg-amber-500" },
  closed: { label: "Closed", bar: "bg-emerald-500" },
};

function Bar({ label, value, of, color }: { label: string; value: number; of: number; color: string }) {
  return (
    <li>
      <span className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 truncate text-slate-700">{label}</span>
        <span className="font-bold text-[#0B1B2B]">{value}</span>
      </span>
      <span aria-hidden="true" className="mt-1 block h-2 overflow-hidden rounded-full bg-slate-100">
        <span className={`block h-full rounded-full ${color}`} style={{ width: `${of ? (value / of) * 100 : 0}%` }} />
      </span>
    </li>
  );
}

export default async function LeadInsights({ supabase }: { supabase: Client }) {
  const count = () => supabase.from("enquiries").select("*", { count: "exact", head: true });
  const [today, week, month] = periods();

  const [all, inDay, inWeek, inMonth, recent, ...byStatus] = await Promise.all([
    count(),
    count().gte("created_at", today),
    count().gte("created_at", week),
    count().gte("created_at", month),
    supabase.from("enquiries").select("service").gte("created_at", month).order("created_at", { ascending: false }).limit(1000),
    ...ENQUIRY_STATUSES.map((status) => count().eq("status", status)),
  ]);

  const total = all.count ?? 0;
  const totals = [
    ["Today", inDay.count],
    ["Last 7 days", inWeek.count],
    ["Last 30 days", inMonth.count],
    ["All time", all.count],
  ] as const;

  const wanted = new Map<string, number>();
  for (const { service } of (recent.data ?? []) as { service: string }[]) {
    if (service) wanted.set(service, (wanted.get(service) ?? 0) + 1);
  }
  const services = [...wanted].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const title = "mb-3 text-xs font-bold uppercase tracking-wider text-slate-500";

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
      <div className={`${panel} p-4`}>
        <h3 className={title}>Enquiries received</h3>
        <dl className="grid grid-cols-2 gap-3">
          {totals.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="text-2xl font-extrabold text-[#0B1B2B]">{value ?? "–"}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={`${panel} p-4`}>
        <h3 className={title}>Follow-up status</h3>
        <ul className="space-y-3">
          {ENQUIRY_STATUSES.map((status, i) => (
            <Bar key={status} label={statusStyle[status].label} value={byStatus[i].count ?? 0} of={total} color={statusStyle[status].bar} />
          ))}
        </ul>
      </div>

      <div className={`${panel} p-4`}>
        <h3 className={title}>Most asked (last 30 days)</h3>
        {services.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No enquiries yet.</p>
        ) : (
          <ul className="space-y-3">
            {services.map(([service, value]) => (
              <Bar key={service} label={service} value={value} of={services[0][1]} color="bg-[#D4AF37]" />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
