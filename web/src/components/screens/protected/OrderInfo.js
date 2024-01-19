import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { DataGrid } from "@mui/x-data-grid";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import Button from "@mui/material/Button";
import { format } from "date-fns";
import * as React from "react";
import { useSelector } from "react-redux";
import { store } from "../../../store";
import { getOrder } from "../../../redux/actions/order";
import { useLocation, useNavigate } from "react-router-dom";
import { instance } from "../../../axios";
import Swal from "sweetalert2";

export const ScreenOrderInfo = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const orderId = location.state?.orderId;
  const order = useSelector((state) => state.order.order);
  console.log(order);
  const user = useSelector((state) => state.user.user);
  const adminUser = user.role === "admin";
  const cdlUser = user.organization === "CDL";
  const centerUser = user.organization === "Center";
  const [isLoading, setIsLoading] = React.useState(true);
  const centerNumber = order?.Center?.centerNumber;
  const centerId = order?.centerId;
  console.log(centerId);
  const studyCode = cdlUser ? order?.Center?.Study?.cdlStudyCode : order?.Center?.Study?.sponsorStudyCode;

  const handleShipment = () => {
    navigate('/shipping/new', { state: { order, orderId, centerNumber, studyCode } });
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case "placed":
        return "CDL has been notified of your order and will confirm it as soon as possible.";
      case "confirmed":
        return "Your order has been confirmed and will be sent shortly.";
      case "shipped":
        return "Your order has been shipped. Please allow 3 working days for delivery.";
      case "delivered":
        //TODO : Add link to confirm reception (AOR)
        return "Your order has been delivered. Please confirm reception.";
      default:
        return null;
    }
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "2-digit", day: "2-digit" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const materialsTypeMaterial = order?.Supplies.filter(
    (supply) => supply.Material.type === "material"
  );
  const materialsTypeSupply = order?.Supplies.filter(
    (supply) => supply.Material.type === "supply"
  );
  const materialsTypeReagent = order?.Supplies.filter(
    (supply) => supply.Material.type === "reagent"
  );
  const materialsTypeDocuments = order?.Supplies.filter(
    (supply) => supply.Material.type === "documents"
  );

  const CustomDataGrid = ({ rows, headerName }) => {
    const columns = [
      {
        field: "materialName",
        headerName: headerName,
        flex: 0.8,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        valueGetter: (params) => params.row.Material.name,
      },
      {
        field: "quantity",
        headerName: "Quantity",
        flex: 0.2,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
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

  const confirmOrder = async () => {
    const confirmationDate = new Date();
    const confirmedById = user.id;

    try {
      const response = await instance({
        method: "PUT",
        url: `/order/${orderId}`,
        data: {
          status: "confirmed",
          confirmedById,
          confirmationDate,
        },
      });

      if (response.status === 200) {
        Swal.fire({
          title: "Success!",
          text: "The order was successfully confirmed",
          icon: "success",
          timer: 2000,
          timerProgressBar: true,
          confirmButtonColor: "#1e3179",
        }).then(() => {
          window.location.reload();
        });
      } else {
        console.error("Failed to update order");
      }
    } catch (error) {
      console.error("An error occurred while updating the order:", error);
    }
  };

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
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="simple table">
              <TableBody>
                <TableRow>
                <TableCell>Study</TableCell> 
    <TableCell>Center Number</TableCell>
                  <TableCell>Order Number</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Order Date</TableCell>
                  {order.status === "confirmed" && (
                    <TableCell>Confirmation Date</TableCell>
                  )}
                  {order.status === "sent" && (
                    <TableCell>Sending Date</TableCell>
                  )}
                  {(order.status === "delivered" ||
                    order.status === "received") && (
                    <TableCell>Delivery Date</TableCell>
                  )}
                  <TableCell>Material Quantity</TableCell>
                  {order.comment && <TableCell>Comment</TableCell>}
                </TableRow>
                <TableRow>
                <TableCell>{studyCode}</TableCell> 
    <TableCell>{centerNumber}</TableCell> 
                  <TableCell>{order.orderNumber}</TableCell>
                  <TableCell>{order.status}</TableCell>
                  <TableCell>
                    {format(new Date(order.orderDate), "dd/MM/yyyy")}
                  </TableCell>
                  {order.status === "confirmed" && (
                    <TableCell>
                      {order.confirmationDate
                        ? format(new Date(order.confirmationDate), "dd/MM/yyyy")
                        : ""}
                    </TableCell>
                  )}
                  {order.status === "sent" && (
                    <TableCell>
                      {order.sendingDate
                        ? format(new Date(order.sendingDate), "dd/MM/yyyy")
                        : ""}
                    </TableCell>
                  )}
                  {(order.status === "delivered" ||
                    order.status === "received") && (
                    <TableCell>
                      {/* TODO : DELIVERY DATE IS SHIPMENT.DELIVERYDATE  */}
                      {order.deliveryDate
                        ? format(new Date(order.deliveryDate), "dd/MM/yyyy")
                        : ""}
                    </TableCell>
                  )}
                  <TableCell>{order.totalQuantity}</TableCell>
                  {order.comment && <TableCell>{order.comment}</TableCell>}
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
          {centerUser && getStatusMessage(order.status) && (
            <div
              style={{
                color: "#0c5460",
                backgroundColor: "#d1ecf1",
                borderColor: "#bee5eb",
                padding: "10px",
                margin: "15px",
                border: "1px solid transparent",
                borderRadius: "4px",
                textAlign: "center",
              }}
            >
              {getStatusMessage(order.status)}
            </div>
          )}

          {cdlUser && order.status === "confirmed" && (
            <Button
              variant="contained"
              size="large"
              color="primary"
              style={{
                padding: "16px 88px",
                marginTop: "1rem",
                display: "block",
                marginLeft: "auto",
                marginRight: "auto",
              }}
              onClick={handleShipment}
            >
              Add shipping information
            </Button>
          )}
          <Box sx={{ p: 2 }}>
            <TextField
              value="SHIPPING ADDRESS"
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />

            <TextField
              value={order.shippingAddress}
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
              multiline
              maxRows={4}
            />
          </Box>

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

          <Box sx={{ p: 2 }}>
            <Box mb={4}>
              <TextField
                value="PERSON WHO PLACED THIS ORDER"
                InputProps={{
                  readOnly: true,
                }}
                inputProps={{
                  style: { textAlign: "center" },
                }}
                fullWidth
                style={{ marginBottom: "8px" }}
              />
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <TextField
                    label="Name"
                    value={order.placedBy.firstname + " " + order.placedBy.name}
                    InputProps={{
                      readOnly: true,
                    }}
                    inputProps={{
                      style: { textAlign: "center" },
                    }}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Email"
                    value={order.placedBy.email}
                    InputProps={{
                      readOnly: true,
                    }}
                    inputProps={{
                      style: { textAlign: "center" },
                    }}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Date"
                    value={formatDate(order.orderDate)}
                    InputProps={{
                      readOnly: true,
                    }}
                    inputProps={{
                      style: { textAlign: "center" },
                    }}
                    fullWidth
                  />
                </Grid>
              </Grid>
            </Box>
            {order.confirmedById && (
              <Box mb={4}>
                <TextField
                  value="PERSON WHO CONFIRMED THIS ORDER"
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                  style={{ marginBottom: "8px" }}
                />
                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <TextField
                      label="Name"
                      value={
                        order.confirmedBy?.firstname +
                        " " +
                        order.confirmedBy?.name
                      }
                      InputProps={{
                        readOnly: true,
                      }}
                      inputProps={{
                        style: { textAlign: "center" },
                      }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Email"
                      value={order.confirmedBy?.email}
                      InputProps={{
                        readOnly: true,
                      }}
                      inputProps={{
                        style: { textAlign: "center" },
                      }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Date"
                      value={formatDate(order.confirmationDate)}
                      InputProps={{
                        readOnly: true,
                      }}
                      inputProps={{
                        style: { textAlign: "center" },
                      }}
                      fullWidth
                    />
                  </Grid>
                </Grid>
              </Box>
            )}
            {/* If order has a shipment & cdlUser */}
            {order.shipments && order.shipments.length > 0 && cdlUser && (
              <Box mb={4}>
                <TextField
                  value="PERSON WHO SENT THIS ORDER"
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                  style={{ marginBottom: "8px" }}
                />
                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <TextField
                      label="Name"
                      value={
                        order.shipments[0].shipedBy?.firstname +
                        " " +
                        order.shipments[0].shipedBy?.name
                      }
                      InputProps={{
                        readOnly: true,
                      }}
                      inputProps={{
                        style: { textAlign: "center" },
                      }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Email"
                      value={order.shipments[0].shipedBy?.email}
                      InputProps={{
                        readOnly: true,
                      }}
                      inputProps={{
                        style: { textAlign: "center" },
                      }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Date"
                      value={formatDate(order.shipments[0].sendingDate)}
                      InputProps={{
                        readOnly: true,
                      }}
                      inputProps={{
                        style: { textAlign: "center" },
                      }}
                      fullWidth
                    />
                  </Grid>
                </Grid>
              </Box>
            )}
            {order.deliveryDate && cdlUser && (
              <Box mb={4}>
                <TextField
                  value="PERSON WHO RECEIVED THIS ORDER"
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                  style={{ marginBottom: "8px" }}
                />
                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <TextField
                      label="Name"
                      value={
                        order.sentBy?.firstname +
                        " " +
                        order.sentBy?.name
                      }
                      InputProps={{
                        readOnly: true,
                      }}
                      inputProps={{
                        style: { textAlign: "center" },
                      }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Email"
                      value={order.sentBy?.email}
                      InputProps={{
                        readOnly: true,
                      }}
                      inputProps={{
                        style: { textAlign: "center" },
                      }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      label="Date"
                      value={formatDate(order.shippedDate)}
                      InputProps={{
                        readOnly: true,
                      }}
                      inputProps={{
                        style: { textAlign: "center" },
                      }}
                      fullWidth
                    />
                  </Grid>
                </Grid>
              </Box>
            )}
            {adminUser && order.status === "placed" && (
              <Grid container item xs={12} justifyContent={"space-between"}>
                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  style={{ padding: "16px 88px" }}
                >
                  CANCEL ORDER
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  style={{ padding: "16px 88px" }}
                >
                  ASK FOR CHANGES
                </Button>

                <Button
                  variant="contained"
                  size="large"
                  color="primary"
                  style={{ padding: "16px 88px" }}
                  onClick={confirmOrder}
                >
                  Confirm Order
                </Button>
              </Grid>
            )}
          </Box>
        </div>
      </Paper>
    </Grid>
  );
};
