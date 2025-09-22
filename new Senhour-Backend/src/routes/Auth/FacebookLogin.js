const Route = require("../../Structures/Route");
const axios = require("axios");
const jwt = require("jsonwebtoken");

module.exports = class FacebookLoginRoute extends Route {
    constructor(...args) {
      super(...args, {
        name: 'auth/facebook-login',
        description: 'Login or register a user via Facebook (using accessToken and userID).',
        method: 'POST',
        category: "Auth",
        displayOnRoutes: true,
        usage: '/auth/facebook-login',
        examplePayload: {
          accessToken: "FacebookAccessTokenHere",
          userID: "1234567890123456"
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
    const { accessToken, userID } = req.body;
    if(!accessToken || !userID) {
      return res.status(400).json({ msg: "Please provide a valid access token and user ID" });
    }
    try {
      const fbUrl = `https://graph.facebook.com/v14.0/${userID}?fields=id,name,email&access_token=${accessToken}`;
      const fbRes = await axios.get(fbUrl);

      const { email, name } = fbRes.data;
      const connection = await this.app.pool.getConnection();

      const [users] = await connection.execute("SELECT * FROM users WHERE email = ?", [email]);

      let user;
      if (users.length === 0) {
        const [result] = await connection.execute(
          `INSERT INTO users (full_name, email, provider, role) VALUES (?, ?, 'facebook', 'user')`,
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
      console.error("Facebook login error", err.message);
      res.status(401).json({ msg: "Invalid Facebook login" });
    }
  }
};
