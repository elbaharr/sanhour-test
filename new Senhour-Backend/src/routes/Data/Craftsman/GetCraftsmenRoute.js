const Route = require("../../../Structures/Route");

module.exports = class GetCraftsmenRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'craftsmen',
      description: 'Get all craftsmen',
      method: 'GET',
      category: "Craftsmen",
      displayOnRoutes: true,
      usage: '/craftsmen',
      responseExample: [
        {
          id: 1,
          name: "Ali",
          profession: "Carpenter",
          phone_number: "0501234567",
          description: "Expert in furniture",
          created_at: "2025-07-09T14:22:10.000Z"
        }
      ]
    });
  }

  /**
   * @param {import("express").Request} req 
   * @param {import("express").Response} res 
   */
  async RouteRun(req, res) {
    try {
      const connection = await this.app.pool.getConnection();
      const [craftsmen] = await connection.execute("SELECT * FROM craftsmen");
      res.json(craftsmen);
    } catch (err) {
      console.error("Failed to fetch craftsmen:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
