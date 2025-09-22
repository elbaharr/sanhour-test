const Route = require("../../Structures/Route");
const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

module.exports = class GoogleLoginRoute extends Route {
    constructor(...args) {
      super(...args, {
        name: 'auth/google-login',
        description: 'Login or register a user via Google OAuth (using ID token).',
        method: 'POST',
        category: "Auth",
        displayOnRoutes: true,
        usage: '/auth/google-login',
        examplePayload: {
          idToken: "GoogleOAuthIDTokenHere"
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
    const { idToken } = req.body;
    if(!idToken) {
      return res.status(400).json({ msg: "Please provide a valid Google ID token" });
    }
    try {
      const ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const { email, name } = ticket.getPayload();
      const connection = await this.app.pool.getConnection();

      const [users] = await connection.execute("SELECT * FROM users WHERE email = ?", [email]);

      let user;
      if (users.length === 0) {
        const [result] = await connection.execute(
          `INSERT INTO users (full_name, email, provider, role) VALUES (?, ?, 'google', 'user')`,
          [name, email]
        );
        user = { id: result.insertId, email, role: 'user' };
      } else {
        user = users[0];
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
      console.error("Google login error", err.message);
      res.status(401).json({ msg: "Invalid Google token" });
    }
  }
};
