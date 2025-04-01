import jsPDF from "jspdf";
import "jspdf-autotable";
import { addLogoToPdf } from "./utils/PdfUtils";

export const printSampleShipmentOrder = (data) => {
  console.log(data);
  const pdf = new jsPDF("p", "mm", "a4"); // A4 size page of PDF
  const logoHeight = addLogoToPdf(pdf);
  const pageWidth = pdf.internal.pageSize.getWidth();

  const pageCenter = pdf.internal.pageSize.getWidth() / 2;
  pdf.setFontSize(12);
  const text = "Sample Shipment order form";
  const textHeight = 12;
  let y = logoHeight + 30;
  const leftMargin = 10;
  const rectWidth = pageWidth - leftMargin * 2;

  pdf.setFillColor(173, 216, 230);
  pdf.rect(leftMargin, y - textHeight, rectWidth, textHeight, "F");

  const textY = y - textHeight + pdf.internal.getLineHeight() / 2;
  pdf.text(text.toUpperCase(), pageCenter, textY, { align: "center" });

  pdf.setFontSize(10);

  // Define column widths
  const leftColumnWidth = pageWidth * 0.3; // 30% of page width
  const rightColumnStart = leftMargin + leftColumnWidth + 5; // Start of the right column

  // Shipment Details
  y += 10;
  pdf.text("Shipment Number:", leftMargin, y);
  pdf.text(data?.shipmentNumber, rightColumnStart, y);
  y += 6;
  pdf.text("Status:", leftMargin, y);
  pdf.text(data?.status, rightColumnStart, y);
  y += 6;
  pdf.text("Shipping Address:", leftMargin, y);
  pdf.text(data?.address, rightColumnStart, y);
  y += 12;

  // Transport Information
  pdf.text("Transport Information:", leftMargin, y);
  y += 6;
  pdf.text("Expected Shipping Date:", leftMargin, y);
  pdf.text(
    `${data.expectedShippingDate}, between ${data.pickUpSampleStartTime} and ${data.pickUpSampleEndTime}`,
    rightColumnStart,
    y
  );
  y += 12;

  // Person Requesting Shipment
  pdf.text("Person Requesting Shipment:", leftMargin, y);
  pdf.text(
    `${data.user?.firstname} ${data.user?.name}`,
    rightColumnStart,
    y
  );
  y += 6;
  pdf.text("Email:", leftMargin, y);
  pdf.text(data.user?.email, rightColumnStart, y);
  y += 12;

  // Patient Table Title
  pdf.setFontSize(12);
  pdf.text("Patient and Analysis Details", pageWidth / 2, y, {
    align: "center",
  });
  y += 6;

  // Patient Table Data
  const tableData = [];
  data.patients?.forEach((patient) => {
    patient.analyses?.forEach((analysis) => {
      tableData.push([
        patient.selectedPatient,
        analysis.selectedAnalysisName,
        analysis.analysisType,
        analysis.selectedVisits.join(", "),
        analysis.destination,
        analysis.shippingTemperature,
        analysis.totalSamples,
      ]);
    });
  });

  pdf.autoTable({
    startY: y,
    head: [
      [
        "Patient ID",
        "Analysis",
        "Primary/Backup",
        "Visits",
        "Destination",
        "Shipping Temp",
        "Total Samples",
      ],
    ],
    body: tableData,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [173, 216, 230] },
    columnStyles: {
      0: { cellWidth: 25 }, // Patient ID
      1: { cellWidth: 35 }, // Analysis
      2: { cellWidth: 25 }, // Primary/Backup
      3: { cellWidth: 40 }, // Visits
      4: { cellWidth: 30 }, // Destination
      5: { cellWidth: 30 }, // Shipping Temp
      6: { cellWidth: 25 }, // Total Samples
    },
  });

  // Save PDF
  pdf.save(`sample_shipment_order_${data.shipmentNumber}.pdf`);
};