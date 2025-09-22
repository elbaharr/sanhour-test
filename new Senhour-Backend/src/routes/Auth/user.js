const Route = require("../../Structures/Route");
const jwt   = require("jsonwebtoken");

module.exports = class UserProfile extends Route {
  constructor(...args) {
    super(...args, {
      name: "user",
      description: "Return the authenticated user's profile data",
      method: "GET",
      category: "Auth",
      displayOnRoutes: true,
      usage: "/user",
      headers: { "Content-Type": "application/json" },
      responseExample: {
        id: 1,
        email: "ahmed@lous.in",
        username: "Ahmed Khaled",
        role: "admin"
      },
      headers: {
        "Authorization": "Bearer <token>"
      },
    });
  }

  /**
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  async RouteRun(req, res) {
    // 1) Extract and verify JWT
    const authHeader = req.headers.authorization || "";
    const token      = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ msg: "Unauthorized: token missing" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ msg: "Unauthorized: token invalid or expired" });
    }

    // 2) Fetch the user by ID
    try {
      const connection   = await this.app.pool.getConnection();
      const [rows]       = await connection.execute(
        "SELECT id, email, full_name, role FROM users WHERE id = ?",
        [decoded.user.id]
      );
      connection.release();

      if (rows.length === 0) {
        return res.status(401).json({ msg: "Unauthorized: user not found" });
      }

      // 3) Return profile
      return res.json(rows[0]);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ msg: "Server error" });
    }
  }
};
