import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import {
  getOrders,
  getOrdersbyCenter,
  getOrdersbyStudy,
} from "../../../redux/actions/order";
import { store } from "../../../store";
import moment from "moment";
import { useLocation, useNavigate } from "react-router-dom";

const SPACING = 50;

export const ScreenOrders = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const orders = useSelector((state) => state.order.orders);
  const isLoading = useSelector((state) => state.order.isLoadingOrders);
  const studyId = location.state?.studyId;
  console.log("Study ID:", studyId);
  const centerId = location.state?.centerId;
  const centerNumber = location.state?.centerNumber;
  const studyCode = location.state?.studyCode;
  const cdlUser = useSelector(
    (state) => state.user.user.organization === "CDL"
  );

  const columns = [
    {
      field: "orderNumber",
      headerName: "#Order",
      width: 100,
      renderCell: (params) => (
        <div
          style={{
            cursor: "pointer",
            textDecoration: "none",
            color: "inherit",
          }}
          onClick={() => {
            console.log("This is : ", params.row.studyId);
            navigate("/order", {
              state: {
                orderId: params.row.id,
                studyId: params.row.studyId,
                centerNumber: params.row.centerNumber,
                centerId: params.row.centerId,
                studyCode: cdlUser
                  ? params.row.studyCode
                  : params.row.sponsorCode,
              },
            });
          }}
        >
          {params.value}
        </div>
      ),
    },
    { field: "status", headerName: "Status", width: 130 },
    { field: "orderDate", headerName: "Order Date", width: 110 },
    { field: "sendingDate", headerName: "Sending Date", width: 130 },
    { field: "deliveryDate", headerName: "Delivery Date", width: 130 },
    { field: "quantity", headerName: "Total Quantity", width: 100 },
  ];
  if (cdlUser) {
    columns.push(
      { field: "carrier", headerName: "Carrier", width: 130 },
      { field: "packingSlip", headerName: "Tracking Number", width: 130 },
      { field: "comment", headerName: "Comment", width: 130 }
    );
  }

  if (!centerId) {
    columns.unshift({
      field: "centerNumber",
      headerName: "Center",
      width: 100,
    });
  }

  if (!studyId && cdlUser) {
    columns.unshift({
      field: "studyCode",
      headerName: "Study code",
      width: 130,
    });
  }

  React.useEffect(() => {
    if (centerId) {
      store.dispatch(getOrdersbyCenter(centerId));
    } else if (studyId) {
      store.dispatch(getOrdersbyStudy(studyId));
    } else {
      store.dispatch(getOrders());
    }
  }, [studyId, centerId]);

  // Map over the orders and format the dates
  const ordersWithFormattedDates = orders.map((order) => ({
    studyCode: order.Center?.Study?.cdlStudyCode,
    sponsorCode: order.Center?.Study?.sponsorStudyCode,
    id: order.id,
    studyId: order.Center?.Study?.id,
    centerId: order.centerId,
    orderNumber: order.orderNumber,
    status: order.status,
    orderDate: moment(order.orderDate).format("DD/MM/YYYY"),
    centerNumber: order.Center.centerNumber,
    sendingDate:
      order.shipments.length > 0
        ? moment(order.shipments[0].sendingDate).format("DD/MM/YYYY")
        : "Not sent yet",
    deliveryDate:
      order.shipments && order.shipments.length > 0
        ? order.shipments[0].deliveryDate
          ? moment(order.shipments[0].deliveryDate).format("DD/MM/YYYY")
          : "Not delivered yet"
        : "",
    quantity: order.totalQuantity,
    carrier: order.shipments.length > 0 ? order.shipments[0].carrier : null,
    packingSlip:
      order.shipments.length > 0 ? order.shipments[0].packingSlip : null,
    comment: order.comment,
  }));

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
            rows={ordersWithFormattedDates}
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
      {centerId && (
        <Fab
          color="primary"
          aria-label="add"
          onClick={() => {
            navigate("/orders/new", {
              state: { centerId, studyId, centerNumber, studyCode },
            });
          }}
          style={{ position: "absolute", right: SPACING, bottom: SPACING }}
        >
          <AddIcon />
        </Fab>
      )}
    </Grid>
  );
};
