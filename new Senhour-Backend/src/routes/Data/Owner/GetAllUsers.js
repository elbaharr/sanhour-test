const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class GetAllUsersRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'get-users/:id?',
      method: 'GET',
      category: 'Owner',
      description: 'Get all users or a single one by ID',
      displayOnRoutes: true,
      queryParams: {
        id: "The ID of the user to get (optional)"
      },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
      responseExample: [
        {
          id: 1,
          full_name: "John Doe",
          email: "john@example.com",
          provider: "local",
          role: "user",
          created_at: "2025-08-01T12:34:56.000Z"
        }
      ]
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

    try {
      const connection = await this.app.pool.getConnection();
      let query = `SELECT id, full_name, email, provider, role, created_at FROM users`;
      const [rows] = id
        ? await connection.execute(`${query} WHERE id = ?`, [parseInt(id)])
        : await connection.execute(query);
      res.json(rows);
    } catch (err) {
      console.error("Get users error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
