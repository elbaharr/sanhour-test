const Route = require("../../Structures/Route");

module.exports = class Statistics extends Route {
    constructor(...args) {
        super(...args, {
            name: 'statistics',
            description: 'Gets Dashboard\'s Statistics.',
            method: 'GET',
            category: "Misc"
        });
    }

    /**
     * 
     * @param {import("express").Request} req 
     * @param {import("express").Response} res 
     */
    async RouteRun(req, res) {
        try {
            // Fetch all table names from your database (replace 'Sanhour' with your database name)
            const [tables] = await this.app.pool.query(`
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'Sanhour'
            `);

            const results = {};

            // Loop through each table and get row count
            for (const { TABLE_NAME } of tables) {
                const [rows] = await this.app.pool.query(`SELECT COUNT(*) as count FROM \`${TABLE_NAME}\``);
                results[TABLE_NAME] = rows[0].count;
            }

            res.json({
                success: true,
                data: results
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Internal Server Error"
            });
        }
    }
};
