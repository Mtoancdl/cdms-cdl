import Grid from "@mui/material/Grid";
import * as React from "react";
import Paper from "@mui/material/Paper";
import { store } from "../../../store";
import { getStudies } from "../../../redux/actions/study";
import { getProductions } from "../../../redux/actions/production";
import { getStudyMaterials } from "../../../redux/actions/studymaterial";
import { getOrders } from "../../../redux/actions/order";
import { getUsers } from "../../../redux/actions/user";
import { getCenters } from "../../../redux/actions/center";
import { getSponsors } from "../../../redux/actions/sponsor";
import { Graph1 } from "../../graphs/Graph1";
import { DataGrid } from "@mui/x-data-grid";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import moment from "moment";

const columns = [
  { field: "id", headerName: "ID", width: 70 },
  {
    field: "date",
    headerName: "Date",
    width: 250,
    valueGetter: (params) => {
      return moment(params.value).format("L");
    },
  },
  { field: "study", headerName: "Study", width: 130 },
  { field: "center", headerName: "Center", width: 130 },
  { field: "sponsor", headerName: "Sponsor", width: 130 },
];

export const ScreenDashboard = (props) => {
  React.useEffect(() => {
    store.dispatch(getStudies());
    store.dispatch(getProductions());
    store.dispatch(getStudyMaterials());
    store.dispatch(getOrders());
    store.dispatch(getUsers());
    store.dispatch(getCenters());
    store.dispatch(getSponsors());
  }, []);
  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Grid
          sx={{
            display: "flex",
            flexDirection: "row",
          }}
        >
          <Graph1></Graph1>
          <Graph1></Graph1>
          <Graph1></Graph1>
        </Grid>
        <DataGrid
          disableRowSelectionOnClick
          slots={{
            noRowsOverlay: NoRowOverlay,
            loadingOverlay: LinearProgress,
          }}
          rows={[
            {
              id: 1,
              date: new Date(),
              study: "2020-06",
              center: "Labo 1",
              sponsor: "Servier",
            },
          ]}
          columns={columns}
          loading={false}
        />
      </Paper>
    </Grid>
  );
};
