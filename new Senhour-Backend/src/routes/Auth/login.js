const Route = require("../../Structures/Route");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

module.exports = class LoginRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'auth/login',
      description: 'Login a user with email and password',
      method: 'POST',
      category: "Auth",
      displayOnRoutes: true,
      usage: '/auth/login',
      examplePayload: {
        email: "user@example.com",
        password: "yourpassword"
      },
      headers: {
        "Content-Type": "application/json"
      },
      responseExample: {
        token: "eyJhbGciOiJIUzI1..."
      }
    });
  }

  /**
   * @param {import("express").Request} req 
   * @param {import("express").Response} res 
   */
  async RouteRun(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ msg: "Please provide both email and password" });
    }
    try {
      const connection = await this.app.pool.getConnection();
      const [rows] = await connection.execute("SELECT * FROM users WHERE email = ?", [email]);

      if (rows.length === 0) {
        return res.status(400).json({ msg: "Invalid credentials" });
      }

      const user = rows[0];

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(400).json({ msg: "Invalid credentials" });
      }

      const payload = {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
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
