export type Database = {
  public: {
    Tables: {
      employees: {
        Row: Employee;
        Insert: Omit<Employee, "id" | "created_at">;
        Update: Partial<Omit<Employee, "id" | "created_at">>;
      };
      trucks: {
        Row: Truck;
        Insert: Omit<Truck, "id" | "created_at">;
        Update: Partial<Omit<Truck, "id" | "created_at">>;
      };
      activities: {
        Row: Activity;
        Insert: Omit<Activity, "id" | "created_at">;
        Update: Partial<Omit<Activity, "id" | "created_at">>;
      };
      rate_master: {
        Row: RateMaster;
        Insert: Omit<RateMaster, "id" | "created_at">;
        Update: Partial<Omit<RateMaster, "id" | "created_at">>;
      };
      assignments: {
        Row: Assignment;
        Insert: Omit<Assignment, "id" | "created_at">;
        Update: Partial<Omit<Assignment, "id" | "created_at">>;
      };
    };
  };
};

export type Employee = {
  id: string;
  name: string;
  license_type: string;
  role: "driver" | "trainer";
  phone: string;
  status: "available" | "on_task" | "off_duty";
  created_at: string;
};

export type Truck = {
  id: string;
  unit_number: string;
  type: string;
  license_plate: string;
  status: "available" | "in_use" | "maintenance";
  created_at: string;
};

export type Activity = {
  id: string;
  title: string;
  description: string;
  activity_type: "equipment_move" | "heavy_haul" | "training" | "yard_work" | "silo_testing" | "other";
  priority: "low" | "medium" | "high";
  status: "pending" | "assigned" | "in_progress" | "completed";
  created_at: string;
};

export type RateMaster = {
  id: string;
  activity_type: string;
  duration_type: "hourly" | "half_day" | "full_day";
  role: "driver" | "trainer";
  rate: number;
  description: string;
  created_at: string;
};

export type Assignment = {
  id: string;
  activity_id: string;
  employee_id: string;
  truck_id: string;
  rate_master_id: string;
  duration_type: "hourly" | "half_day" | "full_day";
  hours_worked: number | null;
  total_pay: number;
  assigned_date: string;
  status: "assigned" | "in_progress" | "completed";
  notes: string | null;
  created_at: string;
  // Joined fields
  employee?: Employee;
  activity?: Activity;
  truck?: Truck;
  rate_master?: RateMaster;
};

export type ActivityType = Activity["activity_type"];
export type DurationType = RateMaster["duration_type"];
export type EmployeeRole = Employee["role"];
