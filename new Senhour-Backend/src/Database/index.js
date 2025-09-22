const mysql = require('mysql2/promise');
const app = require("../../index");

/**
 * MySQL class to manage MySQL database connections using MySQL2 with Promises.
 * This class initializes the connection to the MySQL database,
 * manages connection errors, and handles reconnection in case of disconnection.
 */
module.exports = class MySQL {
  /**
   * Constructor for the MySQL class.
   * 
   * @param {app} app - The application object which contains configurations and logger.
   */
  constructor(app) {
    this.app = app; // Reference to the main application object
    this.pool = null; // Placeholder for the MySQL connection pool
  }

  /**
   * Initializes the MySQL connection pool and sets up event handling for connection errors and disconnection.
   */
  async init() {
    // Database connection options from the application's configuration
    const dbOptions = {
      host: process.env.DB_HOST,        // Database host
      user: process.env.DB_USER,        // Database user
      password: process.env.DB_PASSWORD, // Database password
      database: process.env.DB_NAME, // Database name
      waitForConnections: true,                // Wait for connections if pool is full
      connectionLimit: 10,                     // Limit the number of connections in the pool
      connectTimeout: 10000,                   // Connection Timeout
      queueLimit: 0,                           // Unlimited queueing of connection requests
      timezone: "Z",                           // 'Z' indicates UTC
      supportBigNumbers: true,                 // Support big numbers
      bigNumberStrings: true                   // Support big number strings
    };

    try {
      // Create a MySQL connection pool for managing multiple connections
      this.pool = mysql.createPool(dbOptions);

      // Test the connection to ensure everything is set up correctly
      const connection = await this.pool.getConnection();
      await connection.ping();
      connection.release();

      // Log a message when the connection pool is successfully established
      this.app.logger.log("Connected to MySQL Successfully!");

    } catch (error) {
      // Log a warning if there's an error during connection
      this.app.logger.warn(`Error received from MySQL: \n${error.message}`);

      // Attempt to reconnect after a delay if the connection fails
      setTimeout(() => this.init(), 5000);
    }
  }

  /**
   * Get a connection from the pool.
   * 
   * @returns {Promise<Connection>} - A promise that resolves to a MySQL connection.
   */
  async getConnection() {
    try {
      return await this.pool.getConnection();
    } catch (error) {
      this.app.logger.error(`MySQL connection error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Close the connection pool.
   */
  async closePool() {
    try {
      await this.pool.end();
      this.app.logger.log("MySQL connection pool closed.");
    } catch (error) {
      this.app.logger.error(`Error closing MySQL connection pool: ${error.message}`);
    }
  }
};
