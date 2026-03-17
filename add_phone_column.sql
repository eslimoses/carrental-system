-- Add phone column to users table
ALTER TABLE users ADD COLUMN phone VARCHAR(20) AFTER last_name;

-- Insert Admin User with phone
INSERT INTO users (email, password, first_name, last_name, phone, role, is_active, created_at, updated_at)
VALUES (
    'eslimoses2005@gmail.com',
    '$2a$10$5ddQJV7koXGMjd9Wr4xEOCuo3QLq.DcHZQAth6WSSFX57m8b/hqK',
    'Esli',
    'Moses',
    '+919345458267',
    'ADMIN',
    true,
    NOW(),
    NOW()
);

-- Insert Customer User with phone
INSERT INTO users (email, password, first_name, last_name, phone, role, is_active, created_at, updated_at)
VALUES (
    'divyadharshini508205@gmail.com',
    '$2a$10$mIAh08e5.4CYWxC5u2fFuHJDKkO3dE1lhjj4XtGPbqvAe/RLrqfe',
    'Divya',
    'Dharshini',
    '+916383918563',
    'CUSTOMER',
    true,
    NOW(),
    NOW()
);
