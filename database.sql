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
('Miniature Wooden Villa', 'House Models', 4200, 'Handcrafted two-story wooden house model with warm interior LED lighting and tiny furniture.', 'https://unsplash.com'),
('Tiny Velvet & Oak Armchair', 'Miniature Furniture', 1350, 'Aesthetic 1:12 scale handmade armchair crafted from natural oak wood and soft linen fabric.', 'https://unsplash.com'),
('Architectural Kraft Cardboard Set', 'Special Cardboards', 680, 'Pack of 12 dense 2mm textured craft and ivory modeling boards for sturdy miniature walls.', 'https://unsplash.com'),
('Crystal Clear Precision Glue', 'Craft Supplies', 450, 'Fast-drying invisible modeling adhesive with a fine metal tip for wood, paper, and fabrics.', 'https://unsplash.com'),
('Botanical Pressed Flower Frame', 'Handworks & Souvenirs', 1900, 'Handmade brass and glass wall frame preserving real dried wildflowers and eucalyptus leaves.', 'https://unsplash.com'),
('Miniature Ceramic Vase Trio', 'Souvenirs', 980, 'Set of three tiny hand-molded and painted terracotta & cream vases for dioramas or shelf decor.', 'https://unsplash.com'),
('Cozy Greenhouse Diorama Kit', 'House Models', 4600, 'Complete DIY miniature glasshouse kit with tiny terracotta pots, wooden shelves, and tools.', 'https://unsplash.com'),
('Precision Craft Knife & Mat Kit', 'Craft Supplies', 1150, 'Self-healing cutting mat paired with an ergonomic precision scalpel for clean architectural cuts.', 'https://unsplash.com');
