const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class DeleteAdRoute extends Route {
    constructor(...args) {
        super(...args, {
            name: 'delete-ad/:id',
            description: 'Delete an ad by ID (Admin/Moderator only)',
            method: 'DELETE',
            category: "Ads",
            displayOnRoutes: true,
            usage: '/delete-ad/:id',
            authed: true,
            headers: {
                "Authorization": "Bearer <token>"
            },
            responseExample: {
                msg: "Ad deleted successfully"
            }
        });
    }

    /**
     * @param {import("express").Request} req 
     * @param {import("express").Response} res 
     */
    async RouteRun(req, res) {
        const { id } = req.params;
        
        // 1. Authenticate
        const authHeader = req.headers.authorization || "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
        if (!token) return res.status(401).json({ msg: "Unauthorized: token missing" });

        try {
            req.user = jwt.verify(token, process.env.JWT_SECRET).user;
        } catch (err) {
            return res.status(401).json({ msg: "Unauthorized: token invalid" });
        }

        // 2. Authorize
        if (req.user.role !== "admin" && req.user.role !== "moderator") {
            return res.status(403).json({ msg: "You are not authorized" });
        }

        // 3. Delete from DB
        try {
            const [result] = await this.app.pool.execute("DELETE FROM ads WHERE id = ?", [id]);
            if (result.affectedRows === 0) {
                return res.status(404).json({ msg: "Ad not found" });
            }
            res.json({ msg: "Ad deleted successfully" });
        } catch (err) {
            console.error("Delete ad error:", err.message);
            res.status(500).json({ msg: "Server error" });
        }
    }
};