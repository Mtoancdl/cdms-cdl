import jsPDF from "jspdf";
import "jspdf-autotable";
import { addLogoToPdf } from "./utils/PdfUtils";
import dayjs from "dayjs";

export const printSampleShipmentOrder = (sampleShipment, study ) => {
  const pdf = new jsPDF("p", "mm", "a4"); // A4 size page of PDF
  console.log("study", study);
  const logoHeight = addLogoToPdf(pdf);
  const pageWidth = pdf.internal.pageSize.getWidth();

  const pageCenter = pdf.internal.pageSize.getWidth() / 2;
  pdf.setFontSize(12);
  const text = "Sample Shipment Order Form";
  const textHeight = 12;
  let y = logoHeight + 30;
  let leftMargin = 10;
  const rectWidth = pageWidth - leftMargin * 2;

  pdf.setFillColor(173, 216, 230);
  pdf.rect(leftMargin, y - textHeight, rectWidth, textHeight, "F");

  const textY = y - textHeight + pdf.internal.getLineHeight() / 2;
  pdf.text(text.toUpperCase(), pageCenter, textY, { align: "center" });

  y += 10;
  // Sponsor Study Code  + Sponsor name in parentheses
  pdf.setFontSize(10);
  pdf.text(`Study Code: ${sampleShipment.studyCode}`, leftMargin, y);
  pdf.text(
    `Sponsor: ${study.sponsorName} (${study.sponsorCode})`,
    leftMargin + 100,
    y
  );
  y += 6;
  // CDL study code 
  pdf.text(`CDL Study Code: ${study.cdlStudyCode}`, leftMargin, y);

  // Center and underline "Samples Pick Up Address"
  pdf.setFontSize(12);
  pdf.text("Samples Pick Up Address", pageCenter, y, { align: "center" });
  const textWidth = pdf.getTextWidth("Samples Pick Up Address");
  pdf.line(
    pageCenter - textWidth / 2,
    y + 1,
    pageCenter + textWidth / 2,
    y + 1
  ); // Underline
  y += 10;

  leftMargin = 15;
  pdf.setFontSize(10);
  let columnY = y;
  // Column 1
  pdf.text("Reference:", leftMargin, y);
  pdf.text(sampleShipment?.reference, leftMargin + 25, y);
  y += 6;

  pdf.text("Center:", leftMargin, y);
  pdf.text(sampleShipment?.address?.centerNumber || "N/A", leftMargin + 25, y);
  y += 6;

  pdf.text("Ward:", leftMargin, y);
  pdf.text(sampleShipment?.address?.ward || "N/A", leftMargin + 25, y);
  y += 6;

  pdf.text("Street:", leftMargin, y);
  pdf.text(sampleShipment?.address?.street || "N/A", leftMargin + 25, y);
  y += 6;

  pdf.text("City:", leftMargin, y);
  pdf.text(sampleShipment?.address?.city || "N/A", leftMargin + 25, y);
  y += 12;

  // Column 2
  const columnX = leftMargin + 90; // Start the second column further right
  pdf.text("Hospital:", columnX, columnY);
  pdf.text(sampleShipment?.address?.hospital || "N/A", columnX + 20, columnY);
  columnY += 6;

  pdf.text("Building:", columnX, columnY);
  pdf.text(sampleShipment?.address?.building || "N/A", columnX + 20, columnY);
  columnY += 6;

  pdf.text("Floor:", columnX, columnY);
  pdf.text(sampleShipment?.address?.floor || "N/A", columnX + 20, columnY);
  columnY += 6;

  pdf.text("Zipcode:", columnX, columnY);
  pdf.text(sampleShipment?.address?.zipcode || "N/A", columnX + 20, columnY);
  columnY += 6;

  pdf.text("Country:", columnX, columnY);
  pdf.text(sampleShipment?.address?.country || "N/A", columnX + 20, columnY);
  y = columnY + 12; // Update Y for the next section

  // Center and underline "Samples to Ship"
  pdf.setFontSize(12);
  pdf.text("Samples to Ship", pageCenter, y, { align: "center" });
  const samplesTextWidth = pdf.getTextWidth("Samples to Ship");
  pdf.line(
    pageCenter - samplesTextWidth / 2,
    y + 1,
    pageCenter + samplesTextWidth / 2,
    y + 1
  ); // Underline
  y += 10;

  // Iterate through patients and create a section for each
  sampleShipment.patients?.forEach((patient, patientIndex) => {
    // Add a section title for the patient
    pdf.setFontSize(12);
    pdf.text(`Patient ID: ${patient.number}`, leftMargin, y);
    y += 6;

    // Prepare table data for the patient's analyses
    const tableData = [];
    patient.samples?.forEach((sample) => {
      tableData.push([
        sample.analysis?.name,
        sample.sampleType ? "Primary" : "Backup",
        sample.visits?.map((visit) => visit.name).join(", "),
        sample.analysis.temperature?.name,
        sample.quantitySent,
      ]);
    });

    // Add the table for the patient
    pdf.autoTable({
      startY: y,
      head: [
        [
          "Analysis",
          "Primary/Backup",
          "Visits",
          "Shipping Temp",
          "Total Samples",
        ],
      ],
      body: tableData,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: {
        fillColor: [173, 216, 230],
        textColor: 0,
        fontSize: 10,
        fontStyle: "normal",
      },
      columnStyles: {
        0: { cellWidth: 35 }, // Analysis
        1: { cellWidth: 35 }, // Primary/Backup
        2: { cellWidth: 40 }, // Visits
        3: { cellWidth: 30 }, // Shipping Temp
        4: { cellWidth: 25 }, // Total Samples
      },
    });

    // Update the Y position for the next patient
    y = pdf.lastAutoTable.finalY + 10;

    // Add a page break if the content exceeds the page height
    if (y > pdf.internal.pageSize.getHeight() - 20) {
      pdf.addPage();
      y = 10; // Reset Y position for the new page
    }
  });
  // Transport Information
  // Center and underline "Transport Information"
  pdf.setFontSize(12);
  pdf.text("Transport Information", pageCenter, y, { align: "center" });
  const transportTextWidth = pdf.getTextWidth("Transport Information");
  pdf.line(
    pageCenter - transportTextWidth / 2,
    y + 1,
    pageCenter + transportTextWidth / 2,
    y + 1
  ); // Underline
  y += 10;
  pdf.setFontSize(10);
  pdf.text("Expected Shipping Date:", leftMargin, y);

  // Format the date and time
  const formattedDate = dayjs(sampleShipment.expectedShippingDate).format("DD MMM YYYY");
  const formattedPickupStart = sampleShipment.pickupStart.slice(0, 5); // Remove seconds
  const formattedPickupEnd = sampleShipment.pickupEnd.slice(0, 5); // Remove seconds

  pdf.text(
    `${formattedDate}, between ${formattedPickupStart} and ${formattedPickupEnd}`,
    leftMargin + 50,
    y
  );
  y += 12;

  // Person Requesting Shipment
  // Center and underline "Person Requesting Shipment"
  pdf.setFontSize(12);
  pdf.text("Person Requesting Shipment", pageCenter, y, { align: "center" });
  const personTextWidth = pdf.getTextWidth("Person Requesting Shipment");
  pdf.line(
    pageCenter - personTextWidth / 2,
    y + 1,
    pageCenter + personTextWidth / 2,
    y + 1
  ); // Underline
  y += 10;
  pdf.setFontSize(10);
  pdf.text("Name:", leftMargin, y);
  pdf.text(`${sampleShipment.address.contactName}`, leftMargin + 50, y);
  y += 6;
  pdf.text("Email:", leftMargin, y);
  pdf.text(sampleShipment.address.contactEmail, leftMargin + 50, y);
  y += 6;
  pdf.text("Phone:", leftMargin, y);
  pdf.text(sampleShipment.address.contactPhone, leftMargin + 50, y);
  y += 6;
  pdf.text("Date:", leftMargin, y);
  // format sampleShipment.sendingDate
  const formattedSendingDate = dayjs(sampleShipment.sendingDate).format("DD MMM YYYY");
  pdf.text(formattedSendingDate, leftMargin + 50, y);

  y += 12;

  // Save PDF
  pdf.save(
    `sample_shipment_order_${sampleShipment.address.centerNumber}_${sampleShipment.reference}.pdf`
  );
};

