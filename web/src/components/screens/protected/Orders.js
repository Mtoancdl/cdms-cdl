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
  { field: "id", headerName: "Order number", width: 130 },
  { field: "status", headerName: "Status", width: 200 },
  {
    field: "orderDate",
    headerName: "Order Date",
    width: 130,
    valueGetter: (params) => {
      return moment(params.value).format("L");
    },
  },
  { field: "centerId", headerName: "Center", width: 100 },
  { field: "sendingDate", headerName: "Sending Date", width: 130 },
  { field: "deliveryDate", headerName: "Delivery Date", width: 130 },
  { field: "quantity", headerName: "Total Quantity", width: 130 },
  { field: "carrier", headerName: "Carrier", width: 130 },
  { field: "trackingNumber", headerName: "Tracking Number", width: 130 },
  { field: "comment", headerName: "Comment", width: 130 },

];

export const ScreenOrders = (props) => {
  const orders = useSelector((state) => state.order.orders);
  const isLoading = useSelector((state) => state.order.isLoadingOrders);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  React.useEffect(() => {
    if (orders)
      orders.map((order) => {
        order.date = new Date();
        return order;
      });
  }, [orders]);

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
            rows={[
              {
                id: "1",
                number: "202340",
                date: new Date("11/06/2019"),
                quantity: "6",
                status: "Delivered",
                center: "003",
              },
              {
                id: "3",
                number: "202341",
                date: new Date("12/06/2019"),
                quantity: "20",
                status: "Ready to deliver",
                center: "004",
              },
              {
                id: "4",
                number: "202342",
                date: new Date("13/06/2019"),
                quantity: "8",
                status: "In Progress",
                center: "005",
              },
              {
                id: "5",
                number: "202343",
                date: new Date("14/06/2019"),
                quantity: "9",
                status: "Accepted",
                center: "006",
              }
            ]}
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
