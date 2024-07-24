import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import logo from "./../../images/cdl-pharma.png";
import { addLogoToPdf, generatePdfFromCanvas } from "./utils/PdfUtils";

export const printCdlTracking = (order, shipment, studyCode, centerNumber) => {
  const packingList = document.getElementById("packing-list");
  const shipmentInformation = document.getElementsByClassName(
    "shipping-information"
  )[0];

  const pdf = new jsPDF("p", "mm", "a4"); // A4 size page of PDF
  const logoHeight = addLogoToPdf(pdf);
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const pageCenter = pdf.internal.pageSize.getWidth() / 2;
  pdf.setFontSize(14);
  const text =
    "Shipping file of sampling kits, specific materials and documents";
  const textWidth = pdf.getStringUnitWidth(text) * 14;
  const textHeight = 14;
  const x = (pageWidth - textWidth) / 2;
  const y = logoHeight + 30;

  pdf.setFillColor(200, 200, 200); // Set fill color to light grey
  pdf.rect(x, y - textHeight, textWidth, textHeight, "F"); // Draw a filled rectangle behind the text

  const textY = y - textHeight + pdf.internal.getLineHeight() / 2;
  pdf.text(text, pageCenter, textY, { align: "center" });

  pdf.setFontSize(10);
  const leftMargin = 10;
  const middleColumn = 120;
  const leftColumn = 60;
  const rightColumn = pageWidth / 2 + 50;

  // Study and Center Number row
  pdf.text(`Study:`, leftMargin, logoHeight + 35);
  pdf.text(studyCode, leftColumn, logoHeight + 35);
  pdf.text(`Center Number:`, middleColumn, logoHeight + 35);
  pdf.text(centerNumber, rightColumn, logoHeight + 35);

  // Placed by and Shipped by row
  pdf.text(`Placed by:`, leftMargin, logoHeight + 40);
  pdf.text(
    `${order.placedBy.firstname} ${order.placedBy.name}`,
    leftColumn,
    logoHeight + 40
  );
  pdf.text(`Shipped by:`, middleColumn, logoHeight + 40);
  pdf.text(
    `${shipment.shippedBy.firstname} ${shipment.shippedBy.name}`,
    rightColumn,
    logoHeight + 40
  );

  // Address row
  const addressParts = order.shippingAddress.split(",");
  const country = addressParts[addressParts.length - 1].trim();
  pdf.text(`Country:`, leftMargin, logoHeight + 45);
  pdf.text(country, leftColumn, logoHeight + 45);

  html2canvas(packingList).then((canvas) => {
    const yOffsetAfterFirstElement = generatePdfFromCanvas(
      canvas,
      logoHeight + 50,
      pdf
    );
    const margin = 5; // Margin between packing list and shipment information
    html2canvas(shipmentInformation).then((canvas) => {
      generatePdfFromCanvas(canvas, yOffsetAfterFirstElement + margin, pdf);
      pdf.save(`cdltracking_${order.orderNumber}.pdf`);
    });
  });

  const bottomMargin = 10;
  const lineHeight = 5;
  const checkboxSize = 3;

  let currentY = pageHeight - bottomMargin - 7 * lineHeight;
  function formatDate(isoDateString) {
    const date = new Date(isoDateString);
    return `${String(date.getDate()).padStart(2, "0")}/${String(
      date.getMonth() + 1
    ).padStart(2, "0")}/${date.getFullYear()}`;
  }

  const formattedPreparationDate = formatDate(shipment.preparationDate);
  const formattedSendingDate = formatDate(shipment.sendingDate);
  const formattedCarrierOrderDate = formatDate(shipment.carrierOrderDate);
  const formattedOrderDate = formatDate(order.orderDate);

  // Preparation date and sending date row
  pdf.text(`Preparation date:`, 10, currentY);
  pdf.text(formattedPreparationDate, leftColumn, currentY);
  pdf.text(`Sending date:`, 120, currentY);
  pdf.text(formattedSendingDate, rightColumn, currentY);
  currentY += lineHeight;

  // Carrier order date and carrier name row
  pdf.text(`Carrier order date:`, 10, currentY);
  pdf.text(formattedCarrierOrderDate, leftColumn, currentY);
  pdf.text(`Carrier name:`, 120, currentY);
  pdf.text(shipment.carrier, rightColumn, currentY);
  currentY += lineHeight;

  // Airwaybill row
  pdf.text(`Airwaybill:`, 10, currentY);
  pdf.text(shipment.packingSlip, leftColumn, currentY);

  currentY += lineHeight;

  // Email to recipient row
  pdf.setFontSize(10);
  pdf.text("Email to recipient:", 10, currentY);
  pdf.rect(60, currentY - checkboxSize, checkboxSize, checkboxSize); // Checkbox
  pdf.text("Yes", 65, currentY);
  pdf.rect(80, currentY - checkboxSize, checkboxSize, checkboxSize); // Checkbox
  pdf.text("No", 85, currentY);

  pdf.text("Email to client:", 120, currentY);
  pdf.rect(rightColumn, currentY - checkboxSize, checkboxSize, checkboxSize); // Checkbox 'Yes'
  pdf.text("Yes", rightColumn + 5, currentY);
  pdf.rect(
    rightColumn + 20,
    currentY - checkboxSize,
    checkboxSize,
    checkboxSize
  ); // Checkbox 'No'
  pdf.text("No", rightColumn + 25, currentY);

  currentY += lineHeight;
  pdf.text("Date of delivery from carrier:", 10, currentY);
  pdf.text("Date of AOR:", 120, currentY);

  currentY += lineHeight;
  pdf.text(`Order date:`, 10, currentY);
  pdf.text(formattedOrderDate, leftColumn, currentY);
  pdf.text("First supply:", 120, currentY);
  pdf.rect(rightColumn, currentY - checkboxSize, checkboxSize, checkboxSize); // Checkbox
  pdf.text("Yes", rightColumn + 5, currentY);
};

