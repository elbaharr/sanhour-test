const Route = require("../../../Structures/Route");
const jwt = require("jsonwebtoken");

module.exports = class UpdateUserRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'update-role/:id',
      method: 'PUT',
      category: 'Owner',
      description: 'Update a user\'s role to either "user" or "moderator". Only accessible by admin.',
      displayOnRoutes: true,
      examplePayload: {
        role: 'New role to assign (user|moderator)'
      },
      queryParams: {
        id: "The ID of the user to get (required)"
      },
      headers: {
        "Authorization": "Bearer <token>",
        "Content-Type": "application/json"
      },
      responseExample: {
        msg: "Role updated successfully",
        user: {
          id: 5,
          full_name: "Jane Smith",
          role: "moderator"
        }
      }
    });
  }
 /**
   * 
   * @param {import("express").Request} req 
   * @param {import("express").Response} res 
   */
 async RouteRun(req, res) {
    const { id } = req.params;
    const { role } = req.body;

    const validRoles = ['user', 'moderator'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ msg: `Invalid role. Only 'user' or 'moderator' allowed.` });
    }

    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ msg: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(403).json({ msg: 'Invalid token' });
    }
    req.user = decoded.user; // { id, email, role }


    // ✅ Only admin can update roles
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Forbidden: Only admins can update roles' });
    }

    // ❌ Prevent self-update
    if (parseInt(id) === req.user.id) {
      return res.status(403).json({ msg: 'Admins cannot change their own role' });
    }

    try {
      const connection = await this.app.pool.getConnection();

      const [userRows] = await connection.execute(`SELECT id, full_name, role FROM users WHERE id = ?`, [id]);
      if (!userRows.length) {
        return res.status(404).json({ msg: 'User not found' });
      }

      await connection.execute(`UPDATE users SET role = ? WHERE id = ?`, [role, id]);

      res.json({
        msg: 'Role updated successfully',
        user: {
          id: userRows[0].id,
          full_name: userRows[0].full_name,
          role
        }
      });

    } catch (err) {
      console.error("Update role error:", err.message);
      res.status(500).json({ msg: "Server error" });
    }
  }
};