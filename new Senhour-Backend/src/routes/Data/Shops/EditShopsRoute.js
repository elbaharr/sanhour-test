const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class EditShopRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'edit-shop/:id',
      method: 'PUT',
      category: 'Shops',
      usage: '/edit-shop/:id',
      description: 'Edit a shop by ID',
      displayOnRoutes: true,
      authed: true,
      examplePayload: {
        name: "Updated Shop",
        type: "clinic",
        phone_number: "1122334455",
        address: "Updated address"
      },
      query: {
        id: "The ID of the shop to edit"
      },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
    });
  }

  async RouteRun(req, res) {
    const { id } = req.params;
    const { name, type, phone_number, address } = req.body;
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
        "UPDATE shops SET name = ?, type = ?, phone_number = ?, address = ? WHERE id = ?",
        [name, type, phone_number, address, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: "Shop not found" });
      }

      res.json({ msg: "Shop updated successfully" });
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};