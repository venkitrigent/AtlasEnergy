-- ============================================
-- AtlasEnergyHub - Database Schema
-- Trucking Operations & Task Assignment System
-- Tables prefixed with atlasEnergy_
-- ============================================

-- Drop old tables if they exist
DROP TABLE IF EXISTS "atlasEnergy_assignments" CASCADE;
DROP TABLE IF EXISTS "atlasEnergy_activities" CASCADE;
DROP TABLE IF EXISTS "atlasEnergy_rate_master" CASCADE;
DROP TABLE IF EXISTS "atlasEnergy_trucks" CASCADE;
DROP TABLE IF EXISTS "atlasEnergy_employees" CASCADE;

-- Drop old atlas-energy-tracker tables
DROP TABLE IF EXISTS "atlasEnergy_activity_logs" CASCADE;
DROP TABLE IF EXISTS "atlasEnergy_rate_matrix" CASCADE;
DROP TABLE IF EXISTS "atlasEnergy_rate_types" CASCADE;
DROP TABLE IF EXISTS "atlasEnergy_activity_types" CASCADE;
DROP TABLE IF EXISTS "atlasEnergy_workers" CASCADE;
DROP TABLE IF EXISTS "atlasEnergy_users" CASCADE;
DROP FUNCTION IF EXISTS atlasEnergy_update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS atlasEnergy_get_rate(INTEGER, INTEGER, VARCHAR) CASCADE;

-- Employees (Drivers / Trainers)
CREATE TABLE "atlasEnergy_employees" (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  license_type TEXT NOT NULL DEFAULT 'CDL-A',
  role TEXT NOT NULL DEFAULT 'driver' CHECK (role IN ('driver', 'trainer')),
  phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'on_task', 'off_duty')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trucks
CREATE TABLE "atlasEnergy_trucks" (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  unit_number TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL DEFAULT 'Standard',
  license_plate TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'in_use', 'maintenance')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activities (Task List)
