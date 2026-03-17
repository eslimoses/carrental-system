# Car Rental System - Complete Testing Guide

## ✅ System Status
- **Backend**: Running on http://localhost:8080
- **Frontend**: Running on http://localhost:3000
- **Database**: MySQL (car_rental_db)
- **Gmail**: eslimoses2005@gmail.com (configured)
- **Twilio WhatsApp**: +14155238886 (configured)

---

## 📋 PHASE 1: Database Setup & Initial Data

### Step 1: Populate Initial Data
Run these SQL commands in MySQL:

```sql
USE car_rental_db;

-- Insert Cities
INSERT INTO cities (name, latitude, longitude) VALUES
('Chennai', 13.0827, 80.2707),
('Madurai', 9.9252, 78.1198),
('Trichy', 10.7905, 78.7047),
('Kanyakumari', 8.0883, 77.5385),
('Trivandrum', 8.5241, 76.9366);

-- Insert Vehicle Categories
INSERT INTO vehicle_categories (name, description) VALUES
('Mini', 'Compact cars perfect for city driving'),
('SUV', 'Spacious vehicles for family trips'),
('Luxury', 'Premium vehicles with top features'),
('Hatchback', 'Economical and fuel-efficient'),
('Sedan', 'Comfortable mid-size vehicles'),
('Electric', 'Eco-friendly electric vehicles');

-- Insert Sample Vehicles (Chennai)
INSERT INTO vehicles (make, model, year, registration_number, color, mileage, fuel_type, transmission, seating_capacity, daily_rate, weekly_rate, monthly_rate, status, city_id, category_id) VALUES
('Maruti', 'Swift', 2023, 'TN01AB1234', 'Red', 15000, 'Petrol', 'Manual', 5, 1500.00, 9000.00, 30000.00, 'AVAILABLE', 1, 4),
('Hyundai', 'Creta', 2023, 'TN01CD5678', 'White', 12000, 'Diesel', 'Automatic', 5, 2500.00, 15000.00, 50000.00, 'AVAILABLE', 1, 2),
('Tata', 'Nexon EV', 2024, 'TN01EF9012', 'Blue', 5000, 'Electric', 'Automatic', 5, 2000.00, 12000.00, 40000.00, 'AVAILABLE', 1, 6),
('Mercedes', 'E-Class', 2024, 'TN01GH3456', 'Black', 3000, 'Petrol', 'Automatic', 5, 5000.00, 30000.00, 100000.00, 'AVAILABLE', 1, 3);

-- Insert Sample Vehicles (Madurai)
INSERT INTO vehicles (make, model, year, registration_number, color, mileage, fuel_type, transmission, seating_capacity, daily_rate, weekly_rate, monthly_rate, status, city_id, category_id) VALUES
('Honda', 'City', 2023, 'TN58AB1234', 'Silver', 18000, 'Petrol', 'Manual', 5, 1800.00, 10800.00, 36000.00, 'AVAILABLE', 2, 5),
('Mahindra', 'Scorpio', 2023, 'TN58CD5678', 'Brown', 20000, 'Diesel', 'Manual', 7, 2200.00, 13200.00, 44000.00, 'AVAILABLE', 2, 2);
```

---

## 📋 PHASE 2: Customer Registration & Login Testing

### Test 1: Customer Registration
1. Go to http://localhost:3000/register
2. Select **Customer** radio button
3. Fill in the form:
   - First Name: `John`
   - Last Name: `Doe`
   - Email: `john.doe@test.com`
   - Phone: `9876543210`
   - Password: `Test@123`
   - Confirm Password: `Test@123`
4. Click **Register**
5. **Expected**: Redirect to login page
6. **Check Gmail**: Should receive welcome email at eslimoses2005@gmail.com

### Test 2: Customer Login
1. Go to http://localhost:3000/login
2. Enter:
   - Email: `john.doe@test.com`
   - Password: `Test@123`
