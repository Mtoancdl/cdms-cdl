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
  { field: "id", headerName: "ID", width: 70 },
  {
    field: "date",
    headerName: "Date",
    width: 130,
    valueGetter: (params) => {
      return moment(params.value).format("L");
    },
  },
  //{ field: "name", headerName: "Name", width: 130 },
  { field: "study", headerName: "Study", width: 130 },
  { field: "quantity", headerName: "Quantity", width: 100 },
  { field: "kit", headerName: "Kit", width: 200 },
];

export const ScreenOrders = (props) => {
  const orders = useSelector((state) => state.order.orders);
  const isLoading = useSelector((state) => state.order.isLoadingOrders);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  React.useEffect(() => {
    if (orders)
      orders.map((order) => {
        order.date = new Date();
        order.study = "2018-20";
        order.quantity = 6;
        order.kit = "1 - Kit Baseline Amd4";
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
                id: "6",
                date: new Date("11/06/2019"),
                study: "2018-26",
                quantity: "6",
                kit: "Kit C1D8 & C1D9",
              },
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
