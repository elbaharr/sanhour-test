const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class EditCraftsmanRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'edit-craftsmen/:id',
      description: 'Edit an existing craftsman by ID (Admin/Moderator only)',
      method: 'PUT',
      category: "Craftsmen",
      displayOnRoutes: true,
      usage: '/edit-craftsmen/:id',
      authed: true,
      examplePayload: {
        name: "Ali Hassan Updated",
        profession: "Electrician",
        phone_number: "0509999999",
        description: "Now works in electrical systems"
      },
      queryParams: {
        id: "The ID of the craftsman to update"
      },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
      responseExample: {
        msg: "Craftsman updated successfully"
      }
    });
  }

  async RouteRun(req, res) {
    const { id } = req.params;
    const { name, profession, phone_number, description } = req.body;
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

    if (!name || !profession || !phone_number) {
      return res.status(400).json({ msg: "name, profession, and phone_number are required" });
    }

    try {
      const connection = await this.app.pool.getConnection();

      const [result] = await connection.execute(
        `UPDATE craftsmen SET name = ?, profession = ?, phone_number = ?, description = ? WHERE id = ?`,
        [name, profession, phone_number, description || null, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: "Craftsman not found" });
      }

      res.json({ msg: "Craftsman updated successfully" });

    } catch (err) {
      console.error("Update craftsman error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
