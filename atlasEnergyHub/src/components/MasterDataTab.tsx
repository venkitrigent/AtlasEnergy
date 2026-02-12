"use client";

import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import {
  createEmployee,
  createTruck,
  createRate,
  updateRate,
  formatActivityType,
  formatDuration,
  formatCurrency,
} from "@/lib/data";
import type { Employee, Truck, RateMaster } from "@/types/database";
import Modal from "./Modal";
import StatusBadge from "./StatusBadge";

interface Props {
  employees: Employee[];
  trucks: Truck[];
  rates: RateMaster[];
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

export default function MasterDataTab({ employees, trucks, rates, onRefresh }: Props) {
  const [saving, setSaving] = useState(false);

  const [showAddEmp, setShowAddEmp] = useState(false);
  const [empName, setEmpName] = useState("");
  const [empLicense, setEmpLicense] = useState("CDL-A");
  const [empRole, setEmpRole] = useState("driver");
  const [empPhone, setEmpPhone] = useState("");

  const [showAddTruck, setShowAddTruck] = useState(false);
  const [trkUnit, setTrkUnit] = useState("");
  const [trkType, setTrkType] = useState("Standard");
  const [trkPlate, setTrkPlate] = useState("");

  const [showRate, setShowRate] = useState(false);
  const [editRate, setEditRate] = useState<RateMaster | null>(null);
  const [rateActType, setRateActType] = useState("equipment_move");
  const [rateDurType, setRateDurType] = useState("hourly");
  const [rateRole, setRateRole] = useState("driver");
  const [rateAmount, setRateAmount] = useState("");
  const [rateDesc, setRateDesc] = useState("");

  async function handleAddEmp() {
    if (!empName.trim()) return;
    setSaving(true);
    try {
      await createEmployee({ name: empName.trim(), license_type: empLicense, role: empRole as Employee["role"], phone: empPhone, status: "available" });
      setShowAddEmp(false); setEmpName(""); setEmpPhone("");
      await onRefresh();
    } catch (err) { console.error(err); } finally { setSaving(false); }
  }

  async function handleAddTruck() {
    if (!trkUnit.trim()) return;
    setSaving(true);
    try {
      await createTruck({ unit_number: trkUnit.trim(), type: trkType, license_plate: trkPlate, status: "available" });
      setShowAddTruck(false); setTrkUnit(""); setTrkPlate("");
      await onRefresh();
    } catch (err) { console.error(err); } finally { setSaving(false); }
  }

  function openEditRate(r: RateMaster) {
    setEditRate(r); setRateActType(r.activity_type); setRateDurType(r.duration_type); setRateRole(r.role); setRateAmount(String(r.rate)); setRateDesc(r.description);
    setShowRate(true);
  }
  function openAddRate() {
    setEditRate(null); setRateActType("equipment_move"); setRateDurType("hourly"); setRateRole("driver"); setRateAmount(""); setRateDesc("");
    setShowRate(true);
  }

  async function handleSaveRate() {
    if (!rateAmount) return;
    setSaving(true);
    try {
      const payload = { activity_type: rateActType, duration_type: rateDurType as RateMaster["duration_type"], role: rateRole as RateMaster["role"], rate: Number(rateAmount), description: rateDesc };
      if (editRate) await updateRate(editRate.id, payload);
      else await createRate(payload);
      setShowRate(false);
      await onRefresh();
    } catch (err) { console.error(err); } finally { setSaving(false); }
  }

  return (
    <div className="space-y-8">

      {/* ── Employees ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Employees</h2>
          <button onClick={() => setShowAddEmp(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-navy-900 text-white rounded-lg hover:bg-navy-800 transition-colors">
            <Plus size={14} /> Add
          </button>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Name</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">License</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Role</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Phone</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-2.5 px-4 font-medium text-slate-900">{e.name}</td>
                  <td className="py-2.5 px-4 text-slate-600">{e.license_type}</td>
                  <td className="py-2.5 px-4 capitalize text-slate-600">{e.role}</td>
                  <td className="py-2.5 px-4 text-slate-500">{e.phone || "—"}</td>
                  <td className="py-2.5 px-4"><StatusBadge status={e.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {employees.length === 0 && <div className="py-10 text-center text-sm text-slate-400">No employees</div>}
        </div>
      </section>

      {/* ── Trucks ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Trucks</h2>
          <button onClick={() => setShowAddTruck(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-navy-900 text-white rounded-lg hover:bg-navy-800 transition-colors">
            <Plus size={14} /> Add
          </button>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Unit #</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Type</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">License Plate</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {trucks.map((t) => (
                <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-2.5 px-4 font-medium text-slate-900">{t.unit_number}</td>
                  <td className="py-2.5 px-4 text-slate-600">{t.type}</td>
                  <td className="py-2.5 px-4 text-slate-500">{t.license_plate || "—"}</td>
                  <td className="py-2.5 px-4"><StatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {trucks.length === 0 && <div className="py-10 text-center text-sm text-slate-400">No trucks</div>}
        </div>
      </section>

      {/* ── Rates ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Rates</h2>
          <button onClick={openAddRate} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-navy-900 text-white rounded-lg hover:bg-navy-800 transition-colors">
            <Plus size={14} /> Add
          </button>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Activity</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Duration</th>
                <th className="text-left py-2.5 px-4 text-xs font-medium text-slate-500">Role</th>
                <th className="text-right py-2.5 px-4 text-xs font-medium text-slate-500">Rate</th>
                <th className="text-right py-2.5 px-4 text-xs font-medium text-slate-500"></th>
              </tr>
            </thead>
            <tbody>
              {rates.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-2.5 px-4 text-slate-700">{formatActivityType(r.activity_type)}</td>
                  <td className="py-2.5 px-4 text-slate-600">{formatDuration(r.duration_type)}</td>
                  <td className="py-2.5 px-4 capitalize text-slate-600">{r.role}</td>
                  <td className="py-2.5 px-4 text-right font-semibold text-slate-900">{formatCurrency(r.rate)}</td>
                  <td className="py-2.5 px-4 text-right">
                    <button onClick={() => openEditRate(r)} className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"><Pencil size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rates.length === 0 && <div className="py-10 text-center text-sm text-slate-400">No rates</div>}
        </div>
      </section>

      {/* ── Modals ── */}
      <Modal open={showAddEmp} onClose={() => setShowAddEmp(false)} title="Add Employee">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
            <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Full name" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">License</label>
              <select value={empLicense} onChange={(e) => setEmpLicense(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
                <option>CDL-A</option><option>CDL-B</option><option>CDL-C</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
              <select value={empRole} onChange={(e) => setEmpRole(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
                <option value="driver">Driver</option><option value="trainer">Trainer</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input type="text" value={empPhone} onChange={(e) => setEmpPhone(e.target.value)} placeholder="(555) 000-0000" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowAddEmp(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
            <button onClick={handleAddEmp} disabled={!empName.trim() || saving} className="px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800 disabled:opacity-50">
              {saving ? "Adding..." : "Add"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={showAddTruck} onClose={() => setShowAddTruck(false)} title="Add Truck">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Unit #</label>
              <input type="text" value={trkUnit} onChange={(e) => setTrkUnit(e.target.value)} placeholder="TRK-006" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <input type="text" value={trkType} onChange={(e) => setTrkType(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Plate</label>
              <input type="text" value={trkPlate} onChange={(e) => setTrkPlate(e.target.value)} placeholder="TX-0000-AB" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowAddTruck(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
            <button onClick={handleAddTruck} disabled={!trkUnit.trim() || saving} className="px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800 disabled:opacity-50">
              {saving ? "Adding..." : "Add"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={showRate} onClose={() => setShowRate(false)} title={editRate ? "Edit Rate" : "Add Rate"}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Activity</label>
              <select value={rateActType} onChange={(e) => setRateActType(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
                {activityTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration</label>
              <select value={rateDurType} onChange={(e) => setRateDurType(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
                <option value="hourly">Hourly</option><option value="half_day">Half Day</option><option value="full_day">Full Day</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
              <select value={rateRole} onChange={(e) => setRateRole(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
                <option value="driver">Driver</option><option value="trainer">Trainer</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Rate ($)</label>
              <input type="number" step="0.01" value={rateAmount} onChange={(e) => setRateAmount(e.target.value)} placeholder="0.00" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <input type="text" value={rateDesc} onChange={(e) => setRateDesc(e.target.value)} placeholder="e.g. Equipment move - Hourly" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowRate(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
            <button onClick={handleSaveRate} disabled={!rateAmount || saving} className="px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800 disabled:opacity-50">
              {saving ? "Saving..." : editRate ? "Update" : "Add"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
