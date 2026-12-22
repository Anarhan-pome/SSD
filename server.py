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
                quantity INTEGER,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (product_id) REFERENCES products(id)
            );
        ''')
    conn.commit()
    conn.close()

# --- Страницы сайта ---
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

# --- API маршруты ---
@app.route('/api/products', methods=['GET'])
def get_products():
    conn = get_db()
    products = conn.execute('SELECT * FROM products').fetchall()
    conn.close()
    return jsonify([dict(row) for row in products])

@app.route('/api/register', methods=['POST'])
def register_user():
    data = request.get_json()
    if not data or not data.get('username') or not data.get('email'):
        return jsonify({'error': 'Please enter both name and email'}), 400

    username = data['username'].strip()
    email = data['email'].strip().lower()

    conn = get_db()
    cursor = conn.cursor()
    # Если такой email уже есть — входим в существующий профиль
    existing = cursor.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
    if existing:
        conn.close()
        return jsonify({
            'message': f'Welcome back, {existing["username"]}!',
            'user_id': existing['id'],
            'username': existing['username'],
            'email': existing['email']
        })

    cursor.execute(
        'INSERT INTO users (username, email) VALUES (?, ?)',
        (username, email)
    )
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return jsonify({
        'message': 'Account created! Welcome to ArtShop.',
        'user_id': user_id,
        'username': username,
        'email': email
    })

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json()
    user_id = data.get('user_id')
    items = data.get('items', [])

    if not user_id:
        return jsonify({'error': 'Please register first before placing an order!'}), 401
    if not items:
        return jsonify({'error': 'Your cart is empty!'}), 400

    conn = get_db()
    for item in items:
        conn.execute(
            'INSERT INTO orders (user_id, product_id, quantity) VALUES (?, ?, ?)',
            (user_id, item['id'], item.get('quantity', 1))
        )
    conn.commit()
    conn.close()
    return jsonify({'message': 'Order placed! Check My Profile to see it.'})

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

