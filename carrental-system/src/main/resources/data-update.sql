-- ============================================
-- 1. INSERT VEHICLE PHOTOS
-- ============================================

INSERT IGNORE INTO vehicle_photos (vehicle_id, photo_url, photo_type) VALUES
(1, 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Toyota_Camry_AXVH80_2.5_HEV_Platinum_White_Pearl_Mica_05.jpg', 'EXTERIOR'),
(2, 'https://img.autocarindia.com/Galleries/20200630124933_Honda-City-2020-front-tracking.jpg?w=640&q=75', 'EXTERIOR'),
(3, 'https://i.ytimg.com/vi/alEnm-0c9aw/maxresdefault.jpg', 'EXTERIOR'),
(4, 'https://img.autotrader.co.za/5104', 'EXTERIOR'),
(5, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqTZoZ5fvf4hh0vz0VBBYflJquufttEByXzA&s', 'EXTERIOR'),
(6, 'https://www.carblogindia.com/wp-content/uploads/2019/08/2019-Audi-A6.jpg', 'EXTERIOR'),
(7, 'https://imgd.aeplcdn.com/664x374/n/cw/ec/162929/e-class-exterior-right-front-three-quarter-33.jpeg?isig=0&q=80', 'EXTERIOR'),
(8, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQbtOfDeNpYX4aBU72Q0uNgxFgf5N2CJ0-ig&s', 'EXTERIOR'),
(9, 'https://images.hindustantimes.com/auto/img/2023/04/27/600x338/BMW_5_Series_exterior_1626237203821_1682576165957.jpg', 'EXTERIOR'),
(10, 'https://img.autocarindia.com/Reviews/20230912031038__Nexon%20EV%20Facelift%20Web%20Resized%20%20Watermarked%20._012.jpeg?w=700&c=0', 'EXTERIOR'),
(11, 'https://media.mahindrafirstchoice.com/live_web_images/usedcarsimg/mfc/4112/618457/cover_image-20241001123618.jpeg', 'EXTERIOR'),
(12, 'https://images.timesdrive.in/thumb/msid-152462781,thumbsize-1236981,width-1280,height-720,resizemode-75/152462781.jpg', 'EXTERIOR');

-- ============================================
-- 2. INSERT PROMO CODES
-- ============================================

INSERT IGNORE INTO promo_codes (code, discount_percentage, valid_from, valid_until, is_active) VALUES
('FIRST20', 20.00, '2026-03-16', '2026-04-30', TRUE),
('WEEKEND15', 15.00, '2026-03-16', '2026-03-31', TRUE),
('MONTHLY5K', 25.00, '2026-03-16', '2026-05-15', TRUE),
('LUXURY25', 25.00, '2026-03-16', '2026-04-15', TRUE),
('REFER500', 10.00, '2026-03-16', '2026-12-31', TRUE),
('GOGREEN30', 30.00, '2026-03-16', '2026-06-30', TRUE);

-- ============================================
-- 3. INSERT NOTIFICATIONS
-- ============================================

INSERT IGNORE INTO notifications (user_id, booking_id, type, message, is_read) VALUES
(1, 1, 'EMAIL', 'Your booking BK-FD1A9DEA has been confirmed. Booking amount: Rs 98050', TRUE),
(2, 2, 'EMAIL', 'Please complete your payment for booking BK-184C6BC3. Amount due: Rs 7430', TRUE),
(1, 3, 'EMAIL', 'Your pickup is scheduled for 2026-03-25 at 10:00 AM. Booking: BK-08ACB3E1', FALSE),
(1, 4, 'EMAIL', 'Please return your vehicle by 2026-03-31 at 10:00 AM. Booking: BK-52AA10BF', FALSE),
(3, 5, 'EMAIL', 'Your bill BILL-602C1D57 has been generated. Total amount: Rs 20020', TRUE),
(4, 6, 'EMAIL', 'Payment received for booking BK-99B40063. Transaction ID: TXN-178264C7-6F7-RENT', TRUE);

-- ============================================
-- 4. DROP RENTAL_PHOTOS TABLE
-- ============================================

DROP TABLE IF EXISTS rental_photos;
