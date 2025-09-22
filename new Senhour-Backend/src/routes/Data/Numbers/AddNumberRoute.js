const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class AddNumberRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'add-number',
      description: 'Add new service number (Admin/Moderator only)',
      method: 'POST',
      category: 'Numbers',
      displayOnRoutes: true,
      usage: '/add-number',
      authed: true,
      examplePayload: {
        service_name: "اسعاف",
        number: "122",
      },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
      responseExample: {
        msg: "Number added successfully",
        id: 3
      }
    });
  }

  async RouteRun(req, res) {
    const { service_name, number } = req.body;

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
    if (!service_name || !number) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    if(isNaN(number)) {
      return res.status(400).json({ msg: "Invalid Number" });
    }
    var addedNumber = parseInt(number);

    try {
      const connection = await this.app.pool.getConnection();
      const [result] = await connection.execute(
        "INSERT INTO numbers (service_name, number) VALUES (?, ?)",
        [service_name, addedNumber]
      );

      res.status(201).json({ msg: "Number added successfully", id: result.insertId });
      connection.release();
    } catch (err) {
      console.error("Add news error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
