CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    description TEXT,
    image_url TEXT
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

INSERT INTO products (name, category, price, description, image_url) VALUES
('Aesthetic Wooden Villa Model', 'Models', 3800, 'Handmade miniature wooden house kit with warm LED lights', 'https://unsplash.com'),
('Miniature Cozy Armchair', 'Furniture', 1200, 'Handcrafted tiny linen & oak armchair for architectural dioramas', 'https://unsplash.com'),
('Architectural Craft Cardboard Pack', 'Special Cardboards', 650, '10 sheets of dense 2mm kraft & white modeling cardboard', 'https://unsplash.com'),
('Crystal Clear Craft Glue (100ml)', 'Glue & Tools', 420, 'Fast-drying invisible precision glue for wood, paper, and miniatures', 'https://unsplash.com'),
('Botanical Pressed Flower Frame', 'Handworks & Souvenirs', 1950, 'Aesthetic handmade glass & brass wall souvenir with dried wildflowers', 'https://unsplash.com'),
('Precision Craft Knife & Mat Set', 'Handwork Supplies', 1100, 'Self-healing cutting mat with fine scalpel blades for detailed models', 'https://unsplash.com'),
('Cozy Greenhouse Diorama Kit', 'Models', 4200, 'DIY miniature glasshouse model with tiny clay pots and wooden shelves', 'https://unsplash.com'),
('Handmade Ceramic Miniature Vase Set', 'Souvenirs', 950, 'Set of 3 tiny hand-painted aesthetic vases for shelf decor or dollhouses', 'https://unsplash.com');
