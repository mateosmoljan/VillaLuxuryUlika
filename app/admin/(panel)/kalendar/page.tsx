import AdminCalendar from "@/components/admin/AdminCalendar";
import StayRules from "@/components/admin/StayRules";

export const dynamic = "force-dynamic";

export default function CalendarPage() {
  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Kalendar i cijene</h1>
        <p className="mt-1 text-sm text-stone-500">Odaberi dan ili povuci raspon. Zatvori termin, promijeni noćnu cijenu ili minimalni boravak.</p>
      </div>
      <StayRules />
      <div className="min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <AdminCalendar />
      </div>
    </div>
  );
}
