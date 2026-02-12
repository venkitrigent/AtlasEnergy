"use client";

import { useState, useEffect, useCallback } from "react";
import { ClipboardList, Database, DollarSign, Loader2 } from "lucide-react";
import {
  fetchActivities,
  fetchEmployees,
  fetchTrucks,
  fetchRates,
  fetchAssignments,
} from "@/lib/data";
import type { Employee, Truck, Activity, RateMaster, Assignment } from "@/types/database";
import ActivitiesTab from "@/components/ActivitiesTab";
import MasterDataTab from "@/components/MasterDataTab";
import PaymentsTab from "@/components/PaymentsTab";

const tabs = [
  { id: "activities", label: "Activities", icon: ClipboardList },
  { id: "master", label: "Master Data", icon: Database },
  { id: "payments", label: "Payments", icon: DollarSign },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("activities");
  const [loading, setLoading] = useState(true);

  const [activities, setActivities] = useState<Activity[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [rates, setRates] = useState<RateMaster[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [act, emp, trk, rt, asgn] = await Promise.all([
        fetchActivities(),
        fetchEmployees(),
        fetchTrucks(),
        fetchRates(),
        fetchAssignments(),
      ]);
      setActivities(act);
      setEmployees(emp);
      setTrucks(trk);
      setRates(rt);
      setAssignments(asgn);
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header
        className="border-b border-[#000070] sticky top-0 z-40"
        style={{ backgroundColor: "#000050" }}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Trigent" className="h-7" />
            <div className="h-6 w-px bg-white/30" />
            <span className="text-sm font-semibold text-white tracking-tight">
              AtlasEnergyHub
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-gold-400 text-xs font-bold">
              S
            </div>
            <span className="text-sm font-medium text-white">Supervisor</span>
          </div>
        </div>
      </header>

      {/* Tab bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex gap-1" role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-navy-900 text-navy-900"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="animate-spin text-slate-400" size={28} />
            <span className="ml-3 text-slate-500 text-sm">Loading...</span>
          </div>
        ) : (
          <>
            {activeTab === "activities" && (
              <ActivitiesTab
                activities={activities}
                employees={employees}
                trucks={trucks}
                rates={rates}
                assignments={assignments}
                onRefresh={loadAll}
              />
            )}
            {activeTab === "master" && (
              <MasterDataTab
                employees={employees}
                trucks={trucks}
                rates={rates}
                onRefresh={loadAll}
              />
            )}
            {activeTab === "payments" && (
              <PaymentsTab
                assignments={assignments}
                onRefresh={loadAll}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
