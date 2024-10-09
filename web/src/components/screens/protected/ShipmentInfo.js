import { Grid, Paper, Box, TextField } from "@mui/material";
import { LinearProgress, Button, InputAdornment } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { Typography } from "@material-ui/core";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import * as React from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import ReadOnlyTextField from "../../ui/ReadOnlyTextField";
import { store } from "../../../store";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getOrder, updateOrder } from "../../../redux/actions/order";
import OrderTable from "../../ui/OrderTable";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import UserInfo from "../../ui/UserInfo";
import "jspdf-autotable";
import {
  getShipmentById,
  updateShipmentComment,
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
import {
  printCdlTracking,
  printShippingLabel,
  printPackingList,
  printAorForm,
} from "../../ui/PrintFunctions";

export const ScreenShippingInfo = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const order = useSelector((state) => state.order.order);
  const orderId = location.state?.orderId;
  const centerId = location.state?.centerId;
  const [isLoading, setIsLoading] = React.useState(true);
  const user = useSelector((state) => state.user.user);
  const adminUser = user.role === "admin";
  const centerNumber = location.state?.centerNumber;
  const studyCode = location.state?.studyCode;
  const shipmentIndex = location.state.shipmentIndex;
  const [errorMessage, setErrorMessage] = React.useState("");
  const [shipment, setShipment] = React.useState(null);
  const [comment, setComment] = React.useState("");
  const [packages, setPackages] = React.useState([]);
  const [deliveryDate, setDeliveryDate] = React.useState(
    new Date().toISOString().split("T")[0]
  );
  const study = useSelector((state) =>
    state.study.studies.find((study) => study.cdlStudyCode === studyCode)
  );
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [hospital, setHospital] = React.useState(order?.hospital || "");
  const [ward, setWard] = React.useState(order?.ward || "");
  const [building, setBuilding] = React.useState(order?.building || "");
  const [street, setStreet] = React.useState(order?.street || "");
  const [floor, setFloor] = React.useState(order?.floor || "");
  const [zipcode, setZipcode] = React.useState(order?.zipcode || "");
  const [shippingAddress, setShippingAddress] = React.useState(
    order?.shippingAddress || ""
  );
  const [updateStatus, setUpdateStatus] = React.useState(false);

  const addressParts = [
    order?.hospital,
    order?.ward,
    order?.building ? `Building: ${order.building}` : null,
    order?.street,
    order?.floor ? `Floor: ${order.floor}` : null,
    order?.zipcode,
    order?.shippingAddress,
  ];
  const filteredAddress = addressParts
    .filter((part) => part && part.trim() !== "")
    .join(", ");

  const handleDoubleClick = () => {
    setDialogOpen(true);
  };
  const handleClose = () => {
    setDialogOpen(false);
  };
  const handleSave = async () => {
    if (
      hospital.trim() === "" ||
      street.trim() === "" ||
      zipcode.trim() === "" ||
      shippingAddress.trim() === ""
    ) {
      setErrorMessage(
        "Hospital, Street, Zipcode, City and Country cannot be empty."
      );
      return;
    }
    const updatedOrder = {
      hospital: hospital.trim() !== "" ? hospital : null,
      ward: ward.trim() !== "" ? ward : null,
      building: building.trim() !== "" ? building : null,
      street,
      floor,
      zipcode,
      shippingAddress,
    };

    store.dispatch(updateOrder(order.id, updatedOrder));
    setUpdateStatus((prevStatus) => !prevStatus);
    setErrorMessage("");
    setDialogOpen(false);
    showSuccessAlert("The order address has been updated");
  };

  React.useEffect(() => {
    const fetchShipment = async () => {
      if (order && order.shipments && order.shipments[shipmentIndex]) {
        const fetchedShipment = await getShipmentById(
          order.shipments[shipmentIndex].id
        );
        setShipment(fetchedShipment);

        if (fetchedShipment && fetchedShipment.packageDetails) {
          // Extract the package details
          const packageDetails = fetchedShipment.packageDetails.match(
            /pkg \d+: \d+ l, \d+ h, \d+ w, \d+.\d+ vw/g
          );
          // Convert into an array of objects with length, height, width, and volumetric weight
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
        } else {
          setPackages([]);
        }
      } else {
        console.error("Invalid order or shipment index");
      }
    };

    fetchShipment();
    // eslint-disable-next-line
  }, [order?.shipments, shipmentIndex, updateStatus]);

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
          state: {
            orderId,
            order,
            centerNumber,
            studyCode,
            studyId: study.id,
            centerId,
          },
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
        studyId: study.id,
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
        studyId: study.id,
      },
    });
  };

  const materialsTypeMaterial = order?.Supplies?.filter(
    (supply) => supply.Material.type === "material"
  );
  const materialsTypeSupply = order?.Supplies?.filter(
    (supply) => supply.Material.type === "supply"
  );
  const materialsTypeReagent = order?.Supplies?.filter(
    (supply) => supply.Material.type === "reagent"
  );
  const materialsTypeDocuments = order?.Supplies?.filter(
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

    if (!rows || rows.length === 0) {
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

  React.useEffect(() => {
    if (shipment) {
      setComment(shipment.comment);
    }
  }, [shipment]);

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

          <Grid container justifyContent="space-around">
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={() => {
                printCdlTracking(order, shipment, study, centerNumber);
              }}
              style={{ padding: "16px 32px", margin: "16px" }}
            >
              CDL TRACKING
            </Button>
            {["shipped", "programmed"].includes(shipment?.status) && (
              <>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  onClick={() => {
                    printAorForm(order, shipment, centerNumber, study);
                  }}
                  style={{ padding: "16px 32px", margin: "16px" }}
                >
                  AOR FORM
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  onClick={() => {
                    printPackingList(
                      shipment,
                      study.sponsorStudyCode,
                      studyCode,
                      order,
                      centerNumber
                    );
                  }}
                  style={{ padding: "16px 32px", margin: "16px" }}
                >
                  PACKING LIST
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  onClick={() => {
                    printShippingLabel(order, shipment);
                  }}
                  style={{ padding: "16px 32px", margin: "16px" }}
                >
                  SHIPPING LABEL
                </Button>
              </>
            )}
          </Grid>
          <ReadOnlyTextField
            title="SHIPPING ADDRESS"
            value={filteredAddress}
            multiline
            maxRows={4}
            onDoubleClick={adminUser ? handleDoubleClick : null}
          />
          <Dialog
            PaperProps={{
              style: { padding: "20px" },
            }}
            open={dialogOpen}
            onClose={handleClose}
            aria-hidden={!dialogOpen}
            {...(!dialogOpen && { inert: "true" })}
          >
            <DialogTitle>Edit the shipping address</DialogTitle>
            <DialogContent>
              <TextField
                autoFocus
                margin="dense"
                label="Hospital"
                type="text"
                fullWidth
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
              />
              <TextField
                margin="dense"
                label="Ward"
                type="text"
                fullWidth
                value={ward}
                onChange={(e) => setWard(e.target.value)}
              />
              <TextField
                margin="dense"
                label="Building"
                type="text"
                fullWidth
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
              />
              <TextField
                margin="dense"
                label="Street"
                type="text"
                fullWidth
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
              <TextField
                margin="dense"
                label="Floor"
                type="text"
                fullWidth
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
              />
              <TextField
                margin="dense"
                label="Zipcode"
                type="text"
                fullWidth
                value={zipcode}
                onChange={(e) => setZipcode(e.target.value)}
              />
              <TextField
                margin="dense"
                label="Shipping Address"
                type="text"
                fullWidth
                multiline
                maxRows={4}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
              {errorMessage && (
                <div style={{ color: "red", marginTop: "10px" }}>
                  {errorMessage}
                </div>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClose} color="primary">
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                color="primary"
                variant="contained"
                sx={{ m: 1, padding: "8px 16px" }}
              >
                Save
              </Button>
            </DialogActions>
          </Dialog>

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

          <Box sx={{ p: 2 }}>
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
                  value={shipment?.carrier || ""}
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
                  value={shipment?.packingSlip || ""}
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
                  value={packages?.length || ""}
                  fullWidth
                  disabled
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
            </Grid>
            <Grid
              className="shipping-information"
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
                      value={packages[index]?.length || ""}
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
                      value={packages[index]?.height || ""}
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
                      value={packages[index]?.width || ""}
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
                      value={packages[index]?.volumetricWeight || ""}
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
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <TextField
                id="comment"
                name="comment"
                label="Comment"
                multiline
                rows={4}
                sx={{ m: 1, width: "70%" }}
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                }}
              />
              <Button
                variant="contained"
                color="primary"
                sx={{
                  height: "fit-content",
                  width: "20%",
                  m: 1,
                  padding: "16px",
                }}
                onClick={() => {
                  updateShipmentComment(shipment.id, comment);
                  showSuccessAlert("The comment was successfully updated");
                }}
              >
                Update comment
              </Button>
            </Box>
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
              <Grid item xs={6}>
                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  onClick={() => {
                    navigate("/order", {
                      state: {
                        orderId,
                        order,
                        centerNumber,
                        studyCode,
                        studyId: study.id,
                        centerId,
                      },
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
                    <LocalizationProvider
                      dateAdapter={AdapterDayjs}
                      adapterLocale="en-gb"
                    >
                      <DatePicker
                        label="Delivery Date"
                        type="date"
                        name="deliveryDate"
                        value={dayjs(deliveryDate)}
                        onChange={setDeliveryDate}
                        format="DD/MM/YYYY"
                        maxDate={dayjs()} // restricts user from selecting a date after today
                        sx={{ width: "350px" }} // max width to prevent DatePicker from becoming too wide
                        variant="filled"
                      />
                    </LocalizationProvider>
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
