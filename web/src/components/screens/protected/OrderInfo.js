import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";

import { store } from "../../../store";
import moment from "moment";
import { useLocation, useNavigate } from "react-router-dom";

const SPACING = 50;

const columns = [
    { field: "orderNumber", headerName: "#Order", width: 100 },
    { field: "status", headerName: "Status", width: 100 },
    { field: "orderDate", headerName: "Order Date", width: 110 },
    { field: "sendingDate", headerName: "Sending Date", width: 110 },
    { field: "deliveryDate", headerName: "Delivery Date", width: 110 },
    { field: "quantity", headerName: "Total Quantity", width: 100 },
  ];
  if (cdlUser) {
    columns.push(
      { field: "carrier", headerName: "Carrier", width: 130 },
      { field: "packingSlip", headerName: "Tracking Number", width: 130 },
      { field: "comment", headerName: "Comment", width: 130 },
    );
  }

export const ScreenOrders = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const studyId = location.state?.studyId;
  const centerId = location.state?.centerId;
  const centerNumber = location.state?.centerNumber;
  const studyName = location.state?.studyName;
  const cdlUser = useSelector(
    (state) =>
      state.user.user.organization === "CDL"
  );

  React.useEffect(() => {
      store.dispatch(getOrder(orderId));
  }, [orderId]);

  // Map over the orders and format the dates
  const orderWithFormattedDates = (order) => ({
    studycode: order.Center?.Study?.cdlStudyCode,
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    orderDate: moment(order.orderDate).format("DD/MM/YYYY"),
    centerNumber: order.Center.centerNumber,
    sendingDate:
      order.shipments.length > 0
        ? moment(order.shipments[0].sendingDate).format("DD/MM/YYYY")
        : null,
    deliveryDate:
      order.shipments.length > 0
        ? moment(order.shipments[0].deliveryDate).format("DD/MM/YYYY")
        : null,
    quantity: order.totalQuantity,
    carrier: order.shipments.length > 0 ? order.shipments[0].carrier : null,
    packingSlip:
      order.shipments.length > 0 ? order.shipments[0].packingSlip : null,
    comment: order.comment,
  });

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "80vh" }}>
          <DataGrid
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={orderWithFormattedDates}
            columns={columns}
            loading={isLoading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 20 },
              },
            }}
            pageSizeOptions={[10, 20]}
            checkboxSelection
          />
        </div>
      </Paper>
    </Grid>
  );
};
