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
('Miniature Wooden Villa', 'House Models', 4200, 'Handcrafted two-story wooden house model with warm LED lights.', 'images/Villa.png.jpg'),
('Tiny Velvet & Oak Sofa', 'Miniature Furniture', 1350, 'Aesthetic 1:12 scale handmade sofa crafted from natural oak and soft fabric.', 'images/Sofa.png.jpg'),
('Architectural Kraft Cardboard', 'Special Cardboards', 680, 'Pack of 12 dense 2mm textured craft modeling boards for miniature walls.', 'images/Cardboard.png.jpg'),
('Crystal Clear Precision Glue', 'Craft Supplies', 450, 'Fast-drying invisible modeling adhesive with a fine metal tip.', 'images/Glue.png.jpg'),
('Botanical Pressed Flower Frame', 'Handworks & Souvenirs', 1900, 'Handmade brass and glass wall frame with dried wildflowers.', 'images/Flower.png.jpg'),
('Miniature Ceramic Vase Trio', 'Souvenirs', 980, 'Set of three tiny hand-molded terracotta and cream vases for shelf decor.', 'images/Vase.png.jpg'),
('Cozy Greenhouse Diorama Kit', 'House Models', 4600, 'Complete DIY miniature glasshouse kit with tiny clay pots and wooden shelves.', 'images/Greenhouse.png.jpg'),
('Precision Craft Knife & Mat', 'Craft Supplies', 1150, 'Self-healing cutting mat paired with a precision scalpel.', 'images/Knife.png.jpg');
