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
import Swal from "sweetalert2";
import { instance } from "../../../axios";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

export const ScreenShippingInfo = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const order = useSelector((state) => state.order.order);
  const orderId = location.state?.orderId;
  const [isLoading, setIsLoading] = React.useState(true);
  const centerNumber = location.state?.centerNumber;
  const studyCode = location.state?.studyCode;
  const shipmentIndex = location.state.shipmentIndex;
  const [shipment, setShipment] = React.useState(null);
  const [packages, setPackages] = React.useState([]);
  const [deliveryDate, setDeliveryDate] = React.useState(shipment?.deliveryDate || new Date().toISOString().split("T")[0]);
  
  React.useEffect(() => {
    instance.get(`/shipment/${order.shipments[shipmentIndex].id}`).then((res) => {
            setShipment(res.data);

      // Extract the package details
      const packageDetails = res.data.packageDetails.match(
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
    });
  }, [order.shipments, shipmentIndex]);

  const confirmDelivery = async () => {
    const result = await Swal.fire({
      title: "Are you confirming the delivery?",
      showCancelButton: true,
      confirmButtonText: "Yes, confirm it",
      confirmButtonColor: "#1e3179",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        await instance.put(`/shipment/${shipment.id}`, {
          ...shipment,
          status: "delivered",
          deliveryDate: deliveryDate,
        });

        // Update productions status to 'at center'
        const updateProductions = shipment.productions?.map((production) =>
          instance.put(`/production/${production.id}`, {
            status: "at center",
          })
        );
        await Promise.all(updateProductions);

        // Update the order status
        let orderStatus = "partially delivered";
        const totalShippedQuantity = order.shipments.reduce(
          (sum, shipment) => sum + shipment.shippedQuantity,
          0
        );

        if (totalShippedQuantity === order.totalQuantity) {
          orderStatus = "delivered";
        }

        await instance.put(`/order/${order.id}`, {
          ...order,
          status: orderStatus,
        });

        Swal.fire({
          title: "Confirmed!",
          text: "The shipment has been confirmed.",
          icon: "success",
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
        });

        navigate("/order", { state: { orderId, order, centerNumber, studyCode } });
      } catch (error) {
        console.error(error);
        Swal.fire({
          title: "Error!",
          text: "An error occurred. Please try again.",
          icon: "error",
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
        });
      }
    }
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
    (supply) => supply.Material.type === "documents"
  );

  const CustomDataGrid = ({ rows, headerName }) => {
    const columns = [
      {
        field: "materialName",
        headerName: headerName,
        flex: 0.2,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        valueGetter: (params) => params.row.Material.name,
      },
      {
        field: "quantity",
        headerName: "Needed Quantity",
        flex: 0.1,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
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
        flex: 0.2,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        valueGetter: (params) => {
          const productionsWithSameMaterial =
            shipment?.productions.filter(
              (production) => production.materialId === params.row.Material.id
            ) || [];
          const references = productionsWithSameMaterial?.map(
            (production) => production.reference
          );
          return references.join(", ");
        },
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
                // onClick={() => {
                //   printCdlTracking();
                // }}
                style={{ padding: "16px 32px", margin: "16px" }}
              >
                PRINT CDL TRACKING
              </Button>
               <Button
               variant="contained"
               color="primary"
               size="large"
               // onClick={() => {
               //   printPackingList();
               // }}
               style={{ padding: "16px 32px", margin: "16px" }}
             >
               PRINT PACKING LIST
             </Button>
             <Button
               variant="contained"
               color="primary"
               size="large"
               // onClick={() => {
               //   printShippingLabel();
               // }}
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
              />
              <CustomDataGrid
                rows={materialsTypeMaterial}
                headerName="Material"
              />
              <CustomDataGrid rows={materialsTypeSupply} headerName="Supply" />
              <CustomDataGrid
                rows={materialsTypeReagent}
                headerName="Reagent"
              />
              <CustomDataGrid
                rows={materialsTypeDocuments}
                headerName="Document"
              />
            </div>
          </Box>
        </div>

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

          <Grid container spacing={2} style={{ marginTop: "12px" }}>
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
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                label="Packing Slip"
                name="packingSlip"
                value={shipment?.packingSlip}
                fullWidth
                disabled
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                label="Number of Packages"
                type="number"
                name="numPackages"
                value={packages.length}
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
            {Array.from({ length: packages.length }, (_, index) => (
              <React.Fragment key={index}>
                <Grid item xs={3}>
                  <Typography variant="body1">Package {index + 1}:</Typography>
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
          <TextField
            value="PERSON IN CHARGE OF SHIPPING"
            InputProps={{
              readOnly: true,
            }}
            inputProps={{
              style: { textAlign: "center" },
            }}
            fullWidth
            style={{ marginBottom: "16px", marginTop: "16px" }}
          />
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <TextField
                label="Name"
                value={
                  shipment?.shippedBy?.firstname +
                  " " +
                  shipment?.shippedBy?.name
                }
                InputProps={{
                  readOnly: true,
                }}
                inputProps={{
                  style: { textAlign: "center" },
                }}
                fullWidth
                disabled
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                label="Email"
                value={shipment?.shippedBy?.email}
                InputProps={{
                  readOnly: true,
                }}
                inputProps={{
                  style: { textAlign: "center" },
                }}
                fullWidth
                disabled
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                label="Date"
                value={dayjs(shipment?.sendingDate).format('DD/MM/YYYY')}
                InputProps={{
                  readOnly: true,
                }}
                inputProps={{
                  style: { textAlign: "center" },
                }}
                fullWidth
                disabled
              />
            </Grid>
          </Grid>

          <Grid
            container
            spacing={2}
            style={{ marginTop: "8px" }}
            justifyContent="center"
          >
            <Grid item xs={4}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Delivery Date"
                type="date"
                name="deliveryDate"
                value={dayjs(deliveryDate)}
                onChange={(newValue) => {
                  setDeliveryDate(newValue);
                }}
                InputLabelProps={{
                  shrink: true,
                }}
                maxDate={dayjs()} // restricts user from selecting a date after today
                fullWidth
                disabled={shipment?.status === "delivered"}
              />
            </LocalizationProvider>
            </Grid>
            {shipment?.status === "shipped" && (
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={() => {
                  confirmDelivery();
                }}
                style={{ padding: "16px 88px", margin: "16px" }}
              >
                Confirm delivery
              </Button>
            )}
            {shipment?.status === "delivered" && (
              <Button
                variant="contained"
                color="primary"
                size="large"
                // onClick={() => {
                //   handleAOR();
                // }}
                style={{ padding: "16px 88px", margin: "16px" }}
              >
                COMPLETE THE AOR
              </Button>
            )}
          </Grid>
        </Box>
      </Paper>
    </Grid>
  );
};
