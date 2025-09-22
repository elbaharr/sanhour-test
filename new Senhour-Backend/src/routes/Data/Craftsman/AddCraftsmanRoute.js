const Route = require("../../../Structures/Route");
const jwt   = require("jsonwebtoken");

module.exports = class AddCraftsmanRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: "add-craftsmen",
      description: "Add a new craftsman (Admin/Moderator only)",
      method: "POST",
      category: "Craftsmen",
      displayOnRoutes: true,
      usage: "/add-craftsmen   // requires Authorization: Bearer <token>",
      authed: true,                           // ← still flagged as protected
      examplePayload: {
        name: "Ali Hassan",
        profession: "Plumber",
        phone_number: "0501234567",
        description: "Over 10 years of experience"
      },
      headers: {
        Authorization: "Bearer <token>",
        "Content-Type": "application/json"
      },
      responseExample: {
        msg: "Craftsman added successfully",
        id: 12
      }
    });
  }

  /**
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  async RouteRun(req, res) {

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

    /* ------------------------------------------------------------------
       3. Validate payload
    ------------------------------------------------------------------ */
    const { name, profession, phone_number, description } = req.body;

    if (!name || !profession || !phone_number) {
      return res
        .status(400)
        .json({ msg: "name, profession, and phone_number are required" });
    }

    /* ------------------------------------------------------------------
       4. Insert into DB
    ------------------------------------------------------------------ */
    try {
      const connection   = await this.app.pool.getConnection();
      const [result]     = await connection.execute(
        "INSERT INTO craftsmen (name, profession, phone_number, description) VALUES (?, ?, ?, ?)",
        [name, profession, phone_number, description || null]
      );
      connection.release();

      return res.status(201).json({
        msg: "Craftsman added successfully",
        id: result.insertId
      });
    } catch (err) {
      console.error("Add craftsman error:", err);
      return res.status(500).json({ msg: "Server error" });
    }
  }
};