export const printPackingList = (shipment, studyCode, cdlStudyCode, order, centerNumber) => {
  const element = document.getElementById("packing-list");

  html2canvas(element).then((canvas) => {
    const pdf = new jsPDF("p", "mm", "a4"); // A4 size page of PDF
    const logoHeight = addLogoToPdf(pdf);

    const sendingDate = new Date(shipment.sendingDate);
    const formattedDate = `${sendingDate
      .getDate()
      .toString()
      .padStart(2, "0")}/${(sendingDate.getMonth() + 1)
      .toString()
      .padStart(2, "0")}/${sendingDate.getFullYear()}`;

    const pageCenter = pdf.internal.pageSize.getWidth() / 2; // Calculate the center of the page
    pdf.setFontSize(20);
    pdf.text("PACKING LIST", pageCenter, logoHeight + 30, {
      align: "center",
    });
    // line under title
    pdf.line(
      10,
      logoHeight + 35,
      pdf.internal.pageSize.getWidth() - 10,
      logoHeight + 35
    );

    // Frame dimensions
    const frameX = pageCenter - 50;
    const frameY = logoHeight + 40;
    const frameWidth = 100;
    const frameHeight = 25;
    // Set the stroke color to black
    pdf.setDrawColor(0, 0, 0); // RGB color

    // Draw the frame
    pdf.rect(frameX, frameY, frameWidth, frameHeight).stroke();

    pdf.setFontSize(12);
    pdf.text(`Study ${studyCode}`, pageCenter, logoHeight + 45, {
      align: "center",
    });
    pdf.text(`CDL code : ${cdlStudyCode}`, pageCenter, logoHeight + 50, {
      align: "center",
    });
    pdf.text(
      `Order ${order?.orderNumber} - ${formattedDate} `,
      pageCenter,
      logoHeight + 55,
      { align: "center" }
    );
    pdf.text(`Center ${centerNumber}`, pageCenter, logoHeight + 60, {
      align: "center",
    });

    generatePdfFromCanvas(canvas, logoHeight + 80, pdf);
    pdf.save(`PackingList_${order.orderNumber}.pdf`);
  });
};

