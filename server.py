import sqlite3
import os
from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder='.', static_url_path='')

def init_db():
    if not os.path.exists('shop.db'):
        conn = sqlite3.connect('shop.db')
        with open('database.sql', 'r', encoding='utf-8') as f:
            conn.executescript(f.read())
        conn.commit()
        conn.close()

@app.route('/')
def home():
    return send_from_directory('.', 'index.html')

@app.route('/register')
def register_page():
    return send_from_directory('.', 'register.html')

@app.route('/profile')
def profile_page():
    return send_from_directory('.', 'profile.html')

@app.route('/api/products', methods=['GET'])
def get_products():
    conn = sqlite3.connect('shop.db')
    conn.row_factory = sqlite3.Row
    products = conn.execute('SELECT * FROM products').fetchall()
    conn.close()
    return jsonify([dict(row) for row in products])

@app.route('/api/register', methods=['POST'])
def register_user():
    data = request.json
    conn = sqlite3.connect('shop.db')
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO users (username, email) VALUES (?, ?)',
        (data['username'], data['email'])
    )
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return jsonify({
        'message': 'Account created! Welcome to ArtShop.',
        'user_id': user_id,
        'username': data['username'],
        'email': data['email']
    })

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.json
    user_id = data.get('user_id', 1)
    items = data.get('items', [])
    conn = sqlite3.connect('shop.db')
    for item in items:
        conn.execute(
            'INSERT INTO orders (user_id, product_id, quantity) VALUES (?, ?, ?)',
            (user_id, item['id'], item['quantity'])
        )
    conn.commit()
    conn.close()
    return jsonify({'message': 'Order placed! Check My Profile to see it.'})

@app.route('/api/orders/<int:user_id>', methods=['GET'])
def get_user_orders(user_id):
    conn = sqlite3.connect('shop.db')
    conn.row_factory = sqlite3.Row
    orders = conn.execute('''
        SELECT orders.id, products.name, products.image_url, products.price, orders.quantity, (products.price * orders.quantity) AS total
        FROM orders
        JOIN products ON orders.product_id = products.id
        WHERE orders.user_id = ?
    ''', (user_id,)).fetchall()
    conn.close()
    return jsonify([dict(row) for row in orders])

if __name__ == '__main__':
    init_db()
    app.run(debug=True)
