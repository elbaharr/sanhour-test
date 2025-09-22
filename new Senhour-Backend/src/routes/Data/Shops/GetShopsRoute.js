const Route = require("../../../Structures/Route");

module.exports = class GetShopsRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'get-shops',
      method: 'GET',
      category: 'Shops',
      usage: '/shops',
      description: 'Get all shops',
      displayOnRoutes: true,
      responseExample: [
        {
          id: 1,
          name: "ABC Market",
          type: "grocery",
          phone_number: "123456789",
          address: "Somewhere"
        }
      ]
    });
  }

  async RouteRun(req, res) {
    try {
      const connection = await this.app.pool.getConnection();
      const [shops] = await connection.execute("SELECT * FROM shops");
      res.json(shops);
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};