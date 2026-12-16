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
    conn.execute(
        'INSERT INTO users (username, email) VALUES (?, ?)',
        (data['username'], data['email'])
    )
    conn.commit()
    conn.close()
    return jsonify({'message': 'Registration successful!'})

if __name__ == '__main__':
    init_db()
    app.run(debug=True)
