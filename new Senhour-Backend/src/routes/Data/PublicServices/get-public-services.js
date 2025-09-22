const Route = require("../../../Structures/Route");

module.exports = class GetPublicServicesRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'public-services/:id?',
      method: 'GET',
      category: 'PublicServices',
      description: 'Get all public services or a single one by ID',
      displayOnRoutes: true,
    });
  }

  async RouteRun(req, res) {
    const { id } = req.params;
    try {
      const connection = await this.app.pool.getConnection();
      const [rows] = id
        ? await connection.execute(`SELECT * FROM public_services WHERE id = ?`, [id])
        : await connection.execute(`SELECT * FROM public_services`);
      res.json(rows);
    } catch (err) {
      console.error("Get public services error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
