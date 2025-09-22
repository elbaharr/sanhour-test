const Route = require("../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class DashboardStatsRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: "dashboard/stats",
      description: "Get dashboard statistics (counts of all main collections)",
      method: "GET",
      category: "Misc",
      displayOnRoutes: true,
      usage: "/dashboard/stats",
      headers: {
        "Authorization": "Bearer <token>"
      },
      responseExample: {
        craftsmen: 10,
        shops: 5,
        news: 7,
        medical: 3,
        services: 4,
        messages: 8,
        users: 12
      }
    });
  }

  async RouteRun(req, res) {
    // تحقق من التوكن
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ msg: "Unauthorized: token missing" });
    }
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ msg: "Unauthorized: token invalid or expired" });
    }
    // تحقق من الدور
    if (!decoded.user || (decoded.user.role !== "admin" && decoded.user.role !== "moderator")) {
      return res.status(403).json({ msg: "You are not authorized to view dashboard stats" });
    }
    try {
      const connection = await this.app.pool.getConnection();
      // الصنايعية
      const [[{ craftsmen }]] = await connection.query("SELECT COUNT(*) as craftsmen FROM craftsmen");
      // المحلات
      const [[{ shops }]] = await connection.query("SELECT COUNT(*) as shops FROM shops");
      // الأخبار
      const [[{ news }]] = await connection.query("SELECT COUNT(*) as news FROM news");
      // الخدمات الطبية
      const [[{ medical }]] = await connection.query("SELECT COUNT(*) as medical FROM medicals");
      // الخدمات العامة
      const [[{ services }]] = await connection.query("SELECT COUNT(*) as services FROM public_services");
      // الرسائل
      const [[{ messages }]] = await connection.query("SELECT COUNT(*) as messages FROM contact_messages");
      // المستخدمين
      const [[{ users }]] = await connection.query("SELECT COUNT(*) as users FROM users");
      connection.release();
      res.json({ craftsmen, shops, news, medical, services, messages, users });
    } catch (err) {
      console.error("Dashboard stats error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
}; 