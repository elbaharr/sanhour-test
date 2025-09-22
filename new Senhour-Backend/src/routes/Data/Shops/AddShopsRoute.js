const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class AddShopRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'add-shop',
      method: 'POST',
      category: 'Shops',
      usage: '/add-shop',
      description: 'Add a new shop',
      displayOnRoutes: true,
      authed: true,
      examplePayload: {
        name: "New Shop",
        type: "pharmacy",
        phone_number: "9876543210",
        address: "Some location"
      },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
    });
  }

  async RouteRun(req, res) {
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
    if (!name || !type || !phone_number) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    try {
      const connection = await this.app.pool.getConnection();
      await connection.execute(
        "INSERT INTO shops (name, type, phone_number, address) VALUES (?, ?, ?, ?)",
        [name, type, phone_number, address]
      );
      res.json({ msg: "Shop added successfully" });
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};