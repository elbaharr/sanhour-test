  const Route = require("../../../Structures/Route");
  const jwt = require("jsonwebtoken");

  module.exports = class GetMessages extends Route {
    constructor(...args) {
      super(...args, {
        name: 'get-messages/:id?',
        method: 'GET',
        category: 'Contact',
        description: 'Get Messages all or single one by id',
        usage: '/get-messages',
        displayOnRoutes: true,
        queryParams: {
          id: "The ID of the message to get (optional)"
        },
        responseExample: {
          msg: "Message submitted successfully"
        }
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
        const query = `SELECT * FROM contact_messages`
        const [rows] = id
          ? await connection.execute(`${query} WHERE id = ?`, [parseInt(id)])
          : await connection.execute(query);
        res.json(rows);

      } catch (err) {
        console.error("Contact form error:", err.message);
        res.status(500).json({ msg: "حدث خطأ في الخادم" });
      }
    }
  };
