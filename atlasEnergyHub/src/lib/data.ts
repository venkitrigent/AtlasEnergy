import { supabase } from "./supabase";
import type { Employee, Truck, Activity, RateMaster, Assignment } from "@/types/database";

// Table names with atlasEnergy_ prefix
const TABLES = {
  employees: "atlasEnergy_employees",
  trucks: "atlasEnergy_trucks",
  activities: "atlasEnergy_activities",
  rate_master: "atlasEnergy_rate_master",
  assignments: "atlasEnergy_assignments",
} as const;

// ============================================
// Employees
// ============================================
export async function fetchEmployees(): Promise<Employee[]> {
  const { data, error } = await supabase
    .from(TABLES.employees)
    .select("*")
    .order("name");
  if (error) throw error;
  return (data ?? []) as Employee[];
}

export async function createEmployee(emp: Omit<Employee, "id" | "created_at">): Promise<Employee> {
  const { data, error } = await supabase
    .from(TABLES.employees)
    .insert(emp as Record<string, unknown>)
    .select()
    .single();
  if (error) throw error;
  return data as Employee;
}

export async function updateEmployee(id: string, updates: Partial<Employee>): Promise<Employee> {
  const { data, error } = await supabase
    .from(TABLES.employees)
    .update(updates as Record<string, unknown>)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Employee;
}

// ============================================
// Trucks
// ============================================
export async function fetchTrucks(): Promise<Truck[]> {
  const { data, error } = await supabase
    .from(TABLES.trucks)
    .select("*")
    .order("unit_number");
  if (error) throw error;
  return (data ?? []) as Truck[];
}

export async function createTruck(truck: Omit<Truck, "id" | "created_at">): Promise<Truck> {
  const { data, error } = await supabase
    .from(TABLES.trucks)
    .insert(truck as Record<string, unknown>)
    .select()
    .single();
  if (error) throw error;
  return data as Truck;
}

export async function updateTruck(id: string, updates: Partial<Truck>): Promise<Truck> {
  const { data, error } = await supabase
    .from(TABLES.trucks)
    .update(updates as Record<string, unknown>)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Truck;
}

// ============================================
// Activities
// ============================================
export async function fetchActivities(): Promise<Activity[]> {
  const { data, error } = await supabase
    .from(TABLES.activities)
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Activity[];
}

export async function createActivity(activity: Omit<Activity, "id" | "created_at">): Promise<Activity> {
  const { data, error } = await supabase
    .from(TABLES.activities)
    .insert(activity as Record<string, unknown>)
    .select()
    .single();
  if (error) throw error;
  return data as Activity;
}

export async function updateActivity(id: string, updates: Partial<Activity>): Promise<Activity> {
  const { data, error } = await supabase
    .from(TABLES.activities)
    .update(updates as Record<string, unknown>)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Activity;
}

// ============================================
// Rate Master
// ============================================
export async function fetchRates(): Promise<RateMaster[]> {
  const { data, error } = await supabase
    .from(TABLES.rate_master)
    .select("*")
    .order("activity_type")
    .order("duration_type");
  if (error) throw error;
  return (data ?? []) as RateMaster[];
}

export async function createRate(rate: Omit<RateMaster, "id" | "created_at">): Promise<RateMaster> {
  const { data, error } = await supabase
    .from(TABLES.rate_master)
    .insert(rate as Record<string, unknown>)
    .select()
    .single();
  if (error) throw error;
  return data as RateMaster;
}

export async function updateRate(id: string, updates: Partial<RateMaster>): Promise<RateMaster> {
  const { data, error } = await supabase
    .from(TABLES.rate_master)
    .update(updates as Record<string, unknown>)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as RateMaster;
}

// ============================================
// Assignments
// ============================================
export async function fetchAssignments(): Promise<Assignment[]> {
  const { data, error } = await supabase
    .from(TABLES.assignments)
    .select(`*, employee:${TABLES.employees}(*), activity:${TABLES.activities}(*), truck:${TABLES.trucks}(*), rate_master:${TABLES.rate_master}(*)`)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Assignment[];
}

export async function fetchAssignmentsByDate(date: string): Promise<Assignment[]> {
  const { data, error } = await supabase
    .from(TABLES.assignments)
    .select(`*, employee:${TABLES.employees}(*), activity:${TABLES.activities}(*), truck:${TABLES.trucks}(*), rate_master:${TABLES.rate_master}(*)`)
    .eq("assigned_date", date)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Assignment[];
}

export async function createAssignment(
  assignment: Record<string, unknown>
): Promise<Assignment> {
  const { data, error } = await supabase
    .from(TABLES.assignments)
    .insert(assignment)
    .select(`*, employee:${TABLES.employees}(*), activity:${TABLES.activities}(*), truck:${TABLES.trucks}(*), rate_master:${TABLES.rate_master}(*)`)
    .single();
  if (error) throw error;
  return data as Assignment;
}

export async function updateAssignment(id: string, updates: Record<string, unknown>): Promise<Assignment> {
  const { data, error } = await supabase
    .from(TABLES.assignments)
    .update(updates)
    .eq("id", id)
    .select(`*, employee:${TABLES.employees}(*), activity:${TABLES.activities}(*), truck:${TABLES.trucks}(*), rate_master:${TABLES.rate_master}(*)`)
    .single();
  if (error) throw error;
  return data as Assignment;
}

// ============================================
// Helpers
// ============================================
export function findRate(
  rates: RateMaster[],
  activityType: string,
  durationType: string,
  role: string
): RateMaster | undefined {
  return rates.find(
    (r) =>
      r.activity_type === activityType &&
      r.duration_type === durationType &&
      r.role === role
  );
}

export function formatActivityType(type: string): string {
  return type
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function formatDuration(type: string): string {
  const map: Record<string, string> = {
    hourly: "Hourly",
    half_day: "Half Day",
    full_day: "Full Day",
  };
  return map[type] || type;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}
