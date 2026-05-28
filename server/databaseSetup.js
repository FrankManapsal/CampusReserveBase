import Database from 'better-sqlite3';

// 1. Connect to the database
const db = new Database('store.db'); 
console.log('Connected to the store.db SQLite database.');

function setupDatabase() {
  const sql = `
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_name TEXT NOT NULL,
      price REAL,
      description TEXT,
      date_added TEXT,
      category TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
      order_id INTEGER PRIMARY KEY AUTOINCREMENT, 
      user_name TEXT NOT NULL,
      student_number TEXT NOT NULL,
      pickup_date DATE NOT NULL,
      item_id INTEGER,
      quantity INTEGER DEFAULT 1,
      status TEXT DEFAULT 'pending',
    
      FOREIGN KEY (item_id) REFERENCES products (id)
    );
  `;

  // 2. Execute the SQL directly (Synchronous)
  try {
    db.exec(sql); // usage: .exec() allows multiple statements (CREATE TABLE... ; CREATE TABLE...)
    console.log('Tables initialized successfully.');
  } catch (err) {
    console.error('Error setting up database:', err.message);
  }
}

export { db, setupDatabase };