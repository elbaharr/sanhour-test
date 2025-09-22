const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class EditPublicServiceRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'public-services/:id',
      method: 'PUT',
      category: 'PublicServices',
      description: 'Update an existing public service',
      displayOnRoutes: true,
      usage: '/public-services/:id',
      authed: true,
      examplePayload: {
        name: "Updated Water Service",
        service_type: "Water",
        address: "New address",
        notes: "Now open till 5pm",
        phone_number: "01157987313"
      },
      queryParams: {
        id: "The ID of the public service to update"
            },
        headers: {
            "Authorization": "Bearer <token>",
            "Content-Type": "application/json"
        },
        responseExample: {
            msg: "Public service updated successfully"
        }  
    });
  }

  async RouteRun(req, res) {
    const { id } = req.params;
    const { name, service_type, address, notes, phone_number } = req.body;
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

    if (!name || !service_type) {
      return res.status(400).json({ msg: "name and service_type are required" });
    }

    try {
      const connection = await this.app.pool.getConnection();
      const [result] = await connection.execute(
        `UPDATE public_services SET name = ?, service_type = ?, address = ?, notes = ?, phone_number = ? WHERE id = ?`,
        [name, service_type, address || null, notes || null, phone_number, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: "Public service not found" });
      }

      res.json({ msg: "Public service updated successfully" });
    } catch (err) {
      console.error("Edit public service error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
