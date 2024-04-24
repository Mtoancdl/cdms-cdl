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
import CSVDownloader from "../../ui/CSVDownloader";

const SPACING = 50;

export const ScreenOrders = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const orders = useSelector((state) => state.order.orders);
  const isLoading = useSelector((state) => state.order.isLoadingOrders);
  const studyId = location.state?.studyId;
  const centerId = location.state?.centerId;
  const centerNumber = location.state?.centerNumber;
  const studyCode = location.state?.studyCode;
  const cdlUser = useSelector(
    (state) => state.user.user.organization === "CDL"
  );
  const [selectedRows, setSelectedRows] = React.useState([]);
  const today = new Date();
  const formattedDate = `${today.getFullYear()}-${
    today.getMonth() + 1
  }-${today.getDate()}`;
  const filename = `selected_orders_${formattedDate}`;

  const columns = [
    {
      field: "orderNumber",
      headerName: "#Order",
      minWidth: 150,
      renderCell: (params) => (
        <div
          style={{
            cursor: "pointer",
            textDecoration: "none",
            color: "inherit",
          }}
          onClick={() => {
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
    { field: "status", headerName: "Status", flex: 2, minWidth: 150 },
    { field: "orderDate", headerName: "Order Date", minWidth: 130 },
    { field: "sendingDate", headerName: "Sending Date", minWidth: 130 },
    { field: "deliveryDate", headerName: "Delivery Date", minWidth: 130 },
    {
      field: "centerValidatedDate",
      headerName: "Center Validated Date",
      minWidth: 130,
      renderHeader: () => (
        <div style={{ whiteSpace: "normal", lineHeight: "normal" }}>
          {"Center"}
          <br />
          {"Validated Date"}
        </div>
      ),
    },
    {
      field: "quantity",
      headerName: "Total Quantity",
      headerAlign: "left",
      renderHeader: () => (
        <div style={{ whiteSpace: "normal", lineHeight: "normal" }}>
          {"Total"}
          <br />
          {"Quantity"}
        </div>
      ),
    },
  ];
  if (cdlUser) {
    columns.push(
      { field: "carrier", headerName: "Carrier", minWidth: 130 },
      {
        field: "packingSlip",
        headerName: "Airwaybill",
        headerAlign: "left",
        minWidth: 130,
      },
      { field: "comment", headerName: "Comment", minWidth: 300 }
    );
  }

  if (!centerId) {
    columns.unshift({
      field: "centerNumber",
      headerName: "Center",
    });
  }

  if (!studyId && cdlUser) {
    columns.unshift({
      field: "studyCode",
      headerName: "Study code",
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
    centerValidatedDate:
      order.shipments && order.shipments.length > 0
        ? order.shipments[0].confirmedDeliveryDate
          ? moment(order.shipments[0].confirmedDeliveryDate).format(
              "DD/MM/YYYY"
            )
          : "Not validated yet"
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
        <div style={{ width: "100%", height: "90vh" }}>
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
            rowHeight={40}
            pageSizeOptions={[10, 20]}
            checkboxSelection
            onRowSelectionModelChange={(newSelection) => {
              const selectedOrders = ordersWithFormattedDates
                .filter((order) => newSelection.includes(order.id))
                .map((order) => {
                  const filteredOrder = {};
                  columns.forEach((column) => {
                    filteredOrder[column.headerName] = order[column.field];
                  });
                  return filteredOrder;
                });
              setSelectedRows(selectedOrders);
            }}
          />
        </div>
        {selectedRows.length > 0 && (
          <CSVDownloader
            data={selectedRows}
            filename={filename}
            name="Selected Orders"
          />
        )}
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
