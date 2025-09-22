const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class DeleteCraftsmanRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'delete-craftsmen/:id',
      description: 'Delete a craftsman by ID (Admin/Moderator only)',
      method: 'DELETE',
      category: "Craftsmen",
      displayOnRoutes: true,
      usage: '/delete-craftsmen/:id',
      authed: true,
      headers: {
        "Authorization": "Bearer <token>"
      },
        queryParams: {
            id: "The ID of the craftsman to delete"
        },
      responseExample: {
        msg: "Craftsman deleted successfully"
      }
    });
  }

  /**
   * @param {import("express").Request} req 
   * @param {import("express").Response} res 
   */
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
      const [result] = await connection.execute("DELETE FROM craftsmen WHERE id = ?", [id]);

      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: "Craftsman not found" });
      }

      res.json({ msg: "Craftsman deleted successfully" });

    } catch (err) {
      console.error("Delete craftsman error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