export const printShippingLabel = (order, shipment) => {
  const doc = new jsPDF();

  const width = 50;
  const aspectRatio = 310 / 63; // image dimensions
  const height = width / aspectRatio;

  // Parameters: ImageData, Format, X, Y, Width, Height
  doc.addImage(logo, "PNG", 10, 10, width, height);

  // Sender
  doc.setFontSize(14);
  doc.text("SENDER:", 10, 40);
  // Draw underline for "SENDER:"
  doc.line(10, 42, 70, 42); // Adjust x2 according to the desired length

  doc.setFontSize(12);
  doc.text("CDL PHARMA ", 10, 50);
  doc.text("34 RUE PEYSSONNEL", 10, 55);
  doc.text("13003 MARSEILLE", 10, 60);
  doc.text("FRANCE", 10, 65);
  doc.text(shipment.shippedBy.firstname.toUpperCase() + " " + shipment.shippedBy.name.toUpperCase(), 10, 70);
  doc.text("+33 04 96 20 96 25", 10, 75);
  doc.text(shipment.shippedBy.email, 10, 80);

  // Recipient
  doc.setFontSize(14);
  doc.text("RECIPIENT:", 110, 40);
  // Draw underline for "RECIPIENT:"
  doc.line(110, 42, 170, 42); // Adjust x2 according to the desired length

  doc.setFontSize(12);

  const addressLines = [
    `${order.hospital}`, // Hospital
    `${order.street || ""}`, // Street
    order.ward ? `Ward: ${order.ward}` : "", // Ward (optional)
    order.building ? `Building: ${order.building}` : "", // Building (optional)
    order.floor ? `Floor: ${order.floor}` : "", // Floor (optional)
    `${order.zipcode} ${order.shippingAddress.split(",")[0]}`, // Zipcode + City
    `${order.shippingAddress.split(",")[1].trim()}`, // Country
    `Name: ${order.contactName}`, // Contact Name
    `Phone: ${order.contactPhone}`, // Contact Phone
    `EMAIL: ${order.contactEmail}`, // Contact Email
  ];
  const filteredAddressLines = addressLines.filter(line => line);
  
  filteredAddressLines.forEach((line, index) => {
    const isEmail = line.startsWith("EMAIL:");
    doc.text(isEmail ? line : line.toUpperCase(), 110, 50 + index * 5); 
  });
  doc.save("ShippingLabel.pdf"); // save the PDF
};

