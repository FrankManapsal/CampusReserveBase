CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name TEXT NOT NULL,
    price REAL,
    date_added DATE DEFAULT CURRENT_DATE,
    category TEXT NOT NULL,
    image BLOB,
    stock INTEGER DEFAULT 1
)

CREATE TABLE orders (
    order_id INTEGER PRIMARY KEY AUTOINCREMENT, 
    user_name TEXT NOT NULL,
    student_number TEXT NOT NULL,
    pickup_date DATE NOT NULL,
    item_id INTEGER,
    quantity INTEGER DEFAULT 1,
    status TEXT DEFAULT 'pending',

    FOREIGN KEY (item_id) REFERENCES products (id)
);

SELECT * FROM products;
SELECT * FROM orders;

DELETE FROM orders;

SELECT 
    o.order_id, o.user_name, o.student_number, o.pickup_date, o.status,
    oi.quantity, p.item_name, p.price, p.category, oi.item_id
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.item_id = p.id
ORDER BY o.order_id DESC;