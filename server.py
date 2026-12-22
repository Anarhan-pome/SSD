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
                email TEXT UNIQUE NOT NULL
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
    if not data or not data.get('username') or not data.get('email'):
        return jsonify({'error': 'Пожалуйста, заполните имя и email'}), 400

    username = data['username'].strip()
    email = data['email'].strip().lower()

    conn = get_db()
    cursor = conn.cursor()

    try:
        existing = cursor.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
        if existing:
            return jsonify({
                'message': f'С возвращением, {existing["username"]}!',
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

        return jsonify({
            'message': 'Аккаунт создан! Добро пожаловать в ArtShop.',
            'user_id': user_id,
            'username': username,
            'email': email
        })
    except Exception as e:
        return jsonify({'error': f'Ошибка сервера: {str(e)}'}), 500
    finally:
        conn.close()


@app.route('/api/user/<int:user_id>', methods=['GET'])
def get_user(user_id):
    conn = get_db()
    user = conn.execute(
        'SELECT id, username, email FROM users WHERE id = ?',
        (user_id,)
    ).fetchone()
    conn.close()

    if not user:
        return jsonify({'error': 'Пользователь не найден'}), 404

    return jsonify(dict(user))


@app.route('/api/user/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.get_json()
    if not data or not data.get('username') or not data.get('email'):
        return jsonify({'error': 'Имя и email не могут быть пустыми'}), 400

    username = data['username'].strip()
    email = data['email'].strip().lower()

    conn = get_db()
    cursor = conn.cursor()

    try:
        user = cursor.execute('SELECT id FROM users WHERE id = ?', (user_id,)).fetchone()
        if not user:
            return jsonify({'error': 'Пользователь не найден'}), 404

        duplicate = cursor.execute(
            'SELECT id FROM users WHERE email = ? AND id != ?',
            (email, user_id)
        ).fetchone()
        if duplicate:
            return jsonify({'error': 'Этот email уже занят другим пользователем'}), 400

        cursor.execute(
            'UPDATE users SET username = ?, email = ? WHERE id = ?',
            (username, email, user_id)
        )
        conn.commit()

        return jsonify({
            'message': 'Профиль успешно обновлён!',
            'user_id': user_id,
            'username': username,
            'email': email
        })
    except Exception as e:
        return jsonify({'error': f'Ошибка обновления: {str(e)}'}), 500
    finally:
        conn.close()


@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json()
    user_id = data.get('user_id')
    items = data.get('items', [])

    if not user_id:
        return jsonify({'error': 'Сначала зарегистрируйтесь или войдите в профиль!'}), 401
    if not items:
        return jsonify({'error': 'Корзина пуста!'}), 400

    conn = get_db()
    try:
        for item in items:
            conn.execute(
                'INSERT INTO orders (user_id, product_id, quantity) VALUES (?, ?, ?)',
                (user_id, item['id'], item.get('quantity', 1))
            )
        conn.commit()
        return jsonify({'message': 'Заказ оформлен! Посмотрите его в разделе My Profile.'})
    except Exception as e:
        return jsonify({'error': f'Ошибка при создании заказа: {str(e)}'}), 500
    finally:
        conn.close()


@app.route('/api/orders/<int:user_id>', methods=['GET'])
def get_user_orders(user_id):
    conn = get_db()
    orders = conn.execute('''
        SELECT orders.id,
               products.name,
               products.price,
               orders.quantity,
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
