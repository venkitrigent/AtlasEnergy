"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { fetchAssignmentsByDate, formatActivityType, formatDuration, formatCurrency } from "@/lib/data";
import type { Assignment } from "@/types/database";
import StatusBadge from "./StatusBadge";

interface Props {
  assignments: Assignment[];
  onRefresh: () => Promise<void>;
}

export default function PaymentsTab({}: Props) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [data, setData] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (d: string) => {
    setLoading(true);
    try { setData(await fetchAssignmentsByDate(d)); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(date); }, [date, load]);

  const shift = (dir: -1 | 1) => {
    const d = new Date(date);
    d.setDate(d.getDate() + dir);
    setDate(d.toISOString().split("T")[0]);
  };

  const fmtDate = (iso: string) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

  const total = data.reduce((s, a) => s + (a.total_pay || 0), 0);

  return (
    <div>
      {/* Date picker */}
      <div className="flex items-center gap-2 mb-5">
        <button onClick={() => shift(-1)} className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-700 hover:border-slate-300 transition-colors">
          <ChevronLeft size={16} />
        </button>
        <div className="flex items-center gap-3 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="text-slate-700 bg-transparent border-none focus:outline-none" />
          <span className="text-slate-500 hidden sm:block">{fmtDate(date)}</span>
        </div>
        <button onClick={() => shift(1)} className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-700 hover:border-slate-300 transition-colors">
          <ChevronRight size={16} />
        </button>
        {!loading && data.length > 0 && (
          <div className="ml-auto text-sm text-slate-600">
            <span className="font-bold text-slate-900">{formatCurrency(total)}</span> total for {data.length} assignment{data.length !== 1 ? "s" : ""}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin text-slate-400" size={20} />
            <span className="ml-2 text-sm text-slate-400">Loading...</span>
          </div>
        ) : data.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-sm">No assignments for {fmtDate(date)}</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Employee</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Activity</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Duration</th>
                <th className="text-right py-2.5 px-4 text-xs font-medium text-slate-500">Rate</th>
                <th className="text-right py-2.5 px-4 text-xs font-medium text-slate-500">Pay</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map((a) => (
                <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-slate-900">{a.employee?.name || "—"}</div>
                    <div className="text-xs text-slate-400 capitalize">{a.employee?.role}</div>
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {a.activity?.title || "—"}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">
                    {formatDuration(a.duration_type)}
                    {a.hours_worked ? ` (${a.hours_worked}h)` : ""}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600">
                    {a.rate_master ? formatCurrency(a.rate_master.rate) : "—"}
                  </td>
                  <td className="py-2.5 px-4 text-right font-semibold text-slate-900">
                    {formatCurrency(a.total_pay)}
                  </td>
                  <td className="py-2.5 px-4"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200">
                <td colSpan={4} className="py-3 px-4 text-sm font-semibold text-slate-700">Total</td>
                <td className="py-3 px-4 text-right text-base font-bold text-slate-900">{formatCurrency(total)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}
