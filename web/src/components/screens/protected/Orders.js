import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalOrder } from "../../modals/Order";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getOrders } from "../../../redux/actions/order";
import { store } from "../../../store";
import moment from "moment";

const SPACING = 50;
const columns = [
  { field: "studycode", headerName: "Study code", width: 130},
  { field: "id", headerName: "#Order", width: 100 },
  { field: "status", headerName: "Status", width: 130 },
  { field: "orderDate", headerName: "Order Date", width: 130 },
  { field: "centerNumber", headerName: "Center", width: 100 },
  { field: "sendingDate", headerName: "Sending Date", width: 130 },
  { field: "deliveryDate", headerName: "Delivery Date", width: 130 },
  { field: "carrier", headerName: "Carrier", width: 130 },
  { field: "packingSlip", headerName: "Tracking Number", width: 130 },
  { field: "quantity", headerName: "Total Quantity", width: 130 },
  { field: "comment", headerName: "Comment", width: 130 },
];

export const ScreenOrders = (props) => {
  const orders = useSelector((state) => state.order.orders);
  console.log(orders);
  console.log("you are in screen orders")
  const isLoading = useSelector((state) => state.order.isLoadingOrders);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  React.useEffect(() => {
    store.dispatch(getOrders());
  }, []);

   // Map over the orders and format the dates
   const ordersWithFormattedDates = orders.map(order => ({
    studycode: order.Center.Study.cdlStudyCode,
    id: order.id,
    status: order.status,
    orderDate: moment(order.orderDate).format("L"),
    centerNumber: order.Center.centerNumber,
    sendingDate: order.shipments.length > 0 ? moment(order.shipments[0].sendingDate).format("L") : null,
    deliveryDate: order.shipments.length > 0 ? moment(order.shipments[0].deliveryDate).format("L") : null,
    quantity: order.totalQuantity,
    carrier: order.shipments.length > 0 ? order.shipments[0].carrier : null,
    packingSlip: order.shipments.length > 0 ? order.shipments[0].packingSlip : null,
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
        <div style={{ width: "100%", height: "70vh" }}>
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
                paginationModel: { page: 0, pageSize: 5 },
              },
            }}
            pageSizeOptions={[5, 10]}
            checkboxSelection
          />
        </div>
      </Paper>
      <Fab
        color="primary"
        aria-label="add"
        onClick={() => {
          setVisibleCreateEdit(true);
        }}
        style={{ position: "absolute", right: SPACING, bottom: SPACING }}
      >
        <AddIcon />
      </Fab>
      <ModalOrder
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            console.log("load orders after closing modal");
            store.dispatch(getOrders());
          }
        }}
      ></ModalOrder>
    </Grid>
  );
};
