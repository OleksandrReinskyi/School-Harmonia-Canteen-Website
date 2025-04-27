import mysql from "mysql2/promise"
import dotenv from 'dotenv'
dotenv.config()

/**
 * Singleton approach to creating one database connection across different files 
 */

class Database {
    constructor() {
        if (!Database.instance) {
            this.pool = mysql.createPool({
                host:process.env.DB_HOST,
                user:process.env.DB_USER,
                password:process.env.DB_PASSWORD,
                database:process.env.DB_DATABASE,
                port:process.env.DB_PORT,
                waitForConnections: true,
                charset: 'utf8mb4',
                connectionLimit: 10,
            });
            this.pool.on('connection', (connection) => {
                connection.query("SET NAMES utf8mb4 COLLATE utf8mb4_general_ci");
            });
            Database.instance = this;
        }

        return Database.instance;
    }

    getPool() {

        return this.pool;
    }
}

export default new Database().getPool();