const Route = require("../../Structures/Route");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

module.exports = class RegisterRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'auth/register',
      description: 'Register a new user using full_name, email, and password. Role defaults to "user".',
      method: 'POST',
      category: "Auth",
      displayOnRoutes: true,
      usage: '/auth/register',
      examplePayload: {
        full_name: "John Doe",
        email: "john@example.com",
        password: "securePassword123",
        role: "user | moderator | admin"  // Optional; defaults to 'user'
      },
      headers: {
        "Content-Type": "application/json"
      },
      responseExample: {
        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
      }
    });
  }
  /**
   * @param {import("express").Request} req 
   * @param {import("express").Response} res 
   */
  async RouteRun(req, res) {
    const { full_name, email, password, role = 'user' } = req.body;

    if(!full_name || !email || !password) {
      return res.status(400).json({ msg: "Please provide all required fields" });
    }
    try {
      const connection = await this.app.pool.getConnection();
      const [existingUser] = await connection.execute("SELECT * FROM users WHERE email = ?", [email]);

      if (existingUser.length > 0) {
        return res.status(400).json({ msg: "User already exists" });
      }

      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      const [result] = await connection.execute(
        `INSERT INTO users (full_name, email, password_hash, provider, role) VALUES (?, ?, ?, 'local', ?)`,
        [full_name, email, password_hash, role]
      );

      const payload = {
        user: { id: result.insertId, email, role }
      };

      jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" }, (err, token) => {
        if (err) throw err;
        res.json({ token });
      });

    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server error");
    }
  }
};
