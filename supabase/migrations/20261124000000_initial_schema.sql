-- ========================================================
-- Restaurant Digital Menu & Ordering System - Initial Schema
-- ========================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Restaurants table (Single restaurant settings and branding)
CREATE TABLE IF NOT EXISTS public.restaurants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL DEFAULT 'مطعمنا الجميل',
    description TEXT DEFAULT 'أشهى المأكولات والمشروبات',
    logo_url TEXT,
    primary_color TEXT DEFAULT '#f97316',
    secondary_color TEXT DEFAULT '#1e293b',
    font_family TEXT DEFAULT 'Cairo',
    phone TEXT,
    address TEXT,
    currency TEXT DEFAULT 'ر.س',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Profiles table (Staff roles: admin, cashier linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'cashier')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Categories table
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Products table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    is_available BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Option Groups (e.g., حجم الوجبة، الإضافات، درجة الاستواء)
CREATE TABLE IF NOT EXISTS public.option_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    selection_type TEXT NOT NULL CHECK (selection_type IN ('single', 'multiple')) DEFAULT 'single',
    is_required BOOLEAN DEFAULT false,
    min_selections INTEGER DEFAULT 0,
    max_selections INTEGER DEFAULT 1
);

-- 6. Option Values (e.g., كبير، وسط، جبنة إضافية)
CREATE TABLE IF NOT EXISTS public.option_values (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID REFERENCES public.option_groups(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    additional_price NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (additional_price >= 0),
    is_available BOOLEAN DEFAULT true
);

-- 7. Product Option Groups (many-to-many junction)
CREATE TABLE IF NOT EXISTS public.product_option_groups (
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    option_group_id UUID REFERENCES public.option_groups(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, option_group_id)
);

-- 8. Orders table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number BIGSERIAL,
    table_number TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')) DEFAULT 'pending',
    payment_status TEXT NOT NULL CHECK (payment_status IN ('unpaid', 'paid', 'refunded')) DEFAULT 'unpaid',
    subtotal NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    total NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    completed_at TIMESTAMPTZ
);

-- 9. Order Items table (snapshot of product details at time of order)
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    unit_price NUMERIC(10,2) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    item_total NUMERIC(10,2) NOT NULL,
    notes TEXT
);

-- 10. Order Item Options table (snapshot of selected options at time of order)
CREATE TABLE IF NOT EXISTS public.order_item_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_item_id UUID REFERENCES public.order_items(id) ON DELETE CASCADE,
    option_name TEXT NOT NULL,
    additional_price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    quantity INTEGER DEFAULT 1
);

-- ========================================================
-- Indexes for Performance
-- ========================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_available ON public.products(is_available);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_item_options_item ON public.order_item_options(order_item_id);

-- ========================================================
-- Enable Row Level Security (RLS)
-- ========================================================
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.option_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.option_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_option_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_item_options ENABLE ROW LEVEL SECURITY;

-- Helper security functions
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies:

-- Restaurants: anyone can read active restaurant; admin can update
CREATE POLICY "Anyone can view active restaurant" ON public.restaurants
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admin can update restaurant settings" ON public.restaurants
  FOR ALL TO authenticated USING (public.is_admin());

-- Profiles: users can read their own profile; admin has full access
CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Admin can manage all profiles" ON public.profiles
  FOR ALL TO authenticated USING (public.is_admin());

-- Categories: public can view active categories; admin can manage
CREATE POLICY "Public can view active categories" ON public.categories
  FOR SELECT USING (is_active = true);

CREATE POLICY "Staff can view all categories" ON public.categories
  FOR SELECT TO authenticated USING (public.is_staff());

CREATE POLICY "Admin can manage categories" ON public.categories
  FOR ALL TO authenticated USING (public.is_admin());

-- Products: public can view available products; admin can manage
CREATE POLICY "Public can view available products" ON public.products
  FOR SELECT USING (is_available = true);

CREATE POLICY "Staff can view all products" ON public.products
  FOR SELECT TO authenticated USING (public.is_staff());

CREATE POLICY "Admin can manage products" ON public.products
  FOR ALL TO authenticated USING (public.is_admin());

-- Options & Option Values: public can view; admin can manage
CREATE POLICY "Public can view options" ON public.option_groups
  FOR SELECT USING (true);

CREATE POLICY "Admin can manage option groups" ON public.option_groups
  FOR ALL TO authenticated USING (public.is_admin());

CREATE POLICY "Public can view option values" ON public.option_values
  FOR SELECT USING (is_available = true);

CREATE POLICY "Admin can manage option values" ON public.option_values
  FOR ALL TO authenticated USING (public.is_admin());

