const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class AddNewsRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'add-news',
      description: 'Add a news article (Admin/Moderator only)',
      method: 'POST',
      category: 'News',
      displayOnRoutes: true,
      usage: '/add-news',
      authed: true,
      examplePayload: {
        title: "New Pharmacy Opening",
        date: "2025-07-11",
        content: "A new pharmacy will open near downtown."
      },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
      responseExample: {
        msg: "News article added",
        id: 3
      }
    });
  }

  async RouteRun(req, res) {
    const { title, date, content } = req.body;

    /* ------------------------------------------------------------------
       1. Authenticate
    ------------------------------------------------------------------ */
    const authHeader = req.headers.authorization || "";
    const token      = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ msg: "Unauthorized: token missing" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded.user; // { id, email, role }
    } catch (err) {
      console.log(err)
      return res.status(401).json({ msg: "Unauthorized: token invalid or expired" });
    }

    /* ------------------------------------------------------------------
       2. Authorize (only admin or moderator)
    ------------------------------------------------------------------ */
    const { role } = req.user || {};
    if (role !== "admin" && role !== "moderator") {
      return res.status(403).json({ msg: "You are not authorized to perform this action" });
    }
    if (!title || !date || !content) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    try {
      const created_at = Math.floor(Date.now() / 1000);
      const connection = await this.app.pool.getConnection();
      const [result] = await connection.execute(
        "INSERT INTO news (title, date, content, created_at) VALUES (?, ?, ?, ?)",
        [title, date, content, created_at]
      );

      res.status(201).json({ msg: "News article added", id: result.insertId });

    } catch (err) {
      console.error("Add news error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
