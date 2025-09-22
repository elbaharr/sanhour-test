const Route = require("../../../Structures/Route");
const jwt   = require("jsonwebtoken");

module.exports = class AddAdRoute extends Route {
    constructor(...args) {
        super(...args, {
            name: "add-ad",
            description: "Add a new ad (Admin/Moderator only)",
            method: "POST",
            category: "Ads",
            displayOnRoutes: true,
            usage: "/add-ad",
            authed: true,
            examplePayload: {
                title: "خصم خاص",
                content: "خصم 20% على جميع المنتجات.",
                category: "offers",
                event_date_info: "العرض ساري حتى نهاية الأسبوع"
            },
            headers: {
                Authorization: "Bearer <token>",
                "Content-Type": "application/json"
            },
            responseExample: {
                msg: "Ad added successfully",
                id: 1
            }
        });
    }

    /**
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     */
    async RouteRun(req, res) {
        // 1. Authenticate
        const authHeader = req.headers.authorization || "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
        if (!token) return res.status(401).json({ msg: "Unauthorized: token missing" });

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded.user;
        } catch (err) {
            return res.status(401).json({ msg: "Unauthorized: token invalid" });
        }

        // 2. Authorize
        const { role } = req.user || {};
        if (role !== "admin" && role !== "moderator") {
            return res.status(403).json({ msg: "You are not authorized" });
        }

        // 3. Validate payload
        const { title, content, category, event_date_info } = req.body;
        if (!title || !content || !category) {
            return res.status(400).json({ msg: "title, content, and category are required" });
        }

        // 4. Insert into DB
        try {
            const connection = await this.app.pool.getConnection();
            const [result] = await connection.execute(
                "INSERT INTO ads (title, content, category, event_date_info) VALUES (?, ?, ?, ?)",
                [title, content, category, event_date_info || null]
            );
            connection.release();

            return res.status(201).json({
                msg: "Ad added successfully",
                id: result.insertId
            });
        } catch (err) {
            console.error("Add ad error:", err);
            return res.status(500).json({ msg: "Server error" });
        }
    }
};