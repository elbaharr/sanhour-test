const Route = require("../../../Structures/Route");

module.exports = class GetNewsRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'get-news',
      description: 'Get all news articles',
      method: 'GET',
      category: 'News',
      displayOnRoutes: true,
      usage: '/get-news',
      responseExample: [
        {
          id: 1,
          title: "Clinic Reopens Today",
          date: "2025-07-10",
          content: "Our main clinic will reopen this afternoon.",
          created_at: 1720424000
        }
      ]
    });
  }

  async RouteRun(req, res) {
    try {
      const connection = await this.app.pool.getConnection();
      const [rows] = await connection.execute("SELECT * FROM news");
      res.json(rows);
    } catch (err) {
      console.error("Get news error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