3. Click **Login**
4. **Expected**: Redirect to customer dashboard
5. **Verify**: Header shows "Welcome, John"

---

## 📋 PHASE 3: Admin Registration & Login Testing

### Test 3: Admin Registration
1. Go to http://localhost:3000/register
2. Select **Admin** radio button
3. Fill in the form:
   - First Name: `Admin`
   - Last Name: `Chennai`
   - Email: `admin.chennai@test.com`
   - Phone: `9123456789`
   - Password: `Admin@123`
   - Confirm Password: `Admin@123`
4. Click **Register**
5. **Expected**: Redirect to login page

### Test 4: Admin Login
1. Go to http://localhost:3000/login
2. Enter:
   - Email: `admin.chennai@test.com`
   - Password: `Admin@123`
3. Click **Login**
4. **Expected**: Redirect to admin dashboard
5. **Verify**: Can see all vehicles and bookings

---

## 📋 PHASE 4: Customer Booking Flow

### Test 5: Browse & Filter Vehicles
1. Login as customer (john.doe@test.com)
2. Go to Dashboard
3. **Test Filters**:
   - Filter by City: Chennai
   - Filter by Category: SUV
   - **Expected**: See Hyundai Creta

### Test 6: Create Booking
1. Select a vehicle (e.g., Hyundai Creta)
2. Fill booking form:
   - Pickup Date: Tomorrow's date
   - Return Date: 3 days from tomorrow
   - Pickup Time: 10:00 AM
   - Return Time: 10:00 AM
   - Delivery Type: **Home Delivery**
   - Delivery Address: `123 Test Street, Chennai`
3. Click **Book Now**
4. **Expected**: 
   - Booking created
   - Redirect to payment page
   - **Check Gmail**: Booking confirmation email
   - **Check WhatsApp**: Booking notification to +919345458267

### Test 7: Advance Payment
1. On payment page, select **Pay Advance**
2. Enter payment details:
   - Payment Method: Credit Card
   - Transaction ID: `TXN123456`
3. Click **Pay**
4. **Expected**:
   - Payment recorded
   - **Check Gmail**: Payment confirmation
   - **Check WhatsApp**: Payment confirmation

---

## 📋 PHASE 5: Admin Operations

### Test 8: Confirm Booking (Admin)
1. Login as admin (admin.chennai@test.com)
2. Go to Bookings section
3. Find John Doe's booking
4. Click **Confirm Booking**
5. **Expected**: Booking status changes to CONFIRMED

### Test 9: Add New Vehicle (Admin)
1. Login as admin
2. Go to Vehicles section
3. Click **Add Vehicle**
4. Fill form:
   - Make: `Toyota`
   - Model: `Innova`
   - Year: `2024`
   - Registration: `TN01XY9999`
   - Color: `Grey`
   - Mileage: `0`
   - Fuel Type: `Diesel`
   - Transmission: `Manual`
   - Seating: `7`
   - Daily Rate: `2800`
   - Weekly Rate: `16800`
   - Monthly Rate: `56000`
   - City: `Chennai`
   - Category: `SUV`
5. Click **Add Vehicle**
6. **Expected**: Vehicle added to inventory

---

## 📋 PHASE 6: Rental Completion & Billing

### Test 10: Upload Rental Photos (Customer)
1. Login as customer
2. Go to **My Bookings**
3. Find active booking
4. Click **Upload Photos**
5. Upload 2-3 photos (interior/exterior)
6. **Expected**: Photos visible to both customer and admin

### Test 11: Complete Rental (Admin)
1. Login as admin
2. Go to active booking
3. Click **Complete Rental**
4. Enter:
   - Return Mileage: `12150` (150 km extra)
   - Extra Days: `0`
5. Click **Complete**
6. **Expected**:
   - Extra charges calculated
   - Bill generated
   - **Check Gmail**: Bill sent
   - **Check WhatsApp**: Bill notification

