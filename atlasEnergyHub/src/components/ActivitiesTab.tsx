"use client";

import { useState } from "react";
import { Plus, Play, Check, CheckCircle2, UserCheck } from "lucide-react";
import {
  createActivity,
  createAssignment,
  updateActivity,
  updateAssignment,
  updateEmployee,
  updateTruck,
  findRate,
  formatActivityType,
  formatDuration,
  formatCurrency,
} from "@/lib/data";
import type { Employee, Truck, Activity, RateMaster, Assignment } from "@/types/database";
import Modal from "./Modal";
import StatusBadge from "./StatusBadge";

interface Props {
  activities: Activity[];
  employees: Employee[];
  trucks: Truck[];
  rates: RateMaster[];
  assignments: Assignment[];
  onRefresh: () => Promise<void>;
}

const activityTypes = [
  { value: "equipment_move", label: "Equipment Move" },
  { value: "heavy_haul", label: "Heavy Haul" },
  { value: "training", label: "Training" },
  { value: "yard_work", label: "Yard Work" },
  { value: "silo_testing", label: "Silo Testing" },
  { value: "other", label: "Other" },
];

export default function ActivitiesTab({ activities, employees, trucks, rates, assignments, onRefresh }: Props) {
  const [saving, setSaving] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [selected, setSelected] = useState<Activity | null>(null);

  // Add form
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [type, setType] = useState("equipment_move");
  const [priority, setPriority] = useState("medium");

  // Assign form
  const [empId, setEmpId] = useState("");
  const [trkId, setTrkId] = useState("");
  const [durType, setDurType] = useState("full_day");
  const [hours, setHours] = useState(1);
  const [notes, setNotes] = useState("");

  const availableEmps = employees.filter((e) => e.status === "available");
  const availableTrks = trucks.filter((t) => t.status === "available");
  const selEmp = employees.find((e) => e.id === empId);
  const matchedRate = selected && selEmp ? findRate(rates, selected.activity_type, durType, selEmp.role) : undefined;
  const totalPay = matchedRate ? (durType === "hourly" ? matchedRate.rate * hours : matchedRate.rate) : 0;

  const getAsgn = (actId: string) => assignments.find((a) => a.activity_id === actId);

  async function handleAdd() {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await createActivity({ title: title.trim(), description: desc.trim(), activity_type: type as Activity["activity_type"], priority: priority as Activity["priority"], status: "pending" });
      setShowAdd(false);
      setTitle(""); setDesc(""); setType("equipment_move"); setPriority("medium");
      await onRefresh();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  }

  function openAssign(act: Activity) {
    setSelected(act);
    setEmpId(""); setTrkId(""); setDurType("full_day"); setHours(1); setNotes("");
    setShowAssign(true);
  }

  async function handleAssign() {
    if (!selected || !empId || !trkId || !matchedRate) return;
    setSaving(true);
    try {
      await createAssignment({ activity_id: selected.id, employee_id: empId, truck_id: trkId, rate_master_id: matchedRate.id, duration_type: durType, hours_worked: durType === "hourly" ? hours : null, total_pay: totalPay, assigned_date: new Date().toISOString().split("T")[0], status: "assigned", notes: notes || null });
      await updateActivity(selected.id, { status: "assigned" });
      await updateEmployee(empId, { status: "on_task" });
      await updateTruck(trkId, { status: "in_use" });
      setShowAssign(false);
      await onRefresh();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  }

  async function handleStart(act: Activity) {
    const asgn = getAsgn(act.id);
    if (!asgn) return;
    setSaving(true);
    try {
      await updateAssignment(asgn.id, { status: "in_progress" });
      await updateActivity(act.id, { status: "in_progress" });
      await onRefresh();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  }

  async function handleComplete(act: Activity) {
    const asgn = getAsgn(act.id);
    if (!asgn) return;
    setSaving(true);
    try {
      await updateAssignment(asgn.id, { status: "completed" });
      await updateActivity(act.id, { status: "completed" });
      await updateEmployee(asgn.employee_id, { status: "available" });
      await updateTruck(asgn.truck_id, { status: "available" });
      await onRefresh();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  }

  return (
    <div>
      {/* Add button */}
      <div className="flex justify-end mb-4">
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800 transition-colors">
          <Plus size={16} /> Add Activity
        </button>
      </div>

      {/* Activity list — simple cards */}
      {activities.length === 0 ? (
        <div className="text-center py-20 text-slate-400 text-sm">No activities yet. Click "Add Activity" to create one.</div>
      ) : (
        <div className="space-y-3">
          {activities.map((act) => {
            const asgn = getAsgn(act.id);
            return (
              <div key={act.id} className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-center justify-between shadow-sm">
                {/* Left: info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-slate-900 truncate">{act.title}</span>
                    <StatusBadge status={act.status} />
                    <StatusBadge status={act.priority} variant="priority" />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{formatActivityType(act.activity_type)}</span>
                    {asgn?.employee && (
                      <>
                        <span className="text-slate-300">|</span>
                        <span>{asgn.employee.name}</span>
                      </>
                    )}
                    {asgn?.truck && (
                      <>
                        <span className="text-slate-300">|</span>
                        <span>{asgn.truck.unit_number}</span>
                      </>
                    )}
                    {asgn && act.status === "completed" && (
                      <>
                        <span className="text-slate-300">|</span>
                        <span className="font-medium text-emerald-600">{formatCurrency(asgn.total_pay)}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right: action */}
                <div className="ml-4 shrink-0">
                  {act.status === "pending" && (
                    <button onClick={() => openAssign(act)} disabled={saving} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-navy-900 text-white rounded-lg hover:bg-navy-800 disabled:opacity-50 transition-colors">
                      <UserCheck size={14} /> Assign
                    </button>
                  )}
                  {act.status === "assigned" && (
                    <button onClick={() => handleStart(act)} disabled={saving} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
                      <Play size={14} /> Start
                    </button>
                  )}
                  {act.status === "in_progress" && (
                    <button onClick={() => handleComplete(act)} disabled={saving} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                      <Check size={14} /> Complete
                    </button>
                  )}
                  {act.status === "completed" && (
                    <CheckCircle2 size={20} className="text-emerald-500" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Activity Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="New Activity">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Move crane to Site B" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} placeholder="Optional details..." className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
                {activityTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
            <button onClick={handleAdd} disabled={!title.trim() || saving} className="px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800 disabled:opacity-50 transition-colors">
              {saving ? "Adding..." : "Add Activity"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Assign Modal */}
      <Modal open={showAssign} onClose={() => setShowAssign(false)} title={`Assign: ${selected?.title || ""}`}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Employee</label>
            <select value={empId} onChange={(e) => setEmpId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
              <option value="">Select employee...</option>
              {availableEmps.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.role})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Truck</label>
            <select value={trkId} onChange={(e) => setTrkId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
              <option value="">Select truck...</option>
              {availableTrks.map((t) => <option key={t.id} value={t.id}>{t.unit_number}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration</label>
              <select value={durType} onChange={(e) => setDurType(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
                <option value="hourly">Hourly</option>
                <option value="half_day">Half Day</option>
                <option value="full_day">Full Day</option>
              </select>
            </div>
            {durType === "hourly" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Hours</label>
                <input type="number" min={1} max={24} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
          </div>

          {/* Pay summary */}
          {empId && matchedRate && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center justify-between">
              <span className="text-sm text-slate-600">{formatDuration(durType)} — {selEmp?.role}</span>
              <span className="text-lg font-bold text-navy-900">{formatCurrency(totalPay)}</span>
            </div>
          )}
          {empId && !matchedRate && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-700">
              No rate found for this combination. Check Master Data.
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowAssign(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
            <button onClick={handleAssign} disabled={!empId || !trkId || !matchedRate || saving} className="px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800 disabled:opacity-50 transition-colors">
              {saving ? "Assigning..." : "Assign"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