export const printSampleShipmentConfirmation = (
  sampleShipment,
  shipmentOrder,
  study
) => {
  const pdf = new jsPDF("p", "mm", "a4"); // A4 size page of PDF
  const logoHeight = addLogoToPdf(pdf);
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageCenter = pageWidth / 2;

  sampleShipment.patients?.forEach((patient, patientIndex) => {
    let y = logoHeight + 30;
    let leftMargin = 10;
    const rectWidth = pageWidth - leftMargin * 2;

    // Header
    pdf.setFontSize(12);
    const text = "Sample Shipment Confirmation Form";
    const textHeight = 12;
    pdf.setFillColor(173, 216, 230);
    pdf.rect(leftMargin, y - textHeight, rectWidth, textHeight, "F");
    const textY = y - textHeight + pdf.internal.getLineHeight() / 2;
    pdf.text(text.toUpperCase(), pageCenter, textY, { align: "center" });
    y += 10;

    // Study info
    pdf.setFontSize(10);
    pdf.text(`Study Code: ${study.sponsorStudyCode}`, leftMargin, y);
    pdf.text(`Sponsor: (${study.sponsorName})`, leftMargin + 100, y);
    y += 6;
    pdf.text(`CDL Study Code: ${study.cdlStudyCode}`, leftMargin, y);
    y += 6;

    // Shipment Information
    pdf.setFontSize(12);
    pdf.text("Shipment Information", pageCenter, y, { align: "center" });
    const shipmentInfoTextWidth = pdf.getTextWidth("Shipment Information");
    pdf.line(
      pageCenter - shipmentInfoTextWidth / 2,
      y + 1,
      pageCenter + shipmentInfoTextWidth / 2,
      y + 1
    );
    y += 10;

    leftMargin = 15;
    const rightColumnX = leftMargin + 70;
    pdf.setFontSize(10);
    let infoY = y;

    // Row 1: Reference | Center
    pdf.text("Reference:", leftMargin, infoY);
    pdf.text(sampleShipment?.reference || "N/A", leftMargin + 25, infoY);
    pdf.text("Center:", rightColumnX, infoY);
    pdf.text(sampleShipment?.address?.centerNumber || "N/A", rightColumnX + 25, infoY);
    infoY += 6;

    // Row 2: Carrier | Delivery Place
    pdf.text("Carrier:", leftMargin, infoY);
    pdf.text(shipmentOrder?.carrier || "N/A", leftMargin + 25, infoY);
    pdf.text("Delivery Place:", rightColumnX, infoY);
    pdf.text(
      sampleShipment?.address?.deliveryPlace || "N/A",
      rightColumnX + 25,
      infoY
    );
    infoY += 6;

    // Row 3: Airwaybill
    pdf.text("Airwaybill:", leftMargin, infoY);
    pdf.text(
      shipmentOrder?.airwaybill || sampleShipment?.airwaybill || "N/A",
      leftMargin + 25,
      infoY
    );
    infoY += 12;

    y = infoY;

    pdf.text("Pickup Date:", leftMargin, y);
    const formattedPickupDate = dayjs(sampleShipment.pickupDate).format("DD MMM YYYY");
    const formattedPickupStart = sampleShipment.pickupStart.slice(0, 5);
    const formattedPickupEnd = sampleShipment.pickupEnd.slice(0, 5);
    pdf.text(
      `${formattedPickupDate}, between ${formattedPickupStart} and ${formattedPickupEnd}`,
      leftMargin + 50,
      y
    );
    y += 12;

    // Patient section
    pdf.setFontSize(12);
    pdf.text(`Patient ID: ${patient.number}`, leftMargin, y);
    y += 6;

    // Table for this patient
    const tableData = [];
    patient.samples?.forEach((sample) => {
      tableData.push([
        sample.analysis?.name,
        sample.sampleType ? "Primary" : "Backup",
        sample.visits?.map((visit) => visit.name).join(", "),
        sample.analysis.temperature?.name,
        sample.quantitySent,
        sample.quantityReceived === null || sample.quantityReceived === undefined
          ? ""
          : sample.quantityReceived,
      ]);
    });

    pdf.autoTable({
      startY: y,
      head: [
        [
          "Analysis",
          "Primary / Backup",
          "Visits",
          "Shipping Temperature",
          "Nb of samples sent",
          "Nb of samples received",
        ],
      ],
      body: tableData,
      styles: {
        fontSize: 8,
        cellPadding: 2,
        lineColor: [0, 0, 0],
        lineWidth: 0.3,
      },
      headStyles: {
        fillColor: [173, 216, 230],
        textColor: 0,
        fontSize: 10,
        fontStyle: "normal",
        lineColor: [0, 0, 0],
        lineWidth: 0.3,
      },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 25 },
        2: { cellWidth: 40 },
        3: { cellWidth: 25 },
        4: { cellWidth: 25 },
        5: { cellWidth: 30 },
      },
    });

    y = pdf.lastAutoTable.finalY + 10;

    // === FRAMEWORK RESERVED TO RECIPIENT RECTANGLE ===
    const frameworkRectTop = y;
    const frameworkRectLeft = leftMargin;
    const frameworkRectWidth = pageWidth - leftMargin * 2;

    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.5);

    // Title for the rectangle
    const frameworkTitle = "FRAMEWORK RESERVED TO RECIPIENT";
    pdf.setFontSize(11);
    const titleWidth = pdf.getTextWidth(frameworkTitle);
    const titleX = pageCenter - titleWidth / 2;
    pdf.text(frameworkTitle, titleX, y + 6);

    y += 12;

    // "Biobanking of samples" title and underline
    pdf.setFontSize(12);
    pdf.text("Biobanking of samples", pageCenter, y, { align: "center" });
    const biobankingTextWidth = pdf.getTextWidth("Biobanking of samples");
    pdf.line(
      pageCenter - biobankingTextWidth / 2,
      y + 1,
      pageCenter + biobankingTextWidth / 2,
      y + 1
    );
    pdf.setFontSize(10);

    y += 6;

    // Biobanking section as a table
    const biobankingRows = [
      [
        "Biobanking Date:",
        shipmentOrder.biobankingDate
          ? dayjs(shipmentOrder.biobankingDate).format("DD MMM YYYY")
          : "",
      ],
      [
        "Biobanking Initials:",
        shipmentOrder.biobankingInitials || "",
      ],
      [
        "Primary Samples Storage Location:",
        shipmentOrder.primaryStorageLocation || "",
      ],
      [
        "Backup Samples Storage Location:",
        shipmentOrder.backupStorageLocation || "",
      ],
      [
        "Comments:",
        shipmentOrder.comments || "",
      ],
    ];

    pdf.autoTable({
      startY: y,
      head: [["", ""]],
      body: biobankingRows,
      styles: { fontSize: 10, cellPadding: 2, minCellHeight: 10 },
      columnStyles: {
        0: { cellWidth: 70 },
        1: { cellWidth: pageWidth - leftMargin * 2 - 70 },
      },
      theme: "plain",
      didDrawCell: function (data) {
        if (
          data.section === "body" &&
          data.column.index === 1 &&
          data.row.index < 4 &&
          !biobankingRows[data.row.index][1]
        ) {
          const { x, y, width, height } = data.cell;
          pdf.rect(x + 1, y + 1, width - 2, height - 2);
        }
        if (
          data.section === "body" &&
          data.column.index === 1 &&
          data.row.index === 4 &&
          !biobankingRows[4][1]
        ) {
          const { x, y, width } = data.cell;
          pdf.rect(x + 1, y + 1, width - 2, 15);
        }
      },
    });

    const frameworkRectBottom = pdf.lastAutoTable.finalY + 10;
    const frameworkRectHeight = frameworkRectBottom - frameworkRectTop;
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.5);
    pdf.rect(frameworkRectLeft, frameworkRectTop, frameworkRectWidth, frameworkRectHeight);

    y = frameworkRectBottom + 10;

    y += 12;

    // Add a page break if not the last patient
    if (patientIndex < sampleShipment.patients.length - 1) {
      pdf.addPage();
    }
  });

  // Save PDF
  pdf.save(
    `sample_shipment_confirmation_${sampleShipment.address.centerNumber}_${sampleShipment.reference}.pdf`
  );
};