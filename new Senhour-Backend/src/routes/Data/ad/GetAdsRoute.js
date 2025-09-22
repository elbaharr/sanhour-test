const Route = require("../../../Structures/Route");

module.exports = class GetAdsRoute extends Route {
    constructor(...args) {
        super(...args, {
            name: 'ads',
            description: 'Get all active ads',
            method: 'GET',
            category: "Ads",
            displayOnRoutes: true,
            usage: '/ads',
            responseExample: [
                {
                    id: 1,
                    title: "قافلة طبية مجانية",
                    content: "تفاصيل القافلة...",
                    category: "services",
                    event_date_info: "الموعد: الجمعة القادمة",
                    status: "active",
                    created_at: "2025-08-12T10:00:00.000Z"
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
            // جلب الإعلانات النشطة فقط للعرض في الموقع
            const [ads] = await connection.execute("SELECT * FROM ads WHERE status = 'active' ORDER BY created_at DESC");
            connection.release();
            res.json(ads);
        } catch (err) {
            console.error("Failed to fetch ads:", err.message);
            res.status(500).json({ msg: "Server error" });
        }
    }
};