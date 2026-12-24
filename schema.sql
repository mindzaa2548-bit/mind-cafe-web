-- =======================================================
-- MILD Cafe Database Schema (Supabase / PostgreSQL)
-- สร้าง 4 ตาราง: menu_items, members, rewards, orders
-- พร้อมข้อมูลตัวอย่างตารางละ 4 รายการ และลำดับหมายเลขออเดอร์อัตโนมัติ
-- =======================================================

-- 1) ตารางเมนูเครื่องดื่ม
CREATE TABLE IF NOT EXISTS public.menu_items (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'เครื่องดื่มเย็น',
  price INTEGER NOT NULL CHECK (price >= 0),
  badge_text TEXT,
  color_theme TEXT NOT NULL DEFAULT 'latte',
  description TEXT,
  is_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2) ตารางสมาชิกและแต้มสะสม
CREATE TABLE IF NOT EXISTS public.members (
  id BIGSERIAL PRIMARY KEY,
  member_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0),
  tier TEXT NOT NULL DEFAULT 'MILD CLUB',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3) ตารางของรางวัลแลกแต้ม
CREATE TABLE IF NOT EXISTS public.rewards (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  points_cost INTEGER NOT NULL CHECK (points_cost > 0),
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Sequence สำหรับรันเลขออเดอร์อัตโนมัติ ต่อจาก #000126 -> #000127
CREATE SEQUENCE IF NOT EXISTS public.order_number_seq START 127;

-- 4) ตารางคำสั่งซื้อ
CREATE TABLE IF NOT EXISTS public.orders (
  id BIGSERIAL PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE DEFAULT ('#' || LPAD(nextval('public.order_number_seq')::TEXT, 6, '0')),
  member_id BIGINT REFERENCES public.members(id) ON DELETE SET NULL,
  menu_item_id BIGINT REFERENCES public.menu_items(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  sweetness TEXT NOT NULL DEFAULT 'หวานปกติ 100%',
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  total_price INTEGER NOT NULL CHECK (total_price >= 0),
  points_earned INTEGER NOT NULL DEFAULT 10,
  status TEXT NOT NULL DEFAULT 'รอดำเนินการ'
    CHECK (status IN ('รอดำเนินการ', 'กำลังชง', 'พร้อมรับสินค้า', 'เสร็จสิ้น', 'ยกเลิก')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =======================================================
-- ใส่ข้อมูลตัวอย่าง (ตารางละ 4 รายการ)
-- =======================================================
INSERT INTO public.menu_items (name, category, price, badge_text, color_theme, description, is_available) VALUES
  ('อเมริกาโน่', 'เครื่องดื่มเย็น', 60, 'ขายดี', 'espresso', 'เอสเพรสโซ่คั่วกลางเข้มข้น ผสมน้ำเย็นสดชื่น', true),
  ('ชาเขียวมัทฉะ', 'เครื่องดื่มเย็น', 65, 'แนะนำ', 'matcha', 'มัทฉะแท้หอมละมุน ผสมนมสดเนียนนุ่ม', true),
  ('ลาเต้เย็น', 'เครื่องดื่มเย็น', 65, 'ซิกเนเจอร์', 'latte', 'กาแฟหอมกลมกล่อมคู่กับนมสดเย็นชื่นใจ', true),
  ('สตรอว์เบอร์รีโซดา', 'เครื่องดื่มซ่า', 70, 'สดชื่น', 'berry', 'ซอสสตรอว์เบอร์รีหวานอมเปรี้ยว ซ่าลงตัว', true)
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.members (member_code, full_name, phone, points) VALUES
  ('MILD-001', 'น้องมายด์ ใจดี', '081-234-5678', 120),
  ('MILD-002', 'ต้นกล้า รักกาแฟ', '082-345-6789', 240),
  ('MILD-003', 'พิมพ์ชนก สายมัทฉะ', '083-456-7890', 80),
  ('MILD-004', 'ภูผา ชอบโซดา', '084-567-8901', 310)
ON CONFLICT (member_code) DO NOTHING;

INSERT INTO public.rewards (title, points_cost, description, is_active) VALUES
  ('เครื่องดื่มขนาดเล็ก', 100, 'แลกเมนูเย็นขนาดเล็กได้ 1 แก้วที่หน้าร้าน', true),
  ('เค้ก 1 ชิ้น', 200, 'เลือกเค้กโฮมเมดหน้าตู้ได้ 1 ชิ้น', true),
  ('เพิ่มไซรัป / ท็อปปิ้ง', 50, 'เพิ่มความหอมหวานหรือบุกบราวน์ชูการ์', true),
  ('แก้วเก็บความเย็น MILD Cafe', 500, 'แก้วสแตนเลสลายพิเศษจำนวนจำกัด', true)
ON CONFLICT (title) DO NOTHING;

INSERT INTO public.orders (order_number, member_id, menu_item_id, item_name, sweetness, quantity, unit_price, total_price, points_earned, status) VALUES
  ('#000123', (SELECT id FROM public.members WHERE member_code = 'MILD-001'), (SELECT id FROM public.menu_items WHERE name = 'ลาเต้เย็น'), 'ลาเต้เย็น', 'หวานปกติ 100%', 1, 65, 65, 10, 'เสร็จสิ้น'),
  ('#000124', (SELECT id FROM public.members WHERE member_code = 'MILD-002'), (SELECT id FROM public.menu_items WHERE name = 'อเมริกาโน่'), 'อเมริกาโน่', 'ไม่หวาน 0%', 1, 60, 60, 10, 'เสร็จสิ้น'),
  ('#000125', (SELECT id FROM public.members WHERE member_code = 'MILD-003'), (SELECT id FROM public.menu_items WHERE name = 'ชาเขียวมัทฉะ'), 'ชาเขียวมัทฉะ', 'หวานน้อย 50%', 1, 65, 65, 10, 'กำลังชง'),
  ('#000126', (SELECT id FROM public.members WHERE member_code = 'MILD-004'), (SELECT id FROM public.menu_items WHERE name = 'สตรอว์เบอร์รีโซดา'), 'สตรอว์เบอร์รีโซดา', 'หวานปกติ 100%', 1, 70, 70, 10, 'รอดำเนินการ')
ON CONFLICT (order_number) DO NOTHING;

-- =======================================================
-- เปิด RLS และตั้ง Policy สำหรับทดลองส่งงาน (ห้ามใช้แบบเปิดกว้างในระบบจริง!)
-- =======================================================
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "demo_read_menu" ON public.menu_items;
DROP POLICY IF EXISTS "demo_update_menu" ON public.menu_items;
CREATE POLICY "demo_read_menu" ON public.menu_items FOR SELECT TO anon USING (true);
CREATE POLICY "demo_update_menu" ON public.menu_items FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "demo_read_members" ON public.members;
DROP POLICY IF EXISTS "demo_update_members" ON public.members;
CREATE POLICY "demo_read_members" ON public.members FOR SELECT TO anon USING (true);
CREATE POLICY "demo_update_members" ON public.members FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "demo_read_rewards" ON public.rewards;
CREATE POLICY "demo_read_rewards" ON public.rewards FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "demo_read_orders" ON public.orders;
DROP POLICY IF EXISTS "demo_insert_orders" ON public.orders;
DROP POLICY IF EXISTS "demo_update_orders" ON public.orders;
CREATE POLICY "demo_read_orders" ON public.orders FOR SELECT TO anon USING (true);
CREATE POLICY "demo_insert_orders" ON public.orders FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "demo_update_orders" ON public.orders FOR UPDATE TO anon USING (true) WITH CHECK (true);

GRANT USAGE, SELECT ON SEQUENCE public.order_number_seq TO anon, authenticated;