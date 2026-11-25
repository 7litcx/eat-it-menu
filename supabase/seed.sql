-- ========================================================
-- Seed Data for Restaurant Digital Menu
-- ========================================================

-- Insert Default Restaurant Profile
INSERT INTO public.restaurants (
    name,
    description,
    logo_url,
    primary_color,
    secondary_color,
    font_family,
    phone,
    address,
    currency,
    is_active
) VALUES (
    'برجر أند مور | Burger & More',
    'نقدم أفضل أنواع البرجر المشوي على اللهب والمقبلات اللذيذة بأجود المكونات الطازجة يومياً',
    'https://images.unsplash.com/photo-1550547660-d9450f859349?w=150&auto=format&fit=crop&q=80',
    '#f97316',
    '#1e293b',
    'Cairo',
    '+966 50 123 4567',
    'الرياض - طريق الملك فهد - حي العليا',
    'ر.س',
    true
) ON CONFLICT DO NOTHING;

-- Insert Categories
INSERT INTO public.categories (id, name, description, image_url, display_order, is_active)
VALUES
    ('c1111111-1111-1111-1111-111111111111', 'البرجر والساندوتشات', 'برجر اللحم الأنجوس والدجاج المقرمش', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80', 1, true),
    ('c2222222-2222-2222-2222-222222222222', 'البيتزا الإيطالية', 'عجينة مخمرة طبيعياً مع أشهى الأجبان', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80', 2, true),
    ('c3333333-3333-3333-3333-333333333333', 'المقبلات والأطباق الجانبية', 'بطاطس مقرمشة، حلقات بصل، وأصابع الموزاريلا', 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=400&auto=format&fit=crop&q=80', 3, true),
    ('c4444444-4444-4444-4444-444444444444', 'المشروبات والعصائر', 'مشروبات غازية باردة وعصائر طازجة', 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=400&auto=format&fit=crop&q=80', 4, true)
ON CONFLICT DO NOTHING;

-- Insert Option Groups
INSERT INTO public.option_groups (id, name, selection_type, is_required, min_selections, max_selections)
VALUES
    ('g1111111-1111-1111-1111-111111111111', 'حجم الوجبة', 'single', true, 1, 1),
    ('g2222222-2222-2222-2222-222222222222', 'إضافات الجبن والصوصات', 'multiple', false, 0, 3)
ON CONFLICT DO NOTHING;

-- Insert Option Values
INSERT INTO public.option_values (group_id, name, additional_price, is_available)
VALUES
    ('g1111111-1111-1111-1111-111111111111', 'حجم عادي (ساندوتش فقط)', 0.00, true),
    ('g1111111-1111-1111-1111-111111111111', 'وجبة كاملة (مع بطاطس ومشروب)', 10.00, true),
    ('g2222222-2222-2222-2222-222222222222', 'شريحة جبن شيدر إضافية', 3.00, true),
    ('g2222222-2222-2222-2222-222222222222', 'صوص الترافل الخاص', 4.00, true),
    ('g2222222-2222-2222-2222-222222222222', 'هالبينو حار', 2.00, true)
ON CONFLICT DO NOTHING;

-- Insert Products
INSERT INTO public.products (id, category_id, name, description, image_url, price, is_available, is_featured, display_order)
VALUES
    (
        'p1111111-1111-1111-1111-111111111111',
        'c1111111-1111-1111-1111-111111111111',
        'كلاسيك سماش برجر',
        'شريحتان من لحم الأنجوس الطازج مع الجبن الأمريكي الذائب وصوص البرجر الخاص وقطع المخلل داخل خبز البريوش الطري',
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
        32.00,
        true,
        true,
        1
    ),
    (
        'p2222222-2222-2222-2222-222222222222',
        'c1111111-1111-1111-1111-111111111111',
        'برجر الدجاج المقرمش الحار',
        'صدر دجاج مقلي مقرمش مع صوص سريراتشا الحار، سلطة ملفوف طازجة، وجبن الشيدر',
        'https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=600&auto=format&fit=crop&q=80',
        28.00,
        true,
        true,
        2
    ),
    (
        'p3333333-3333-3333-3333-333333333333',
        'c2222222-2222-2222-2222-222222222222',
        'بيتزا مارجريتا نابوليتان',
        'صلصة طماطم سان مارزانو، جبنة موزاريلا طازجة، ريحان إيطالي، ورشة من زيت الزيتون البكر الممتاز',
        'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&auto=format&fit=crop&q=80',
        42.00,
        true,
        false,
        1
    ),
    (
        'p4444444-4444-4444-4444-444444444444',
        'c3333333-3333-3333-3333-333333333333',
        'بطاطس بالجبن والبيكون المقرمش',
        'بطاطس ذهبية مقرمشة مغطاة بصوص الجبن الذائب وقطع البيكون البقري والبصل الأخضر',
        'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80',
        19.00,
        true,
        true,
        1
    ),
    (
        'p5555555-5555-5555-5555-555555555555',
        'c4444444-4444-4444-4444-444444444444',
        'موهيتو ليمون ونعناع مثلج',
        'عصير ليمون منعش مع أوراق النعناع الطازجة ومكعبات الثلج والمياه الفوارة',
        'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
        14.00,
        true,
        false,
        1
    )
ON CONFLICT DO NOTHING;

-- Link Products to Option Groups
INSERT INTO public.product_option_groups (product_id, option_group_id)
VALUES
    ('p1111111-1111-1111-1111-111111111111', 'g1111111-1111-1111-1111-111111111111'),
    ('p1111111-1111-1111-1111-111111111111', 'g2222222-2222-2222-2222-222222222222'),
    ('p2222222-2222-2222-2222-222222222222', 'g1111111-1111-1111-1111-111111111111'),
    ('p2222222-2222-2222-2222-222222222222', 'g2222222-2222-2222-2222-222222222222')
ON CONFLICT DO NOTHING;
