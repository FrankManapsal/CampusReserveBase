import express from 'express';
import cors from 'cors';
import { db, setupDatabase } from './databaseSetup.js'; 

const app = express();

app.use(cors());
app.use(express.json()); 

// Initialize tables
setupDatabase();

// --- GLOBAL STATE (for simplicity, only used for cart IDs) ---
let ids = new Set(); 

// --- PUBLIC ROUTES ---

// Public list of all products
app.get('/', (req, res) => {
  try {
    // .prepare() gets the statement ready, .all() executes it and returns an array
    const rows = db.prepare(`SELECT * FROM products`).all();
    res.send(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/admin/orders', (req, res) => {
    try {
        const { status } = req.query;
        let whereClause = '';
        const params = [];
        
        if (status && status !== 'All') {
            whereClause = 'AND o.status = ?';
            params.push(status);
        }

        const query = `
            SELECT 
                o.order_id, o.user_name, o.student_number, o.pickup_date, o.status, o.quantity,
                p.item_name, p.price, p.category, o.item_id
            FROM orders o
            LEFT JOIN products p ON o.item_id = p.id
            WHERE 1=1 ${whereClause}
            ORDER BY o.pickup_date DESC, o.student_number ASC;
        `;
        
        // spread (...params) is used if params is an array, 
        // or you can pass the array directly to .all(params) in better-sqlite3
        const rows = db.prepare(query).all(params);

        // Group rows based on Student Number + Pickup Date
        const groupedOrders = rows.reduce((acc, row) => {
            const groupKey = `${row.student_number}_${row.pickup_date}`;

            if (!acc[groupKey]) {
                acc[groupKey] = {
                    order_id: row.order_id, 
                    user_name: row.user_name,
                    student_number: row.student_number,
                    pickup_date: row.pickup_date,
                    status: row.status,
                    items: []
                };
            }
            
            if (row.item_id) {
                acc[groupKey].items.push({
                    db_row_id: row.order_id,
                    item_name: row.item_name || "Unknown Product",
                    price: row.price || 0,
                    quantity: row.quantity,
                    category: row.category
                });
            }
            return acc;
        }, {});

        res.send(Object.values(groupedOrders));

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add item ID to the current user's session cart
app.post('/cart', (req, res) => {
  if (req.body.id) {
      ids.add(req.body.id);
      console.log('Current Cart IDs:', ids);
      return res.status(200).json({ message: 'Item added.' });
  }
  res.status(400).json({ error: 'Missing item ID.' });
});

// Retrieve products currently in the cart
app.get('/cart', (req, res) => {
  try {
      const item_id_array = [...ids];
      
      if (item_id_array.length === 0) {
          return res.send([]);
      }
      
      // Use secure parameter binding with IN clause
      const placeholders = item_id_array.map(() => '?').join(', ');
      
      // .all() accepts variadic arguments, so we spread the array
      const rows = db.prepare(`SELECT * FROM products WHERE id IN (${placeholders});`).all(...item_id_array);
      
      res.send(rows);
  } catch (err) {
      res.status(500).json({ error: err.message });
  }
});

// Dynamic filtering route
app.get('/:category/:search?', (req, res) => {
  try {
      const category = req.params.category;
      const search = req.params.search || '';
      
      const rows = db.prepare(`
          SELECT * FROM products
          WHERE category = ? 
          AND item_name LIKE ?;
      `).all(category, `%${search}%`);
      
      res.send(rows);
  } catch (err) {
      res.status(500).json({ error: err.message });
  }
});

// 🎯 TRANSACTION MANAGEMENT ROUTE (Crucial Fix for Multi-Item Order)
app.post('/order', (req, res) => {
    try {
        const { user_name, student_number, pickup_date, item_id, quantity } = req.body;
        
        if (!user_name || !student_number || !pickup_date || !item_id || !quantity) {
            return res.status(400).json({ error: "Missing required order details." });
        }

        const stmt = db.prepare(`
            INSERT INTO orders (user_name, student_number, pickup_date, item_id, quantity)
            VALUES (?, ?, ?, ?, ?);
        `);

        // .run() executes the INSERT
        const info = stmt.run(user_name, student_number, pickup_date, item_id, quantity);
        
        // Clear cart
        ids.clear(); 
        
        // info.lastInsertRowid gives the ID of the new row
        res.status(200).json({ message: "Order placed.", order_id: info.lastInsertRowid });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- PRODUCT MANAGEMENT ROUTES (Used by AdminPage) ---

app.post('/products', (req, res) => {
    try {
        const { item_name, price, category, image, stock } = req.body;
        const date_added = new Date().toISOString().split('T')[0]; 
        
        const stmt = db.prepare(`
            INSERT INTO products (item_name, price, date_added, category, image, stock)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        const info = stmt.run(item_name, price, date_added, category, image, stock);
        
        res.status(201).json({ message: 'Product added successfully.', id: info.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/products/:id', (req, res) => {
    try {
        const { item_name, price, category, stock } = req.body;
        const { id } = req.params;
        
        const stmt = db.prepare(`
            UPDATE products 
            SET item_name = ?, price = ?, category = ?, stock = ?
            WHERE id = ?;
        `);

        const info = stmt.run(item_name, price, category, stock, id);

        // info.changes tells us how many rows were affected
        if (info.changes === 0) return res.status(404).json({ error: "Product not found." });
        
        res.status(200).json({ message: 'Product updated successfully.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/products/:id', (req, res) => {
    try {
        const { id } = req.params;
        const info = db.prepare(`DELETE FROM products WHERE id = ?;`).run(id);

        if (info.changes === 0) return res.status(404).json({ error: "Product not found." });
        
        res.status(200).json({ message: 'Product deleted successfully.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- ADMIN DASHBOARD ROUTES ---

app.get('/admin/products', (req, res) => {
    try {
        const rows = db.prepare(`SELECT * FROM products ORDER BY id DESC;`).all();
        res.send(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/admin/orders/:id/status', (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        if (!status) return res.status(400).json({ error: "Missing status field." });

        const info = db.prepare(`UPDATE orders SET status = ? WHERE order_id = ?;`).run(status, id);
        
        if (info.changes === 0) return res.status(404).json({ error: "Order not found." });
        
        res.status(200).json({ message: `Order ${id} set to ${status}.` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});