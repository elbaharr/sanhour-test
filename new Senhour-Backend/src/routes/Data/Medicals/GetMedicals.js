const Route = require("../../../Structures/Route");

module.exports = class GetMedicalsRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'get-medicals',
      description: 'Get all medical institutions',
      method: 'GET',
      category: "Medicals",
      displayOnRoutes: true,
      usage: '/medicals',
      responseExample: [
        {
          id: 1,
          type: "clinic",
          name: "Al Noor Clinic",
          specialization: "General Practice",
          phone_number: "0501234567",
          address: "King Street, Riyadh",
          created_at: "2025-07-09T12:00:00.000Z"
        }
      ]
    });
  }

  async RouteRun(req, res) {
    try {
      const connection = await this.app.pool.getConnection();
      const [rows] = await connection.execute("SELECT * FROM medicals");
      res.json(rows);
    } catch (err) {
      console.error("Fetch medicals error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};
