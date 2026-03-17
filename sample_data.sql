-- Insert 5 Cities
INSERT INTO cities (name, latitude, longitude, created_at) VALUES
('Chennai', 13.0827, 80.2707, NOW()),
('Madurai', 9.9252, 78.1198, NOW()),
('Trichy', 10.7905, 78.7047, NOW()),
('Kanyakumari', 8.0883, 77.5385, NOW()),
('Trivandrum', 8.5241, 76.9366, NOW());

-- Insert 6 Vehicle Categories
INSERT INTO vehicle_categories (name, description, created_at) VALUES
('Mini', 'Compact cars perfect for city driving', NOW()),
('SUV', 'Spacious SUVs for family trips', NOW()),
('Luxury', 'Premium luxury vehicles', NOW()),
('Hatchback', 'Economical hatchback cars', NOW()),
('Sedan', 'Comfortable sedan cars', NOW()),
('Electric', 'Eco-friendly electric vehicles', NOW());

-- Insert Sample Vehicles (at least 2 per city, various categories)
INSERT INTO vehicles (make, model, year, registration_number, color, mileage, fuel_type, transmission, seating_capacity, daily_rate, weekly_rate, monthly_rate, status, city_id, category_id, created_at) VALUES
-- Chennai vehicles
('Maruti', 'Swift', 2023, 'TN01AB1234', 'White', 15000, 'Petrol', 'Manual', 5, 1500.00, 9000.00, 35000.00, 'AVAILABLE', 1, 4, NOW()),
('Hyundai', 'Creta', 2024, 'TN01CD5678', 'Blue', 8000, 'Diesel', 'Automatic', 5, 3500.00, 21000.00, 80000.00, 'AVAILABLE', 1, 2, NOW()),
('Mercedes', 'E-Class', 2023, 'TN01EF9012', 'Black', 5000, 'Petrol', 'Automatic', 5, 8000.00, 50000.00, 180000.00, 'AVAILABLE', 1, 3, NOW()),
('Tata', 'Nexon EV', 2024, 'TN01GH3456', 'Green', 3000, 'Electric', 'Automatic', 5, 2500.00, 15000.00, 55000.00, 'AVAILABLE', 1, 6, NOW()),
('Honda', 'City', 2023, 'TN01IJ7890', 'Silver', 12000, 'Petrol', 'CVT', 5, 2200.00, 13000.00, 50000.00, 'AVAILABLE', 1, 5, NOW()),

-- Madurai vehicles
('Maruti', 'Alto', 2023, 'TN02AB1234', 'Red', 20000, 'Petrol', 'Manual', 4, 800.00, 5000.00, 18000.00, 'AVAILABLE', 2, 1, NOW()),
('Toyota', 'Fortuner', 2024, 'TN02CD5678', 'White', 6000, 'Diesel', 'Automatic', 7, 5500.00, 35000.00, 130000.00, 'AVAILABLE', 2, 2, NOW()),
('Hyundai', 'i20', 2023, 'TN02EF9012', 'Blue', 18000, 'Petrol', 'Manual', 5, 1200.00, 7500.00, 28000.00, 'AVAILABLE', 2, 4, NOW()),

-- Trichy vehicles
('Kia', 'Seltos', 2024, 'TN03AB1234', 'Orange', 10000, 'Petrol', 'Automatic', 5, 3000.00, 18000.00, 70000.00, 'AVAILABLE', 3, 2, NOW()),
('Maruti', 'Dzire', 2023, 'TN03CD5678', 'White', 25000, 'Petrol', 'Manual', 5, 1800.00, 11000.00, 42000.00, 'AVAILABLE', 3, 5, NOW()),
('BMW', '3 Series', 2023, 'TN03EF9012', 'Black', 4000, 'Petrol', 'Automatic', 5, 7500.00, 45000.00, 170000.00, 'AVAILABLE', 3, 3, NOW()),

-- Kanyakumari vehicles
('Tata', 'Tiago', 2023, 'TN04AB1234', 'Yellow', 22000, 'Petrol', 'Manual', 5, 900.00, 5500.00, 20000.00, 'AVAILABLE', 4, 4, NOW()),
('Mahindra', 'XUV700', 2024, 'TN04CD5678', 'Red', 7000, 'Diesel', 'Automatic', 7, 4500.00, 28000.00, 105000.00, 'AVAILABLE', 4, 2, NOW()),
('MG', 'ZS EV', 2024, 'TN04EF9012', 'White', 2000, 'Electric', 'Automatic', 5, 3000.00, 18000.00, 68000.00, 'AVAILABLE', 4, 6, NOW()),

-- Trivandrum vehicles
('Volkswagen', 'Polo', 2023, 'KL01AB1234', 'Grey', 16000, 'Petrol', 'Manual', 5, 1400.00, 8500.00, 32000.00, 'AVAILABLE', 5, 4, NOW()),
('Audi', 'A4', 2023, 'KL01CD5678', 'White', 3000, 'Petrol', 'Automatic', 5, 9000.00, 55000.00, 200000.00, 'AVAILABLE', 5, 3, NOW()),
('Hyundai', 'Venue', 2024, 'KL01EF9012', 'Blue', 9000, 'Diesel', 'Manual', 5, 2800.00, 17000.00, 65000.00, 'AVAILABLE', 5, 2, NOW()),
('Tata', 'Punch', 2024, 'KL01GH3456', 'Orange', 5000, 'Petrol', 'Manual', 5, 1100.00, 6500.00, 25000.00, 'AVAILABLE', 5, 1, NOW());
