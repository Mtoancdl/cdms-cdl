const nodemailer = require("nodemailer");
const path = require("path");

const config = require(path.join(__dirname, "..", "config", "config.json"));

const transporter = nodemailer.createTransport({
  host: config.smtp,
  port: config.smtpPort,
  secure: false,
  tls: {
    rejectUnauthorized: false,
  },
  name: "ablsa.com",
});

const sendWelcomeEmail = async (user, password) => {
  console.log("Sending welcome email to", user.email);
  console.log("provenant de ", config.email);
  const mailOptions = {
    from: config.email,
    to: user.email,
    subject: "Welcome to CDL Portal",
    html: `
      <p>Dear ${user.firstname} ${user.name},</p>
      <p>Your account has been created successfully. Here are your login details:</p>
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Password:</strong> ${password}</p>
      <p>Please <a href="https://portal.cdlpharma.com/login" style="color: #1a73e8; text-decoration: none;">log in</a> to access your account and change your password.</p>
      <p>This email was sent automatically by CDL Portal, do not reply.</p>
      <p><strong>CDL Pharma</strong></p>
    `,
  };
  console.log("mailOptions", mailOptions);

  try {
    await transporter.sendMail(mailOptions);
    console.log("Welcome email sent successfully");
  } catch (error) {
    console.error("Error sending welcome email:", error);
  }
};

const getCenterDetailsById = async (models, centerId) => {
  const center = await models.Center.findOne({ where: { id: centerId } });
  if (!center) {
    return {
      centerNumber: "Unknown",
      cdlStudyCode: "Unknown",
      sponsorStudyCode: "Unknown",
    };
  }

  const study = await models.Study.findOne({ where: { id: center.studyId } });
  const cdlStudyCode = study ? study.cdlStudyCode : "Unknown";
  const sponsorStudyCode = study ? study.sponsorStudyCode : "Unknown";

  return { centerNumber: center.centerNumber, cdlStudyCode, sponsorStudyCode };
};

const getUserDetailsById = async (models, userId) => {
  const user = await models.User.findOne({ where: { id: userId } });
  if (!user) {
    return { name: "Unknown", firstname: "Unknown" };
  }
  return { name: user.name, firstname: user.firstname };
};

const getSuppliesByOrderId = async (models, orderId) => {
  return await models.Supply.findAll({
    where: { orderId },
    include: [
      {
        model: models.Material,
        attributes: ["name"],
      },
    ],
  });
};

const sendOrderNotification = async (models, order) => {
  await new Promise((resolve) => setTimeout(resolve, 20000));

  const { centerNumber, cdlStudyCode, sponsorStudyCode } =
    await getCenterDetailsById(models, order.centerId);

  const { name, firstname } = await getUserDetailsById(models, order.UserId);
  const supplies = await getSuppliesByOrderId(models, order.id);

  const addressParts = [
    order?.hospital,
    order?.ward,
    order?.building ? `Building: ${order.building}` : null,
    order?.street,
    order?.floor ? `Floor: ${order.floor}` : null,
  ];
  const filteredAddress = addressParts
    .filter((part) => part && part.trim() !== "")
    .join(", ");

  const orderDate = new Date(order.orderDate);
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Paris",
  }).format(orderDate);

  const suppliesTable = `
    <table style="border-collapse: collapse; width: 100%;">
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Material Name</th>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Quantity</th>
      </tr>
      ${supplies
        .map(
          (supply) => `
        <tr>
          <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${supply.Material.name}</th>
          <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${supply.quantity}</td>
        </tr>
      `
        )
        .join("")}
    </table>
  `;

  const mailOptions = {
    from: config.email,
    to: config.emailTest,
    subject: `New Order ${cdlStudyCode} Center: ${centerNumber} , order n°${order.orderNumber}`,
    html: `
    <p>A new order has been placed with the following details:</p>
    <table style="border-collapse: collapse; width: 100%;">
     <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Study</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${cdlStudyCode}</td>
      </tr>
       <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Sponsor code</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${sponsorStudyCode}</td>
      </tr>
       <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Center Number</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${centerNumber}</td>
      </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Order Number</th>
              <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">
          ${order.orderNumber}  
          ${order.isFirstSupply ? "(First Supply)" : ""} 
          ${order.isDemokit ? "(Demokit)" : ""}
        </td>
      </tr>
          <tr>
      <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Order Placed By</th>
      <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${
        firstname + " " + name
      }</td>
    </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Order Date</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${formattedDate}</td>
      </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Shipping Address</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${filteredAddress}<br>${
      order?.zipcode + " " + order?.shippingAddress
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
          order.contactPhone
        } - ${order.contactEmail}</td>
      </tr>
      <tr>
        <th style="border: 1px solid #dddddd; text-align: left; padding: 8px;">Comment</th>
        <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${
          order.comment || "Not provided"
        }</td>
      </tr>
    </table>
    <br>
    ${suppliesTable} 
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

module.exports = { sendOrderNotification, sendWelcomeEmail };
