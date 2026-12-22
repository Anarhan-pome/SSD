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
    sql_path = os.path.join(BASE_DIR, 'database.sql')
    if os.path.exists(sql_path):
        with open(sql_path, 'r', encoding='utf-8') as f:
            conn.executescript(f.read())
    else:
        conn.executescript('''
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                category TEXT,
                price INTEGER NOT NULL,
                description TEXT,
                image_url TEXT
            );
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL
            );
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                product_id INTEGER,
                quantity INTEGER
            );
        ''')

    existing_cols = [row[1] for row in conn.execute('PRAGMA table_info(users)').fetchall()]
    for col in ['phone', 'address', 'avatar']:
        if col not in existing_cols:
            conn.execute(f"ALTER TABLE users ADD COLUMN {col} TEXT DEFAULT ''")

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
        return jsonify({'error': 'Enter name and email'}), 400

    conn = get_db()
    cursor = conn.cursor()
    existing = cursor.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
    if existing:
        conn.close()
        return jsonify({'error': 'Email already exists. Click Log In.'}), 400

    cursor.execute(
        'INSERT INTO users (username, email, phone, address, avatar) VALUES (?, ?, ?, ?, ?)',
        (username, email, phone, address, avatar)
    )
    user_id = cursor.lastrowid
    conn.commit()
    user = cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()
    return jsonify({'message': 'Account created!', 'user': dict(user)})

@app.route('/api/login', methods=['POST'])
def login_user():
    data = request.get_json()
    email = (data.get('email') or '').strip().lower()
    if not email:
        return jsonify({'error': 'Enter email to log in'}), 400

    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
    conn.close()
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({'message': f'Welcome back, {user["username"]}!', 'user': dict(user)})

@app.route('/api/user/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.get_json()
    username = (data.get('username') or '').strip()
    email = (data.get('email') or '').strip().lower()
    phone = (data.get('phone') or '').strip()
    address = (data.get('address') or '').strip()
    avatar = data.get('avatar') or ''

    if not username or not email:
        return jsonify({'error': 'Name and email are required'}), 400

    conn = get_db()
    cursor = conn.cursor()
    dup = cursor.execute('SELECT id FROM users WHERE email = ? AND id != ?', (email, user_id)).fetchone()
    if dup:
        conn.close()
        return jsonify({'error': 'Email already used by another account'}), 400

    cursor.execute(
        'UPDATE users SET username=?, email=?, phone=?, address=?, avatar=? WHERE id=?',
        (username, email, phone, address, avatar, user_id)
    )
    conn.commit()
    user = cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()
    return jsonify({'message': 'Profile updated!', 'user': dict(user)})

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json()
    user_id = data.get('user_id') or 1
    items = data.get('items', [])
    if not items:
        return jsonify({'error': 'Cart is empty'}), 400

    conn = get_db()
    for item in items:
        conn.execute(
            'INSERT INTO orders (user_id, product_id, quantity) VALUES (?, ?, ?)',
            (user_id, item['id'], item.get('quantity', 1))
        )
    conn.commit()
    conn.close()
    return jsonify({'message': 'Order placed!'})

@app.route('/api/orders/<int:user_id>', methods=['GET'])
def get_user_orders(user_id):
    conn = get_db()
    orders = conn.execute('''
        SELECT orders.id, products.name, products.price, orders.quantity,
               (products.price * orders.quantity) AS total
        FROM orders JOIN products ON orders.product_id = products.id
        WHERE orders.user_id = ?
    ''', (user_id,)).fetchall()
    conn.close()
    return jsonify([dict(row) for row in orders])

if __name__ == '__main__':
    init_db()
    app.run(host='0.0.0.0', port=5000, debug=True)
