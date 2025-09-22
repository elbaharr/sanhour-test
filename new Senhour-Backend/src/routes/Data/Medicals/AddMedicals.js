const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class AddMedicalsRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'add-medicals',
      description: 'Add a new medical institution (Admin/Moderator only)',
      method: 'POST',
      category: "Medicals",
      displayOnRoutes: true,
      usage: '/add-medicals',
      authed: true,
      examplePayload: {
        type: "clinic",
        name: "Al Noor Clinic",
        specialization: "General Medicine",
        phone_number: "01157987313",
        address: "King Faisal Street, Giza"
      },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
      responseExample: {
        msg: "Medical institution added successfully",
        id: 5
      }
    });
  }

  async RouteRun(req, res) {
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
        `INSERT INTO medicals (type, name, specialization, phone_number, address) VALUES (?, ?, ?, ?, ?)`,
        [type, name, specialization, phone_number, address]
      );

      res.status(201).json({
        msg: "Medical institution added successfully",
        id: result.insertId
      });

    } catch (err) {
      console.error("Add medical error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
