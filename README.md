# [ArtShop] – My Online Shop

Student code: [Anarkhan]     My shop sells: [handworks/suveniers/furniture/thing needed to handworkings/glue/special cardboards/models]

## 1. My files

| File | Part | What it does |
| :--- | :--- | :--- |
| `index.html` | Frontend | Shows the main page structure and product cards to the user. |
| `css/style.css` | Frontend | Styles the page layout, colors, and product cards. |
| `js/shop-api.js` | Frontend | Fetches product data from the backend API and displays it on the page. |
| `register.html` | Frontend | Displays the registration form for a new user. |
| `server.py` | Backend | Runs the web server, handles API requests, and connects to the database. |
| `database.sql` | Database | Contains SQL commands to create tables and insert initial data. |
| `shop.db` | Database | Stores all shop data (products, users, and orders) in SQLite format. |

## 2. Diagram

*(Сделай схему на excalidraw.com: 3 блока — Frontend (`index.html`, `shop-api.js`), Backend (`server.py`), Database (`shop.db`) и 4 стрелки между ними, сохрани скриншот как `images/diagram.png`)*

![Diagram](https://excalidraw.com/#json=bJRt09BfdcYAuIgAF8KdK,y54Y4VmzqIZ1SIBzyZZuog)

**My diagram in words:**
1. **Request:** The Frontend (`index.html` + `shop-api.js`) sends an HTTP request (like `/api/products`) to the Backend (`server.py`).
2. **SQL query:** The Backend sends an SQL query (`SELECT * FROM products`) to the Database (`shop.db`).
3. **Rows:** The Database finds the data and returns the table rows back to the Backend.
4. **Response:** The Backend converts the rows into JSON format and sends a response back to the Frontend to show on the screen.

## 3. Database

*(Вставь этот код на сайте dbdiagram.io, сделай скриншот и сохрани как `images/database.png`)*:

```dbml
Table products {
  id integer [primary key]
  name text
  price integer
  description text
}

Table users {
  id integer [primary key]
  username text
  email text
}

Table orders {
  id integer [primary key]
  user_id integer [ref: > users.id]
  product_id integer [ref: > products.id]
  quantity integer
}
```

![Database](https://dbdiagram.io/d/6b20bfcc772b8213811e3a87)

1. **What does each table store?**
   * `products` stores information about the items for sale (name, price, description).
   * `users` stores customer account details (username, email).
   * `orders` stores purchase records (which user bought which product and how many).

2. **What is a primary key? Example from your tables.**
   A primary key is a unique identification number for every single row in a table so they never get mixed up. Example: `id` in the `products` table (Product 1 has `id = 1`, Product 2 has `id = 2`).

3. **How does the table `orders` connect `users` and `products`?**
   It uses foreign keys (`user_id` and `product_id`). `user_id` points to `users.id` (who bought it), and `product_id` points to `products.id` (what was bought).

## 4. SQL queries

| Task | SQL query |
| :--- | :--- |
| Show all products | `SELECT * FROM products;` |
| Show products cheaper than 1000 | `SELECT * FROM products WHERE price < 1000;` |
| Show products from cheap to expensive | `SELECT * FROM products ORDER BY price ASC;` |
| Add a new user | `INSERT INTO users (username, email) VALUES ('Anna', 'anna@example.com');` |
| Show all orders of user 1 | `SELECT * FROM orders WHERE user_id = 1;` |

## 5. In my words

1. **What does the frontend of my shop do?**
   The frontend is the visual part that the customer sees and clicks on in the browser. It shows the design, buttons, and product cards, and asks the backend for data.

2. **What does the backend of my shop do?**
   The backend (`server.py`) works behind the scenes. It receives requests from the webpage, talks to the database using SQL, and sends the requested data back to the frontend via an API.

3. **Why does my shop need a database?**
   A database (`shop.db`) saves all information permanently. Without it, all products, users, and orders would disappear every time the server restarts or the page reloads.

4. **What happens when a user clicks "Register"? Write the steps.**
   1. The user fills in their name/email on `register.html` and clicks "Register".
   2. The frontend sends a request with this user data to the backend (`server.py`).
   3. The backend runs an `INSERT INTO users` SQL query to save the new user in `shop.db`.
   4. The database saves the new row and confirms it to the backend.
   5. The backend sends a success response back to the page.

5. **What was the most difficult part? How did I solve it?**
   The most difficult part was connecting all parts together (setting up the folder structure `templates` and `static`, running Python in the terminal, and syncing files with GitHub). I solved it by organizing the folders step by step, testing the local Flask server, and committing my changes cleanly.