### Test 12: Final Payment & Refund
1. Customer pays rental amount + extra charges
2. **Expected**:
   - Advance amount refunded
   - Final bill marked as PAID
   - **Check Gmail**: Final receipt
   - **Check WhatsApp**: Payment confirmation

---

## 📋 PHASE 7: Early Booking Discount Test

### Test 13: Book 1 Month in Advance
1. Login as customer
2. Create booking for 35 days from now
3. **Expected**:
   - Advance fee = 1/3 of total rental cost
   - Pay only 1/3 now

### Test 14: Reminder System
1. Wait for 25 days (or manually adjust booking date in DB)
2. **Expected**: 
   - 10 days before rental, reminder sent
   - Email reminder
   - WhatsApp reminder

### Test 15: Cancellation with Fine
1. Customer doesn't pay remaining amount
2. Admin cancels booking
3. **Expected**:
   - Fine deducted from 1/3 advance
   - Balance refunded
   - **Check Gmail**: Cancellation notice

---

## 📋 PHASE 8: Notification Verification

### Gmail Notifications to Check:
1. ✅ Welcome email on registration
2. ✅ Booking confirmation
3. ✅ Payment confirmation (advance)
4. ✅ Booking reminder (10 days before)
5. ✅ Rental completion bill
6. ✅ Final payment receipt
7. ✅ Cancellation notice

### WhatsApp Notifications to Check:
**Note**: User must first join Twilio sandbox by sending:
`join <code>` to whatsapp:+14155238886

1. ✅ Booking confirmation
2. ✅ Payment confirmation
3. ✅ Reminder notification
4. ✅ Bill notification
5. ✅ Final receipt

---

## 📋 PHASE 9: Database Verification

Run these queries to verify data:

```sql
-- Check users
SELECT * FROM users;

-- Check bookings
SELECT b.*, u.first_name, u.last_name, v.make, v.model 
FROM bookings b
JOIN users u ON b.customer_id = u.id
JOIN vehicles v ON b.vehicle_id = v.id;

-- Check payments
SELECT p.*, b.id as booking_id 
FROM payments p
JOIN bookings b ON p.booking_id = b.id;

-- Check bills
SELECT * FROM bills;

-- Check notifications
SELECT * FROM notifications ORDER BY created_at DESC;
```

---

## 🐛 Common Issues & Solutions

### Issue 1: Backend not starting
**Solution**: Check if MySQL is running and database exists
```bash
mysql -u root -p
SHOW DATABASES;
```

### Issue 2: Frontend not connecting to backend
**Solution**: Verify .env file has correct API URL
```
VITE_API_URL=http://localhost:8080/api
```

### Issue 3: Email not sending
**Solution**: Verify Gmail app password in application.properties
```
spring.mail.username=eslimoses2005@gmail.com
spring.mail.password=lceslgfqoqjrlpsu
```

### Issue 4: WhatsApp not working
**Solution**: 
1. Join Twilio sandbox first
2. Verify Twilio credentials in application.properties

---

## ✅ Testing Checklist Summary

- [ ] Customer can register
- [ ] Customer can login
- [ ] Admin can register  
- [ ] Admin can login
- [ ] Customer can browse vehicles
- [ ] Customer can filter by city/category
- [ ] Customer can create booking
- [ ] Customer can pay advance
- [ ] Customer can upload photos
- [ ] Customer can view bookings
- [ ] Admin can view all bookings
- [ ] Admin can confirm bookings
- [ ] Admin can add vehicles
- [ ] Admin can complete rentals
- [ ] Extra charges calculated correctly
- [ ] Bills generated correctly
- [ ] Gmail notifications working
- [ ] WhatsApp notifications working
- [ ] Early booking discount working
- [ ] Reminder system working
- [ ] Cancellation with fine working
- [ ] Advance refund working

---

## 📧 Contact for Issues
If you encounter any issues during testing, check:
1. Browser console for frontend errors
2. Backend terminal for API errors
3. MySQL logs for database errors
