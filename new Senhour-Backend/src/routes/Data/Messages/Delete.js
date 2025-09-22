const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class DeleteContactMessageRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'delete-contact/:id',
      method: 'DELETE',
      category: 'Contact',
      description: 'Delete a contact message by ID (Admin only)',
      usage: '/delete-contact/:id',
      displayOnRoutes: true,
      authed: true,
      queryParams: {
        id: "The ID of the contact message to delete"
      },
      headers: {
        "Authorization": "Bearer <token>"
      },
      responseExample: {
        msg: "Message deleted successfully"
      }
    });
  }

  async RouteRun(req, res) {
    const { id } = req.params;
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

    try {
      const connection = await this.app.pool.getConnection();
      const [result] = await connection.execute(
        `DELETE FROM contact_messages WHERE id = ?`,
        [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: "Message not found" });
      }

      res.json({ msg: "Message deleted successfully" });

    } catch (err) {
      console.error("Delete contact message error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
