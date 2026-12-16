CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    email TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    product_id INTEGER,
    quantity INTEGER
);

INSERT INTO products (name, price, description) VALUES
('Wireless Headphones', 4500, 'Noise-canceling over-ear Bluetooth headphones'),
('Mechanical Keyboard', 5200, 'RGB backlit compact gaming keyboard'),
('Smart Watch', 6800, 'Fitness tracker with heart rate monitor'),
('USB-C Power Bank', 2300, '20000mAh fast charging portable battery'),
('Laptop Stand', 1500, 'Adjustable aluminum ergonomic desk stand'),
('Wireless Mouse', 1800, 'Silent rechargeable ergonomic mouse');
