import sqlite3
from flask import Flask, jsonify, render_template

app = Flask(__name__)

# 1. Инициализация базы данных и добавление тестовых товаров
def init_db():
    conn = sqlite3.connect('shop.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            price REAL NOT NULL,
            description TEXT,
            image_url TEXT
        )
    ''')
    # Добавляем заглушки, если таблица пустая
    cursor.execute('SELECT COUNT(*) FROM products')
    if cursor.fetchone()[0] == 0:
        cursor.executemany(
            'INSERT INTO products (title, price, description, image_url) VALUES (?, ?, ?, ?)',
            [
                ('Товар 1', 1000, 'Описание заглушка 1', ''),
                ('Товар 2', 2500, 'Описание заглушка 2', ''),
                ('Товар 3', 500, 'Описание заглушка 3', '')
            ]
        )
    conn.commit()
    conn.close()

# 2. Маршрут для главной страницы (Frontend)
@app.route('/')
def index():
    return render_template('index.html')

# 3. API для получения списка товаров из БД (Backend -> Frontend)
@app.route('/api/products')
def get_products():
    conn = sqlite3.connect('shop.db')
    conn.row_factory = sqlite3.Row
    products = conn.execute('SELECT * FROM products').fetchall()
    conn.close()
    return jsonify([dict(row) for row in products])

if __name__ == '__main__':
    init_db()
    app.run(debug=True)
