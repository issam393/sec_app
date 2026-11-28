import mysql from "mysql2/promise";

const db = mysql.createPool({
    host: '127.0.0.1',
    port: 3306,
    user: 'linux_app',
    password: 'issammama',
    database: 'linux_web_app',
});

await db.query('SELECT 1');
console.log("Database connected successfully");

export default db;