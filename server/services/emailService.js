const nodemailer = require("nodemailer");
const path = require("path");

const config = require(path.join(__dirname, "..", "config", "config.json"));

const transporter = nodemailer.createTransport({
  host: config.smtp,
  port: config.smtpPort,
  secure: false, 
  tls: {
    ciphers: "SSLv3",
  },
});

const getCenterDetailsById = async (models, centerId) => {
  const center = await models.Center.findOne({ where: { id: centerId } });
  if (!center) {
    return { centerNumber: "Unknown", cdlStudyCode: "Unknown" };
  }

  const study = await models.Study.findOne({ where: { id: center.studyId } });
  const cdlStudyCode = study ? study.cdlStudyCode : "Unknown";

  return { centerNumber: center.centerNumber, cdlStudyCode };
};

const getUserDetailsById = async (models, userId) => {
  const user = await models.User.findOne({ where: { id: userId } });
  if (!user) {
    return { name: "Unknown", firstname: "Unknown" };
  }
  return { name: user.name, firstname: user.firstname };
};

const sendOrderNotification = async (models, order) => {
  const { centerNumber, cdlStudyCode } = await getCenterDetailsById(
    models,
    order.centerId
  );

  const { name, firstname } = await getUserDetailsById(models, order.UserId);

  const mailOptions = {
    from: config.email,
    to: config.emailTest,
    subject: `New Order : ${
        order.orderNumber
      } - Study: ${cdlStudyCode}, Center: ${centerNumber}`,
    html: `
    <h2>New order for center ${centerNumber} - Study  ${cdlStudyCode}</h2>
    <p>A new order has been placed with the following details:</p>
    <table style="border-collapse: collapse; width: 100%;">
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Order Number</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${
          order.orderNumber
        }</td>
      </tr>
          <tr>
      <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Order Placed By</th>
      <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${firstname + " " +  name}</td>
    </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Order Date</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${new Date(
          order.orderDate
        ).toLocaleString()}</td>
      </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Shipping Address</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${
          order.shippingAddress
        }</td>
      </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Contact at center</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${
          order.contactName
        }</td>
      </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Contact Phone & Email</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${
          order.contactPhone } - ${ order.contactEmail
        }</td>
      </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Comment</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${
          order.comment || "Not provided"
        }</td>
      </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">First Supply ?</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${
          order.isFirstSupply ? "Yes" : "No"
        }</td>
      </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Demo kit ?</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${
          order.isDemokit ? "Yes" : "No"
        }</td>
      </tr>
    </table>
    <p><strong>Please <a href="https://portal.cdlpharma.com/orders" style="color: #1a73e8; text-decoration: none;">log in</a> to see the order and confirm it.</strong></p>
    <p>This email was sent automatically by CDL Portal, do not reply.</p> 
    <p><strong>CDL Pharma</strong> </p>
  `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully");
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

module.exports = { sendOrderNotification };
