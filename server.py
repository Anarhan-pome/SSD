import sqlite3
import os
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'shop.db')

app = Flask(__name__, static_folder=BASE_DIR, static_url_path='')


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.executescript('''
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price INTEGER NOT NULL,
            description TEXT,
            image_url TEXT
        );
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT DEFAULT '',
            address TEXT DEFAULT '',
            avatar TEXT DEFAULT ''
        );
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 1,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
        );
    ''')

    count = conn.execute('SELECT COUNT(*) FROM products').fetchone()[0]
    if count == 0:
        conn.executemany(
            'INSERT INTO products (name, price, description, image_url) VALUES (?, ?, ?, ?)',
            [
                ('Miniature Ceramic Vase', 25, 'Handmade ceramic miniature for decor', ''),
                ('Wooden Craft Box', 40, 'Eco-friendly carved wooden storage box', ''),
                ('Special Modeling Cardboard Set', 15, 'High-density cardboard sheets for models', '')
            ]
        )

    conn.commit()
    conn.close()


@app.route('/')
@app.route('/index.html')
def home():
    return send_from_directory(BASE_DIR, 'index.html')


@app.route('/register')
@app.route('/register.html')
def register_page():
    return send_from_directory(BASE_DIR, 'register.html')


@app.route('/profile')
@app.route('/profile.html')
def profile_page():
    return send_from_directory(BASE_DIR, 'profile.html')


@app.route('/api/products', methods=['GET'])
def get_products():
    conn = get_db()
    products = conn.execute('SELECT * FROM products').fetchall()
    conn.close()
    return jsonify([dict(row) for row in products])


@app.route('/api/register', methods=['POST'])
def register_user():
    data = request.get_json()
    username = (data.get('username') or '').strip()
    email = (data.get('email') or '').strip().lower()
    phone = (data.get('phone') or '').strip()
    address = (data.get('address') or '').strip()
    avatar = data.get('avatar') or ''

    if not username or not email:
        return jsonify({'error': 'Введите имя и email'}), 400

    conn = get_db()
    cursor = conn.cursor()
    try:
        existing = cursor.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
        if existing:
            return jsonify({'error': 'Аккаунт с таким email уже есть. Нажмите Log In.'}), 400

        cursor.execute(
            'INSERT INTO users (username, email, phone, address, avatar) VALUES (?, ?, ?, ?, ?)',
            (username, email, phone, address, avatar)
        )
        user_id = cursor.lastrowid
        conn.commit()

        user = cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
        return jsonify({'message': 'Аккаунт создан!', 'user': dict(user)})
    finally:
        conn.close()


@app.route('/api/login', methods=['POST'])
def login_user():
    data = request.get_json()
    email = (data.get('email') or '').strip().lower()

    if not email:
        return jsonify({'error': 'Введите email для входа'}), 400

    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
    conn.close()

    if not user:
        return jsonify({'error': 'Пользователь с таким email не найден'}), 404

    return jsonify({'message': f'С возвращением, {user["username"]}!', 'user': dict(user)})


@app.route('/api/user/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.get_json()
    username = (data.get('username') or '').strip()
    email = (data.get('email') or '').strip().lower()
    phone = (data.get('phone') or '').strip()
    address = (data.get('address') or '').strip()
    avatar = data.get('avatar') or ''

    if not username or not email:
        return jsonify({'error': 'Имя и email обязательны'}), 400

    conn = get_db()
    cursor = conn.cursor()
    try:
        duplicate = cursor.execute(
            'SELECT id FROM users WHERE email = ? AND id != ?',
            (email, user_id)
        ).fetchone()
        if duplicate:
            return jsonify({'error': 'Этот email уже занят другим аккаунтом'}), 400

        cursor.execute(
            '''UPDATE users
               SET username = ?, email = ?, phone = ?, address = ?, avatar = ?
               WHERE id = ?''',
            (username, email, phone, address, avatar, user_id)
        )
        conn.commit()
        user = cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
        return jsonify({'message': 'Изменения сохранены!', 'user': dict(user)})
    finally:
        conn.close()


@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json()
    user_id = data.get('user_id', 1)
    items = data.get('items', [])

    if not items:
        return jsonify({'error': 'Корзина пуста!'}), 400

    conn = get_db()
    for item in items:
        conn.execute(
            'INSERT INTO orders (user_id, product_id, quantity) VALUES (?, ?, ?)',
            (user_id, item['id'], item.get('quantity', 1))
        )
    conn.commit()
    conn.close()
    return jsonify({'message': 'Заказ оформлен!'})


@app.route('/api/orders/<int:user_id>', methods=['GET'])
def get_user_orders(user_id):
    conn = get_db()
    orders = conn.execute('''
        SELECT orders.id, products.name, products.price, orders.quantity,
               (products.price * orders.quantity) AS total
        FROM orders
        JOIN products ON orders.product_id = products.id
        WHERE orders.user_id = ?
    ''', (user_id,)).fetchall()
    conn.close()
    return jsonify([dict(row) for row in orders])


if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)