CREATE POLICY "Public can view product option groups" ON public.product_option_groups
  FOR SELECT USING (true);

CREATE POLICY "Admin can manage product option groups" ON public.product_option_groups
  FOR ALL TO authenticated USING (public.is_admin());

-- Orders:
-- Customers can view the order they just created by exact UUID (anonymously)
CREATE POLICY "Anyone can view order by ID" ON public.orders
  FOR SELECT USING (true);

CREATE POLICY "Staff can view and update all orders" ON public.orders
  FOR ALL TO authenticated USING (public.is_staff());

-- Order items & options
CREATE POLICY "Anyone can view order items" ON public.order_items
  FOR SELECT USING (true);

CREATE POLICY "Staff can manage order items" ON public.order_items
  FOR ALL TO authenticated USING (public.is_staff());

CREATE POLICY "Anyone can view order item options" ON public.order_item_options
  FOR SELECT USING (true);

CREATE POLICY "Staff can manage order item options" ON public.order_item_options
  FOR ALL TO authenticated USING (public.is_staff());

-- ========================================================
-- Atomic Order Creation Function (Server-Side Pricing)
-- ========================================================
CREATE OR REPLACE FUNCTION public.create_order_atomic(
    p_table_number TEXT,
    p_notes TEXT,
    p_items JSONB
)
RETURNS JSONB AS $$
DECLARE
    v_order_id UUID;
    v_order_number BIGINT;
    v_total NUMERIC(10,2) := 0.00;
    v_item JSONB;
    v_product RECORD;
    v_option_id TEXT;
    v_option RECORD;
    v_item_unit_price NUMERIC(10,2);
    v_item_options_total NUMERIC(10,2);
    v_item_line_total NUMERIC(10,2);
    v_order_item_id UUID;
BEGIN
    IF p_table_number IS NULL OR trim(p_table_number) = '' THEN
        RAISE EXCEPTION 'رقم الطاولة مطلوب';
    END IF;

    IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'لا يمكن إنشاء طلب فارغ';
    END IF;

    -- Create initial order record
    INSERT INTO public.orders (
        table_number,
        notes,
        status,
        payment_status,
        subtotal,
        total
    ) VALUES (
        p_table_number,
        p_notes,
        'pending',
        'unpaid',
        0.00,
        0.00
    ) RETURNING id, order_number INTO v_order_id, v_order_number;

    -- Process each item
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        -- Look up active product price from database
        SELECT id, name, price, is_available INTO v_product
        FROM public.products
        WHERE id = (v_item->>'product_id')::UUID;

        IF NOT FOUND OR NOT v_product.is_available THEN
            RAISE EXCEPTION 'الصنف المحدد غير متوفر حالياً';
        END IF;

        v_item_unit_price := v_product.price;
        v_item_options_total := 0.00;

        -- Create order item record
        INSERT INTO public.order_items (
            order_id,
            product_id,
            product_name,
            unit_price,
            quantity,
            item_total,
            notes
        ) VALUES (
            v_order_id,
            v_product.id,
            v_product.name,
            v_item_unit_price,
            (v_item->>'quantity')::INTEGER,
            0.00, -- will update shortly
            v_item->>'notes'
        ) RETURNING id INTO v_order_item_id;

        -- Process options if any
        IF v_item ? 'option_ids' AND jsonb_array_length(v_item->'option_ids') > 0 THEN
            FOR v_option_id IN SELECT jsonb_array_elements_text(v_item->'option_ids')
            LOOP
                SELECT id, name, additional_price, is_available INTO v_option
                FROM public.option_values
                WHERE id = v_option_id::UUID;

                IF FOUND AND v_option.is_available THEN
                    INSERT INTO public.order_item_options (
                        order_item_id,
                        option_name,
                        additional_price,
                        quantity
                    ) VALUES (
                        v_order_item_id,
                        v_option.name,
                        v_option.additional_price,
                        1
                    );

                    v_item_options_total := v_item_options_total + v_option.additional_price;
                END IF;
            END LOOP;
        END IF;

        -- Calculate item total with options
        v_item_line_total := (v_item_unit_price + v_item_options_total) * (v_item->>'quantity')::INTEGER;

        UPDATE public.order_items
        SET item_total = v_item_line_total
        WHERE id = v_order_item_id;

        v_total := v_total + v_item_line_total;
    END LOOP;

    -- Update order with verified total
    UPDATE public.orders
    SET subtotal = v_total,
        total = v_total
    WHERE id = v_order_id;

    RETURN jsonb_build_object(
        'id', v_order_id,
        'order_number', v_order_number,
        'table_number', p_table_number,
        'total', v_total,
        'status', 'pending'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable Realtime for orders table
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
