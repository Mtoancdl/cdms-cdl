import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { CreateEditProduction } from "../../modals/CreateEditProduction";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getProductions } from "../../../redux/actions/production";
import { store } from "../../../store";

const SPACING = 50;
const columns = [
  { field: "id", headerName: "ID", width: 70 },
  { field: "name", headerName: "Name", width: 130 },
];

export const Productions = (props) => {
  const productions = useSelector((state) => state.production.productions);
  const isLoading = useSelector(
    (state) => state.production.isLoadingProductions
  );
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  React.useEffect(() => {
    //if (productions) console.log(productions);
  }, [productions]);
  React.useEffect(() => {
    console.log("load productions on init");
    store.dispatch(getProductions());
  }, []);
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
            rows={productions}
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
      <CreateEditProduction
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            console.log("load productions after closing modal");
            store.dispatch(getProductions());
          }
        }}
      ></CreateEditProduction>
    </Grid>
  );
};
