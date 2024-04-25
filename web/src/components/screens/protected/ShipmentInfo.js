import { Grid, Paper, Box, TextField } from "@mui/material";
import { LinearProgress, Button, InputAdornment } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { Typography } from "@material-ui/core";
import * as React from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import ReadOnlyTextField from "../../ui/ReadOnlyTextField";
import { store } from "../../../store";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getOrder } from "../../../redux/actions/order";
import OrderTable from "../../ui/OrderTable";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import UserInfo from "../../ui/UserInfo";
import jsPDF from "jspdf";
import "jspdf-autotable";
import html2canvas from "html2canvas";
import logo from "../../../images/cdl-pharma.png";
import {
  getShipmentById,
  updateShipmentDelivery,
  updateShipmentStatus,
} from "../../../services/shipmentService";
import { updateProductionStatus } from "../../../services/productionService";
import { updateOrderStatus } from "../../../services/orderService";
import {
  showErrorAlert,
  showSuccessAlert,
  showWarningAlert,
} from "../../ui/utils/AlertUtils";

export const ScreenShippingInfo = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const order = useSelector((state) => state.order.order);
  const orderId = location.state?.orderId;
  const centerId = location.state?.centerId;
  const [isLoading, setIsLoading] = React.useState(true);
  const centerNumber = location.state?.centerNumber;
  const studyCode = location.state?.studyCode;
  const shipmentIndex = location.state.shipmentIndex;
  const [shipment, setShipment] = React.useState(null);
  const [packages, setPackages] = React.useState([]);
  const [deliveryDate, setDeliveryDate] = React.useState(
    new Date().toISOString().split("T")[0]
  );
  const study = useSelector((state) =>
    state.study.studies.find((study) => study.cdlStudyCode === studyCode)
  );

  React.useEffect(() => {
    const fetchShipment = async () => {
      const fetchedShipment = await getShipmentById(
        order.shipments[shipmentIndex].id
      );
      setShipment(fetchedShipment);

      // Extract the package details
      const packageDetails = fetchedShipment.packageDetails.match(
        /pkg \d+: \d+ l, \d+ h, \d+ w, \d+.\d+ vw/g
      );
      // Convert into an array of objects with length, height, width and volumetric weight
      const packages = packageDetails?.map((detail) => {
        const parts = detail.split(" ");
        return {
          length: parseInt(parts[2]),
          height: parseInt(parts[4]),
          width: parseInt(parts[6]),
          volumetricWeight: parseFloat(parts[8]),
        };
      });
      setPackages(packages);
    };

    fetchShipment();
  }, [order.shipments, shipmentIndex]);

  const generatePdfFromCanvas = (canvas, yOffset, pdf) => {
    const imgData = canvas.toDataURL("image/png");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imageWidth = canvas.width;
    const imageHeight = canvas.height;

    const ratio =
      imageWidth / imageHeight >= (pageWidth - 20) / pageHeight
        ? (pageWidth - 20) / imageWidth // subtract 20 for left and right margins
        : pageHeight / imageHeight;

    const scaledWidth = imageWidth * ratio;
    const scaledHeight = imageHeight * ratio;

    pdf.addImage(imgData, "PNG", 10, yOffset, scaledWidth, scaledHeight);

    // Return the y-offset for the next element
    return yOffset + scaledHeight;
  };

  const addLogoToPdf = (pdf) => {
    const logoWidth = 50;
    const logoAspectRatio = 310 / 63; // image dimensions
    const logoHeight = logoWidth / logoAspectRatio;
    pdf.addImage(logo, "PNG", 10, 10, logoWidth, logoHeight);
    return logoHeight;
  };

  const printCdlTracking = () => {
    const packingList = document.getElementById("packing-list");
    const shipmentInformation = document.getElementsByClassName(
      "shipping-information"
    )[0];

    const pdf = new jsPDF("p", "mm", "a4"); // A4 size page of PDF
    const logoHeight = addLogoToPdf(pdf);

    const pageCenter = pdf.internal.pageSize.getWidth() / 2;
    pdf.setFontSize(16);
    pdf.text(
      "Shipping file of sampling kits, specific materials and documents",
      pageCenter,
      logoHeight + 30,
      { align: "center" }
    );
    pdf.line(
      10,
      logoHeight + 35,
      pdf.internal.pageSize.getWidth() - 10,
      logoHeight + 35
    ); // line under title

    pdf.setFontSize(12);
    pdf.text(
      `Study: ${studyCode} - Center Number: ${centerNumber}`,
      pageCenter,
      logoHeight + 45,
      { align: "center" }
    );
    pdf.text(
      `Placed by: ${order.placedBy.firstname} ${order.placedBy.name}`,
      pageCenter,
      logoHeight + 55,
      { align: "center" }
    );
    pdf.text(
      `Shipped by: ${shipment.shippedBy.firstname} ${shipment.shippedBy.name}`,
      pageCenter,
      logoHeight + 65,
      { align: "center" }
    );

    html2canvas(packingList).then((canvas) => {
      const yOffsetAfterFirstElement = generatePdfFromCanvas(
        canvas,
        logoHeight + 75,
        pdf
      );
      html2canvas(shipmentInformation).then((canvas) => {
        generatePdfFromCanvas(canvas, yOffsetAfterFirstElement, pdf);
        pdf.save(`cdltracking_${order.orderNumber}.pdf`);
      });
    });
  };

  const printPackingList = () => {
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

      pdf.line(
        10,
        logoHeight + 35,
        pdf.internal.pageSize.getWidth() - 10,
        logoHeight + 35
      ); // line under title

      pdf.setFontSize(12); // Set font size for study code
      pdf.text(`Study ${study.sponsorStudyCode}`, pageCenter, logoHeight + 45, {
        align: "center",
      });
      pdf.text(
        `Order ${order.orderNumber} - ${formattedDate} `,
        pageCenter,
        logoHeight + 55,
        { align: "center" }
      );
      pdf.text(`Center ${centerNumber}`, pageCenter, logoHeight + 65, {
        align: "center",
      });

      generatePdfFromCanvas(canvas, logoHeight + 80, pdf);

      pdf.save(`PackingList_${order.orderNumber}.pdf`);
    });
  };

  const printShippingLabel = (order, centerNumber) => {
    const doc = new jsPDF();

    const width = 50;
    const aspectRatio = 310 / 63; // image dimensions
    const height = width / aspectRatio;

    // Parameters: ImageData, Format, X, Y, Width, Height
    doc.addImage(logo, "PNG", 10, 10, width, height);

    // Sender
    doc.setFontSize(14);
    doc.text("Sender:", 10, 40);
    doc.setFontSize(12);
    doc.text("CDL PHARMA ", 10, 45);
    doc.text("34 RUE PEYSSONNEL", 10, 50);
    doc.text("13003 MARSEILLE", 10, 55);
    doc.text("FRANCE", 10, 60);

    // Recipient
    doc.setFontSize(14);
    doc.text("Recipient:", 110, 40);
    doc.setFontSize(12);

    // Split the address into components
    const addressComponents = order.shippingAddress
      .split(",")
      .map((component) => component.trim().toUpperCase());

    // Format the address lines
    const addressLines = [
      `${addressComponents[0]}, ${addressComponents[1]}`, // ward and Floor
      `${addressComponents[2]}`, // Building
      `${addressComponents[3]}`, // hospital
      `${addressComponents[4] || ""}`, // Street
      [addressComponents[5], addressComponents[6], addressComponents[7]]
        .filter((component) => component)
        .join(", "),
    ];

    addressLines.forEach((line, index) => {
      doc.text(line, 110, 45 + index * 5);
    });
    doc.text(
      `Contact Phone: ${order.contactPhone}`,
      110,
      45 + addressLines.length * 5
    );
    doc.save("ShippingLabel.pdf"); // save the PDF
  };

  const handleLostShipment = async () => {
    const result = await showWarningAlert(
      "You are about to mark the shipment as lost. This action is not reversible"
    );

    if (result.isConfirmed) {
      try {
        await updateShipmentStatus(
          shipment,
          "lost",
          "Shipment lost - " + new Date().toLocaleDateString()
        );

        // Update productions status to 'lost'
        const updateProductions = shipment.productions?.map((production) =>
          updateProductionStatus(
            production.id,
            "lost",
            null,
            null,
            "Lost as shipment lost on " + new Date().toLocaleDateString()
          )
        );
        await Promise.all(updateProductions);

        showSuccessAlert("The shipment has been marked as lost");

        navigate("/order", {
          state: { orderId, order, centerNumber, studyCode },
        });
      } catch (error) {
        console.error(error);
        showErrorAlert("An error occurred. Please try again.");
      }
    }
  };

  const confirmDelivery = async () => {
    const result = await showWarningAlert(
      "You're about to confirm the delivery"
    );

    if (result.isConfirmed) {
      try {
        await updateShipmentDelivery(shipment.id, "delivered", deliveryDate);

        // Update productions status to 'at center'
        const updateProductions = shipment.productions?.map((production) =>
          updateProductionStatus(production.id, "at center")
        );
        await Promise.all(updateProductions);

        // Update the order status
        let orderStatus = "delivered 1/2";
        const totalShippedQuantity = order.shipments.reduce(
          (sum, shipment) => sum + shipment.shippedQuantity,
          0
        );

        if (totalShippedQuantity === order.totalQuantity) {
          orderStatus = "delivered";
        }

        await updateOrderStatus(order.id, orderStatus);
        showSuccessAlert("The shipment has been confirmed as delivered");

        navigate("/order", {
          state: { orderId, order, centerNumber, studyCode },
        });
      } catch (error) {
        console.error(error);
        showErrorAlert("An error occurred. Please try again.");
      }
    }
  };

  const handleAOR = () => {
    navigate("/aor-form", {
      state: {
        orderId,
        order,
        centerNumber,
        studyCode,
        shipmentIndex,
        centerId,
      },
    });
  };

  const seeAOR = () => {
    navigate("/aor", {
      state: {
        orderId,
        order,
        centerNumber,
        studyCode,
        shipmentIndex,
        centerId,
      },
    });
  };

  const materialsTypeMaterial = order.Supplies.filter(
    (supply) => supply.Material.type === "material"
  );
  const materialsTypeSupply = order.Supplies.filter(
    (supply) => supply.Material.type === "supply"
  );
  const materialsTypeReagent = order.Supplies.filter(
    (supply) => supply.Material.type === "reagent"
  );
  const materialsTypeDocuments = order.Supplies.filter(
    (supply) => supply.Material.type === "document"
  );

  const CustomDataGrid = ({ rows, headerName }) => {
    const columns = [
      {
        field: "materialName",
        headerName: headerName,
        flex: 0.3,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        valueGetter: (params) => params.row.Material.name,
      },
      {
        field: "shippingQuantity",
        headerName: "Sent Quantity",
        flex: 0.1,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params) => {
          const productionsWithSameMaterial =
            shipment?.productions?.filter(
              (production) => production.materialId === params.row.Material.id
            ) || [];
          return <div>{productionsWithSameMaterial.length}</div>;
        },
      },
      {
        field: "productionsSent",
        headerName: "Selected Productions",
        flex: 0.3,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        valueGetter: (params) => {
          const productionsWithSameMaterial =
            shipment?.productions.filter(
              (production) => production.materialId === params.row.Material.id
            ) || [];
          const references = productionsWithSameMaterial?.map(
            (production) =>
              `(${production.batchNumber}) ${production.reference}`
          );
          return references.join(", ");
        },
        renderCell: (params) => (
          <div style={{ whiteSpace: "normal", wordWrap: "break-word" }}>
            {params.value}
          </div>
        ),
      },
    ];

    if (rows.length === 0) {
      return <div></div>;
    }

    return (
      <DataGrid
        slots={{
          noRowsOverlay: NoRowOverlay,
          loadingOverlay: LinearProgress,
        }}
        rows={rows}
        columns={columns}
        initialState={{
          pagination: {
            paginationModel: { page: 0, pageSize: 30 },
          },
        }}
        pageSizeOptions={[30, 50]}
        disableSelectionOnClick
        rowHeight={40}
        hideFooter
        autoHeight
      />
    );
  };

  // fetch order
  React.useEffect(() => {
    store.dispatch(getOrder(orderId)).then(() => setIsLoading(false));
  }, [orderId]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "auto" }}>
          <OrderTable
            order={order}
            studyCode={studyCode}
            centerNumber={centerNumber}
          />
          {shipment?.status === "shipped" && (
            <Grid container justifyContent="space-around">
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={() => {
                  printCdlTracking();
                }}
                style={{ padding: "16px 32px", margin: "16px" }}
              >
                PRINT CDL TRACKING
              </Button>
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={() => {
                  printPackingList();
                }}
                style={{ padding: "16px 32px", margin: "16px" }}
              >
                PRINT PACKING LIST
              </Button>
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={() => {
                  printShippingLabel(order, centerNumber);
                }}
                style={{ padding: "16px 32px", margin: "16px" }}
              >
                PRINT SHIPPING LABEL
              </Button>
            </Grid>
          )}
          <ReadOnlyTextField
            title="SHIPPING ADDRESS"
            value={order.shippingAddress}
            multiline
            maxRows={4}
          />

          <Box sx={{ p: 2 }}>
            <div style={{ width: "100%" }}>
              <TextField
                value="MATERIAL ORDER"
                InputProps={{
                  readOnly: true,
                }}
                inputProps={{
                  style: { textAlign: "center" },
                }}
                fullWidth
              />{" "}
              <div id="packing-list">
                <CustomDataGrid
                  rows={materialsTypeMaterial}
                  headerName="Material"
                />
                <CustomDataGrid
                  rows={materialsTypeSupply}
                  headerName="Supply"
                />
                <CustomDataGrid
                  rows={materialsTypeReagent}
                  headerName="Reagent"
                />
                <CustomDataGrid
                  rows={materialsTypeDocuments}
                  headerName="Document"
                />{" "}
              </div>
            </div>
          </Box>

          <Box className="shipping-information" sx={{ p: 2 }}>
            <TextField
              value="SHIPPING INFORMATION"
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />

            <Grid container spacing={2} style={{ marginTop: "4px" }}>
              <Grid item xs={4}>
                <TextField
                  label="Preparation Date"
                  type="date"
                  name="preparationDate"
                  value={shipment?.preparationDate?.split("T")[0] || ""}
                  InputLabelProps={{
                    shrink: true,
                  }}
                  fullWidth
                  disabled
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Sending Date"
                  type="date"
                  name="sendingDate"
                  value={shipment?.sendingDate?.split("T")[0] || ""}
                  InputLabelProps={{
                    shrink: true,
                  }}
                  fullWidth
                  disabled
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Carrier Order Date"
                  type="date"
                  name="carrierOrderDate"
                  value={shipment?.carrierOrderDate?.split("T")[0] || ""}
                  InputLabelProps={{
                    shrink: true,
                  }}
                  fullWidth
                  disabled
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Carrier Name"
                  fullWidth
                  name="carrier"
                  value={shipment?.carrier}
                  disabled
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Air Waybill"
                  name="packingSlip"
                  value={shipment?.packingSlip}
                  fullWidth
                  disabled
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Number of Packages"
                  type="number"
                  name="numPackages"
                  value={packages?.length}
                  fullWidth
                  disabled
                />
              </Grid>
            </Grid>
            <Grid
              container
              spacing={2}
              alignItems="center"
              style={{ marginTop: "8px" }}
            >
              {Array.from({ length: packages?.length }, (_, index) => (
                <React.Fragment key={index}>
                  <Grid item xs={3}>
                    <Typography variant="body1">
                      Package {index + 1}:
                    </Typography>
                  </Grid>
                  <Grid item xs={2}>
                    <TextField
                      label="Length"
                      type="number"
                      value={packages[index]?.length}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">cm</InputAdornment>
                        ),
                      }}
                      fullWidth
                      disabled
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <TextField
                      label="Height"
                      type="number"
                      value={packages[index]?.height}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">cm</InputAdornment>
                        ),
                      }}
                      fullWidth
                      disabled
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <TextField
                      label="Width"
                      type="number"
                      value={packages[index]?.width}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">cm</InputAdornment>
                        ),
                      }}
                      fullWidth
                      disabled
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <TextField
                      label="Volumetric Weight"
                      value={packages[index]?.volumetricWeight}
                      type="number"
                      InputProps={{
                        readOnly: true,
                        endAdornment: (
                          <InputAdornment position="end">kg</InputAdornment>
                        ),
                      }}
                      fullWidth
                      disabled
                    />
                  </Grid>
                </React.Fragment>
              ))}
            </Grid>
          </Box>
          <Box sx={{ p: 2 }}>
            {shipment?.comment && (
              <TextField
                id="comment"
                name="comment"
                label="Comment"
                multiline
                rows={3}
                fullWidth
                sx={{ m: 2 }}
                value={shipment?.comment}
              />
            )}
            <UserInfo
              title="PERSON IN CHARGE OF SHIPPING"
              user={shipment?.shippedBy}
              date={dayjs(shipment?.sendingDate).format("DD/MM/YYYY")}
            />
            {shipment?.receivedBy && (
              <UserInfo
                title="PERSON IN CHARGE OF RECEPTION"
                user={shipment?.receivedBy}
                date={dayjs(shipment?.confirmedDeliveryDate).format(
                  "DD/MM/YYYY"
                )}
              />
            )}
            <Grid
              container
              spacing={2}
              style={{ marginTop: "8px" }}
              justifyContent="center"
              alignItems={"center"}
              textAlign={"center"}
            >
              {shipment?.status === "shipped" && (
                <>
                  <Grid item xs={6}>
                    <Button
                      variant="contained"
                      color="primary"
                      size="large"
                      onClick={handleLostShipment}
                      style={{
                        padding: "16px",
                        marginBottom: "4px",
                        width: "350px",
                      }}
                    >
                      Shipment lost
                    </Button>
                  </Grid>
                  <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        label="Delivery Date"
                        type="date"
                        name="deliveryDate"
                        value={dayjs(deliveryDate)}
                        onChange={setDeliveryDate}
                        maxDate={dayjs()} // restricts user from selecting a date after today
                        sx={{ width: "350px" }} // max width to prevent DatePicker from becoming too wide
                        variant="filled"
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={6}>
                    <Button
                      variant="contained"
                      color="secondary"
                      size="large"
                      onClick={() => {
                        navigate("/order", {
                          state: { orderId, order, centerNumber, studyCode },
                        });
                      }}
                      style={{
                        padding: "16px",
                        marginBottom: "4px",
                        width: "350px",
                      }}
                    >
                      Back to order
                    </Button>
                  </Grid>
                  <Grid item xs={6}>
                    <Button
                      variant="contained"
                      color="primary"
                      size="large"
                      onClick={confirmDelivery}
                      style={{
                        padding: "16px",
                        marginBottom: "4px",
                        width: "350px",
                      }}
                    >
                      Confirm delivery
                    </Button>
                  </Grid>
                </>
              )}
              {shipment?.deliveryDate && (
                <Grid item xs={4}>
                  <TextField
                    label="Delivery Date"
                    fullWidth
                    name="deliveryDate"
                    value={dayjs(shipment?.deliveryDate).format("DD/MM/YYYY")}
                    disabled
                  />
                </Grid>
              )}
              {shipment?.status === "delivered" && (
                <Grid item xs={6}>
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    onClick={handleAOR}
                    style={{
                      padding: "16px",
                      marginBottom: "4px",
                      width: "350px",
                    }}
                  >
                    COMPLETE THE AOR
                  </Button>
                </Grid>
              )}
              {shipment?.status === "received" && (
                <Grid item xs={6}>
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    onClick={seeAOR}
                    style={{
                      padding: "16px",
                      marginBottom: "4px",
                      width: "350px",
                    }}
                  >
                    SEE THE AOR
                  </Button>
                </Grid>
              )}
            </Grid>
          </Box>
        </div>
      </Paper>
    </Grid>
  );
};
