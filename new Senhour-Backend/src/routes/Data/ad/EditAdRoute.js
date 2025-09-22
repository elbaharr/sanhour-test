const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class EditAdRoute extends Route {
    constructor(...args) {
        super(...args, {
            name: 'edit-ad/:id',
            description: 'Edit an existing ad by ID (Admin/Moderator only)',
            method: 'PUT',
            category: "Ads",
            displayOnRoutes: true,
            usage: '/edit-ad/:id',
            authed: true,
            examplePayload: {
                title: "تحديث القافلة الطبية",
                content: "تم تغيير موعد القافلة ليصبح يوم السبت.",
                category: "services",
                event_date_info: "الموعد: السبت القادم"
            },
            headers: {
                "Authorization": "Bearer <token>",
                "Content-Type": "application/json"
            },
            responseExample: {
                msg: "Ad updated successfully"
            }
        });
    }

    async RouteRun(req, res) {
        const { id } = req.params;
        const { title, content, category, event_date_info, status } = req.body;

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
        
        // 3. Determine if it's a status update or a full edit
        if (status) { // Handle status update
            if (!['active', 'expired'].includes(status)) {
                return res.status(400).json({ msg: 'Invalid status value' });
            }
            try {
                const [result] = await this.app.pool.execute('UPDATE ads SET status = ? WHERE id = ?', [status, id]);
                if (result.affectedRows === 0) return res.status(404).json({ msg: "Ad not found" });
                return res.json({ msg: "Ad status updated successfully" });
            } catch (err) {
                console.error("Update ad status error:", err);
                return res.status(500).json({ msg: "Server error" });
            }
        } else { // Handle full edit
            if (!title || !content || !category) {
                return res.status(400).json({ msg: "title, content, and category are required" });
            }
            try {
                const [result] = await this.app.pool.execute(
                    `UPDATE ads SET title = ?, content = ?, category = ?, event_date_info = ? WHERE id = ?`,
                    [title, content, category, event_date_info || null, id]
                );
                if (result.affectedRows === 0) return res.status(404).json({ msg: "Ad not found" });
                return res.json({ msg: "Ad updated successfully" });
            } catch (err) {
                console.error("Update ad error:", err);
                return res.status(500).json({ msg: "Server error" });
            }
        }
    }
};