export const printAorForm = (order, shipment, centerNumber, study) => {
  const pdf = new jsPDF("p", "mm", "a4"); // A4 size page of PDF
  const logoHeight = addLogoToPdf(pdf);
  const pageWidth = pdf.internal.pageSize.getWidth();

  const pageCenter = pdf.internal.pageSize.getWidth() / 2;
  pdf.setFontSize(12);
  const text = "ACKNOWLEDGEMENT OF RECEIPT FORM";
  const textWidth = pdf.getStringUnitWidth(text) * 12;
  const textHeight = 12;
  const x = (pageWidth - textWidth) / 2;
  const y = logoHeight + 30;

  pdf.setFillColor(200, 200, 200);
  pdf.rect(x, y - textHeight, textWidth, textHeight, "F");

  const textY = y - textHeight + pdf.internal.getLineHeight() / 2;
  pdf.text(text, pageCenter, textY, { align: "center" });

  pdf.setFontSize(10);
  const leftMargin = 10;
  const middleColumn = 120;
  const leftColumn = 50;
  const rightColumn = pageWidth / 2 + 40;

  const addressParts = order.shippingAddress.split(", ");
  const city = addressParts[0];
  const country = addressParts[1];
  const hospital = order.hospital;

  // Study row
  pdf.text(`Study:`, leftMargin, logoHeight + 35);
  pdf.text(study?.sponsorStudyCode, leftColumn, logoHeight + 35);
  pdf.text(study?.cdlStudyCode, rightColumn, logoHeight + 35);

  // Center Number and Hospital row
  pdf.text(`Center Number:`, leftMargin, logoHeight + 40);
  pdf.text(centerNumber, leftColumn, logoHeight + 40);
  pdf.text(`Hospital:`, middleColumn, logoHeight + 40);
  pdf.text(hospital, rightColumn, logoHeight + 40);

  // City and Country row
  pdf.text(`City:`, leftMargin, logoHeight + 45);
  pdf.text(city, leftColumn, logoHeight + 45);
  pdf.text(`Country:`, middleColumn, logoHeight + 45);
  pdf.text(country, rightColumn, logoHeight + 45);

  // Define the rectangle's position and dimensions
  const rectX = leftMargin;
  const rectY = logoHeight + 50;
  const rectWidth = pdf.internal.pageSize.getWidth() - 2 * leftMargin;
  const rectHeight = 25;

  // Draw the rectangle
  pdf.rect(rectX, rectY, rectWidth, rectHeight);

  // Add the title
  const title = "Instructions:";
  pdf.text(title, rectX + 5, rectY + 5);

  // Define the instructions text
  const instructions = [
    "After reception of material and/or documents please :",
    "- check the presence and the quantity received",
    "- complete this form",
    "- send this form to CDL Pharma by email to order@cdlpharma.com",
  ].join("\n");

  // Split the instructions text into multiple lines
  const splitInstructions = pdf.splitTextToSize(instructions, rectWidth - 10);

  // Add the split text to the PDF
  pdf.text(splitInstructions, rectX + 5, rectY + 10);

  const tableData = order.Supplies.map((supply) => {
    const materialName = supply.Material.name;
    const shippingQuantity =
      shipment?.productions?.filter(
        (production) => production.materialId === supply.Material.id
      ).length || 0;

    return {
      materialName,
      shippingQuantity,
      receivedQuantity: "",
      materialConform: "", // checkbox will be drawn separately
    };
  });

  pdf.autoTable({
    head: [
      [
        "Material Name",
        "Sent Quantity",
        "Received Quantity",
        "Material Conform?",
      ],
    ],
    body: tableData.map((item) => [
      item.materialName,
      item.shippingQuantity,
      item.receivedQuantity,
      item.materialConform,
    ]),
    startY: 90,
    columnStyles: {
      0: { cellWidth: "55%" },
      1: { cellWidth: "15%" },
      2: { cellWidth: "15%" },
      3: { cellWidth: "15%" },
    },
    didDrawCell: function (data) {
      // Draw checkboxes
      if (data.section === "body" && data.column.index === 3) {
        const cell = data.cell;
        const checkboxSize = 4;
        const x = cell.x + cell.width / 2 - checkboxSize / 2;
        const y = cell.y + cell.height / 2 - checkboxSize / 2;
        pdf.rect(x, y, checkboxSize, checkboxSize);
      }

      // Draw vertical lines
      if (data.section === "body" || data.section === "head") {
        const cell = data.cell;
        pdf.line(
          cell.x + cell.width,
          cell.y,
          cell.x + cell.width,
          cell.y + cell.height
        );
      }
    },
  });

  // Get the y-coordinate of the bottom of the table
  const tableBottomY = pdf.autoTable.previous.finalY;

  // Define the position and dimensions of the comment section
  const commentSectionX = leftMargin;
  const commentSectionY = tableBottomY + 10;
  const commentSectionWidth = pdf.internal.pageSize.getWidth() - 2 * leftMargin;
  const commentSectionHeight = 20;

  // Draw the comment section
  pdf.rect(
    commentSectionX,
    commentSectionY,
    commentSectionWidth,
    commentSectionHeight
  );

  // Add the title
  const commentTitle = "Comments:";
  pdf.text(commentTitle, commentSectionX + 5, commentSectionY + 5);


  pdf.text("PERSON IN CHARGE OF RECEPTION", 10, commentSectionY + commentSectionHeight + 5);
  // Define the position of the input fields
  const inputFieldY = commentSectionY + commentSectionHeight + 10;

  // Add the "Name:" and "Date:" labels
  pdf.text("Name:", 10, inputFieldY);
  pdf.text("Date:", 120, inputFieldY);

  pdf.text("Email: ", 10, inputFieldY + 5);
  pdf.text("Signature:", 120, inputFieldY + 5);

  pdf.text("Phone:", 10, inputFieldY + 10);

  pdf.save("AorForm.pdf");
};
