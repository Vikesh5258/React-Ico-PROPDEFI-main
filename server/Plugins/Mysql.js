const fp = require('fastify-plugin');
const mysql = require('mysql2');
const path = require('path');
const dotenv = require('dotenv');

// Load ENV from project root and from server folder
dotenv.config(); 
dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '.env') });

// Check required values
if (!process.env.DB_USER || !process.env.DB_PASS || !process.env.DB_NAME) {
  console.error("ERROR: Missing DB configs in .env");
  console.error("Expected variables: DB_USER, DB_PASS, DB_NAME");
  process.exit(1);
}

module.exports = fp(async (fastify, opts) => {
  try {
    // Create MySQL pool
    const pool = mysql.createPool({
      connectionLimit: 10,
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT || 3306,
      connectTimeout: 10000
    });

    console.log("MySQL pool created");

    // Promise wrapper
    const executeQuery = (sql, params) => {
      return new Promise((resolve, reject) => {
        pool.query(sql, params, (err, results) => {
          if (err) {
            console.error("SQL ERROR:", err.sqlMessage || err);
            reject(err);
          } else {
            resolve(results);
          }
        });
      });
    };

    // Add MySQL to Fastify instance
    fastify.decorate("mysql", {
      query: executeQuery,
      pool: pool
    });

    console.log("MySQL plugin registered");

  } catch (error) {
    console.error("MySQL Plugin Load Error:", error);
    process.exit(1);
  }
});
