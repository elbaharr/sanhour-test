const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class AddPublicServiceRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'public-services',
      method: 'POST',
      category: 'PublicServices',
      description: 'Add a new public service',
      displayOnRoutes: true,
      usage: '/public-services',
      authed: true,
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
      examplePayload: {
        name: "Cairo Water Company",
        service_type: "Water",
        address: "123 Nile Street",
        notes: "Open 9am-3pm",
        phone_number: "01157987313"
      },
      
    });
  }

  async RouteRun(req, res) {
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
      await connection.execute(
        `INSERT INTO public_services (name, service_type, address, notes, phone_number) VALUES (?, ?, ?, ?, ?)`,
        [name, service_type, address || null, notes || null, phone_number]
      );
      res.json({ msg: "Public service added successfully" });
    } catch (err) {
      console.error("Add public service error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
