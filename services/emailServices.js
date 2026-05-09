const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASS
  }
});

const sendSecurityEmail = async (to, subject, message) => {
  try {
    await transporter.sendMail({
      from: `"Security Team" <${process.env.EMAIL}>`,
      to,
      subject,
      text: message
    });
  } catch (error) {
    console.error("Email sending failed:", error);
  }
};

module.exports = { sendSecurityEmail };
