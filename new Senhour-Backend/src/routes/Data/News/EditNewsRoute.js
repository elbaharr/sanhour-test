const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class EditNewsRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'edit-news/:id',
      description: 'Edit a news article by ID (Admin/Moderator only)',
      method: 'PUT',
      category: 'News',
      displayOnRoutes: true,
      usage: '/edit-news/:id',
      authed: true,
      examplePayload: {
        title: "Updated Title",
        date: "2025-07-12",
        content: "Updated content of the article."
      },
        queryParams: {
            id: "The ID of the news article to update"
        },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
      responseExample: {
        msg: "News article updated"
      }
    });
  }

  async RouteRun(req, res) {
    const { id } = req.params;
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
      const connection = await this.app.pool.getConnection();
      const [result] = await connection.execute(
        "UPDATE news SET title = ?, date = ?, content = ? WHERE id = ?",
        [title, date, content, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: "News not found" });
      }

      res.json({ msg: "News article updated" });

    } catch (err) {
      console.error("Edit news error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
