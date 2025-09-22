const Route = require("../../../Structures/Route");

module.exports = class ContactFormRoute extends Route {
  constructor(...args) {
    super(...args, {
      name: 'contact',
      method: 'POST',
      category: 'Contact',
      description: 'Handle contact form submission and store in the database',
      usage: '/contact',
      displayOnRoutes: true,
      examplePayload: {
        name: "محمد علي",
        phone_number: "01012345678",
        email: "test@example.com",
        message_type: "اقتراح",
        message: "عندي اقتراح لتطوير الموقع"
      },
      responseExample: {
        msg: "Message submitted successfully"
      }
    });
  }

  async RouteRun(req, res) {
    const { name, phone_number, email, message_type, message } = req.body;

    // Validate required fields
    if (!name || !message_type || !message) {
      return res.status(400).json({
        msg: "الاسم، نوع الرسالة، والمحتوى مطلوبين"
      });
    }

    try {
      const connection = await this.app.pool.getConnection();
      await connection.execute(
        `INSERT INTO contact_messages (name, phone_number, email, message_type, message)
         VALUES (?, ?, ?, ?, ?)`,
        [
          name,
          phone_number || null,
          email || null,
          message_type,
          message
        ]
      );

      res.status(201).json({ msg: "تم إرسال الرسالة بنجاح" });

    } catch (err) {
      console.error("Contact form error:", err.message);
      res.status(500).json({ msg: "حدث خطأ في الخادم" });
    }
  }
};
