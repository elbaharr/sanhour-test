const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class EditMedicalsRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'edit-medicals/:id',
      description: 'Edit a medical institution by ID (Admin/Moderator only)',
      method: 'PUT',
      category: "Medicals",
      displayOnRoutes: true,
      authed: true,
      usage: '/edit-medicals/:id',
      examplePayload: {
        type: "pharmacy",
        name: "Al Shifa Pharmacy",
        specialization: "OTC + Prescriptions",
        phone_number: "01157987313",
        address: "Haram Street, Giza"
      },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
      responseExample: {
        msg: "Medical institution updated successfully"
      }
    });
  }

  async RouteRun(req, res) {
    const { id } = req.params;
    const { type, name, specialization, phone_number, address } = req.body;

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

    if (!type || !name || !specialization || !phone_number || !address) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    try {
      const connection = await this.app.pool.getConnection();
      const [result] = await connection.execute(
        `UPDATE medicals SET type = ?, name = ?, specialization = ?, phone_number = ?, address = ? WHERE id = ?`,
        [type, name, specialization, phone_number, address, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: "Medical institution not found" });
      }

      res.json({ msg: "Medical institution updated successfully" });

    } catch (err) {
      console.error("Edit medical error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
