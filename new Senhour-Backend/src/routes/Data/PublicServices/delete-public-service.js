const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class DeletePublicServiceRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'public-services/:id',
      method: 'DELETE',
      category: 'PublicServices',
      description: 'Delete a public service by ID',
      displayOnRoutes: true,
      authed: true,
      headers: {
        "Authorization": "Bearer <token>"
      },
        queryParams: {
            id: "The ID of the public service to delete"
        },
      responseExample: {
        msg: "Public service deleted successfully"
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
        `DELETE FROM public_services WHERE id = ?`, [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: "Public service not found" });
      }

      res.json({ msg: "Public service deleted successfully" });
    } catch (err) {
      console.error("Delete public service error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