CREATE TABLE "atlasEnergy_activities" (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  activity_type TEXT NOT NULL DEFAULT 'other' CHECK (activity_type IN ('equipment_move', 'heavy_haul', 'training', 'yard_work', 'silo_testing', 'other')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rate Master Sheet
CREATE TABLE "atlasEnergy_rate_master" (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  activity_type TEXT NOT NULL,
  duration_type TEXT NOT NULL CHECK (duration_type IN ('hourly', 'half_day', 'full_day')),
  role TEXT NOT NULL DEFAULT 'driver' CHECK (role IN ('driver', 'trainer')),
  rate NUMERIC(10, 2) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (activity_type, duration_type, role)
);

-- Assignments (Links Activity + Employee + Truck)
CREATE TABLE "atlasEnergy_assignments" (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  activity_id UUID NOT NULL REFERENCES "atlasEnergy_activities"(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES "atlasEnergy_employees"(id) ON DELETE CASCADE,
  truck_id UUID NOT NULL REFERENCES "atlasEnergy_trucks"(id) ON DELETE CASCADE,
  rate_master_id UUID NOT NULL REFERENCES "atlasEnergy_rate_master"(id) ON DELETE SET NULL,
  duration_type TEXT NOT NULL CHECK (duration_type IN ('hourly', 'half_day', 'full_day')),
  hours_worked NUMERIC(5, 2),
  total_pay NUMERIC(10, 2) NOT NULL DEFAULT 0,
  assigned_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE "atlasEnergy_employees" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "atlasEnergy_trucks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "atlasEnergy_activities" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "atlasEnergy_rate_master" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "atlasEnergy_assignments" ENABLE ROW LEVEL SECURITY;

-- RLS Policies for atlasEnergy_employees
CREATE POLICY "Allow anon read atlasEnergy_employees" ON "atlasEnergy_employees"
  FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon insert atlasEnergy_employees" ON "atlasEnergy_employees"
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anon update atlasEnergy_employees" ON "atlasEnergy_employees"
  FOR UPDATE TO anon USING (true);
CREATE POLICY "Allow anon delete atlasEnergy_employees" ON "atlasEnergy_employees"
  FOR DELETE TO anon USING (true);

-- RLS Policies for atlasEnergy_trucks
CREATE POLICY "Allow anon read atlasEnergy_trucks" ON "atlasEnergy_trucks"
  FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon insert atlasEnergy_trucks" ON "atlasEnergy_trucks"
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anon update atlasEnergy_trucks" ON "atlasEnergy_trucks"
  FOR UPDATE TO anon USING (true);
CREATE POLICY "Allow anon delete atlasEnergy_trucks" ON "atlasEnergy_trucks"
  FOR DELETE TO anon USING (true);

-- RLS Policies for atlasEnergy_activities
CREATE POLICY "Allow anon read atlasEnergy_activities" ON "atlasEnergy_activities"
  FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon insert atlasEnergy_activities" ON "atlasEnergy_activities"
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anon update atlasEnergy_activities" ON "atlasEnergy_activities"
  FOR UPDATE TO anon USING (true);
CREATE POLICY "Allow anon delete atlasEnergy_activities" ON "atlasEnergy_activities"
  FOR DELETE TO anon USING (true);

-- RLS Policies for atlasEnergy_rate_master
CREATE POLICY "Allow anon read atlasEnergy_rate_master" ON "atlasEnergy_rate_master"
  FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon insert atlasEnergy_rate_master" ON "atlasEnergy_rate_master"
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anon update atlasEnergy_rate_master" ON "atlasEnergy_rate_master"
  FOR UPDATE TO anon USING (true);
CREATE POLICY "Allow anon delete atlasEnergy_rate_master" ON "atlasEnergy_rate_master"
  FOR DELETE TO anon USING (true);

-- RLS Policies for atlasEnergy_assignments
CREATE POLICY "Allow anon read atlasEnergy_assignments" ON "atlasEnergy_assignments"
  FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon insert atlasEnergy_assignments" ON "atlasEnergy_assignments"
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anon update atlasEnergy_assignments" ON "atlasEnergy_assignments"
  FOR UPDATE TO anon USING (true);
CREATE POLICY "Allow anon delete atlasEnergy_assignments" ON "atlasEnergy_assignments"
  FOR DELETE TO anon USING (true);

-- ============================================
-- Seed Data
-- ============================================

-- Seed Employees
INSERT INTO "atlasEnergy_employees" (name, license_type, role, phone, status) VALUES
  ('Carlos Martinez', 'CDL-A', 'driver', '(555) 101-2001', 'available'),
  ('Miguel Rodriguez', 'CDL-A', 'driver', '(555) 101-2002', 'available'),
  ('James Thompson', 'CDL-B', 'driver', '(555) 101-2003', 'available'),
  ('David Garcia', 'CDL-A', 'trainer', '(555) 101-2004', 'available'),
  ('Robert Wilson', 'CDL-A', 'driver', '(555) 101-2005', 'available'),
  ('Luis Hernandez', 'CDL-A', 'trainer', '(555) 101-2006', 'available');

-- Seed Trucks
INSERT INTO "atlasEnergy_trucks" (unit_number, type, license_plate, status) VALUES
  ('TRK-001', 'Standard', 'TX-4821-AB', 'available'),
  ('TRK-002', 'Standard', 'TX-4822-CD', 'available'),
  ('TRK-003', 'Standard', 'TX-4823-EF', 'available'),
  ('TRK-004', 'Standard', 'TX-4824-GH', 'available'),
  ('TRK-005', 'Standard', 'TX-4825-IJ', 'available');

-- Seed Rate Master (Complete matrix: 6 activity types x 3 durations x 2 roles = 36 rates)
INSERT INTO "atlasEnergy_rate_master" (activity_type, duration_type, role, rate, description) VALUES
  -- Equipment Move
  ('equipment_move', 'hourly', 'driver', 45.00, 'Equipment move - Driver hourly rate'),
  ('equipment_move', 'half_day', 'driver', 200.00, 'Equipment move - Driver half day rate'),
  ('equipment_move', 'full_day', 'driver', 375.00, 'Equipment move - Driver full day rate'),
  ('equipment_move', 'hourly', 'trainer', 50.00, 'Equipment move - Trainer hourly rate'),
  ('equipment_move', 'half_day', 'trainer', 225.00, 'Equipment move - Trainer half day rate'),
  ('equipment_move', 'full_day', 'trainer', 400.00, 'Equipment move - Trainer full day rate'),
  -- Heavy Haul
  ('heavy_haul', 'hourly', 'driver', 65.00, 'Heavy haul - Driver hourly rate'),
  ('heavy_haul', 'half_day', 'driver', 300.00, 'Heavy haul - Driver half day rate'),
  ('heavy_haul', 'full_day', 'driver', 550.00, 'Heavy haul - Driver full day rate'),
  ('heavy_haul', 'hourly', 'trainer', 70.00, 'Heavy haul - Trainer hourly rate'),
  ('heavy_haul', 'half_day', 'trainer', 325.00, 'Heavy haul - Trainer half day rate'),
  ('heavy_haul', 'full_day', 'trainer', 575.00, 'Heavy haul - Trainer full day rate'),
  -- Training
  ('training', 'hourly', 'driver', 45.00, 'Training - Driver hourly rate'),
  ('training', 'half_day', 'driver', 200.00, 'Training - Driver half day rate'),
  ('training', 'full_day', 'driver', 375.00, 'Training - Driver full day rate'),
  ('training', 'hourly', 'trainer', 55.00, 'Training - Trainer hourly rate'),
  ('training', 'half_day', 'trainer', 275.00, 'Training - Trainer half day rate'),
  ('training', 'full_day', 'trainer', 500.00, 'Training - Trainer full day rate'),
  -- Yard Work
  ('yard_work', 'hourly', 'driver', 35.00, 'Yard work - Driver hourly rate'),
  ('yard_work', 'half_day', 'driver', 160.00, 'Yard work - Driver half day rate'),
  ('yard_work', 'full_day', 'driver', 300.00, 'Yard work - Driver full day rate'),
  ('yard_work', 'hourly', 'trainer', 40.00, 'Yard work - Trainer hourly rate'),
  ('yard_work', 'half_day', 'trainer', 180.00, 'Yard work - Trainer half day rate'),
  ('yard_work', 'full_day', 'trainer', 325.00, 'Yard work - Trainer full day rate'),
  -- Silo Testing
  ('silo_testing', 'hourly', 'driver', 50.00, 'Silo testing - Driver hourly rate'),
  ('silo_testing', 'half_day', 'driver', 225.00, 'Silo testing - Driver half day rate'),
  ('silo_testing', 'full_day', 'driver', 425.00, 'Silo testing - Driver full day rate'),
  ('silo_testing', 'hourly', 'trainer', 55.00, 'Silo testing - Trainer hourly rate'),
  ('silo_testing', 'half_day', 'trainer', 250.00, 'Silo testing - Trainer half day rate'),
  ('silo_testing', 'full_day', 'trainer', 450.00, 'Silo testing - Trainer full day rate'),
  -- Other
  ('other', 'hourly', 'driver', 40.00, 'Other tasks - Driver hourly rate'),
  ('other', 'half_day', 'driver', 180.00, 'Other tasks - Driver half day rate'),
  ('other', 'full_day', 'driver', 340.00, 'Other tasks - Driver full day rate'),
  ('other', 'hourly', 'trainer', 45.00, 'Other tasks - Trainer hourly rate'),
  ('other', 'half_day', 'trainer', 200.00, 'Other tasks - Trainer half day rate'),
  ('other', 'full_day', 'trainer', 365.00, 'Other tasks - Trainer full day rate');

-- Seed Activities (sample tasks)
INSERT INTO "atlasEnergy_activities" (title, description, activity_type, priority, status) VALUES
  ('Move crane to Site B', 'Relocate the crane from yard to Site B for construction', 'equipment_move', 'high', 'pending'),
  ('Oversized load to Houston', 'Transport over-dimensional equipment to Houston depot', 'heavy_haul', 'high', 'pending'),
  ('New driver orientation', 'Training session for new CDL-B hire', 'training', 'medium', 'pending'),
  ('Yard cleanup - North section', 'Clear debris and organize north yard area', 'yard_work', 'low', 'pending'),
  ('Silo pressure test', 'Run pressure tests on silos 3 and 4', 'silo_testing', 'medium', 'pending'),
  ('Haul generator to Odessa', 'Transport backup generator to Odessa site', 'equipment_move', 'high', 'pending'),
  ('Oversized beam transport', 'Move steel beams to construction site - over-dimensional', 'heavy_haul', 'high', 'pending'),
  ('CDL-A refresher training', 'Annual refresher for CDL-A licensed drivers', 'training', 'medium', 'pending'),
  ('South yard debris cleanup', 'Clear south yard area before inspection', 'yard_work', 'low', 'pending'),
  ('Silo 5 flow test', 'Test material flow rate on silo 5', 'silo_testing', 'medium', 'pending'),
  ('Relocate compressor unit', 'Move compressor from Site A to Site C', 'equipment_move', 'medium', 'pending'),
  ('Wide load to San Antonio', 'Over-dimensional load requiring escort', 'heavy_haul', 'high', 'pending'),
  ('New hire safety orientation', 'Safety training for 3 new hires', 'training', 'high', 'pending'),
  ('East lot gravel spreading', 'Spread gravel on east parking lot', 'yard_work', 'low', 'pending'),
  ('Silo 1 pressure recheck', 'Re-test silo 1 after maintenance', 'silo_testing', 'high', 'pending'),
  ('Forklift to warehouse B', 'Deliver forklift from yard to warehouse B', 'equipment_move', 'low', 'pending'),
  ('Pipe haul to Midland', 'Transport oversized pipes to Midland depot', 'heavy_haul', 'medium', 'pending'),
  ('Trainer ride-along', 'Ride-along evaluation for probationary driver', 'training', 'medium', 'pending'),
  ('Fence repair - West side', 'Repair damaged fence along west perimeter', 'yard_work', 'medium', 'pending'),
  ('Silo 2 calibration', 'Calibrate sensors on silo 2', 'silo_testing', 'low', 'pending'),
  ('Crane disassembly transport', 'Move disassembled crane parts to storage', 'equipment_move', 'high', 'pending'),
  ('Permit load to El Paso', 'Permitted over-width load to El Paso', 'heavy_haul', 'high', 'pending'),
  ('Fire extinguisher drill', 'Quarterly fire safety drill for all drivers', 'training', 'low', 'pending'),
  ('Dumpster removal', 'Remove full dumpsters from north yard', 'yard_work', 'medium', 'pending'),
  ('Tank inspection prep', 'Prepare tanks for third-party inspection', 'other', 'high', 'pending');
