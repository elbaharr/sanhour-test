const Route = require("../../../Structures/Route");

module.exports = class GetNumbersRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'get-numbers',
      description: 'Get all Service Numbers',
      method: 'GET',
      category: 'Numbers',
      displayOnRoutes: true,
      usage: '/get-numbers',
      responseExample: [
        {
          id: 1,
          service_name: "إسعاف",
          number: "122",
        }
      ]
    });
  }

  async RouteRun(req, res) {
    try {
      const connection = await this.app.pool.getConnection();
      const [rows] = await connection.execute("SELECT * FROM numbers");
      res.json(rows);
      connection.release();
    } catch (err) {
      console.error("Get news error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
