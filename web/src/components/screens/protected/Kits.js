import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalKit } from "../../modals/Kit";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getKits } from "../../../redux/actions/kit";
import { store } from "../../../store";

const SPACING = 50;
const columns = [
  { field: "id", headerName: "ID", width: 70 },
  { field: "name", headerName: "Name", width: 230 },
  { field: "study", headerName: "Study", width: 100 },
];

export const ScreenKits = (props) => {
  const kits = useSelector((state) => state.kit.kits);
  const isLoading = useSelector((state) => state.kit.isLoadingKits);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  React.useEffect(() => {
    if (kits)
      kits.map((kit) => {
        if (kit.name === "Kit For week 5 or week 9") {
          kit.study = "2027-07";
        }
        if (kit.name === "Kit Week 2") {
          kit.study = "2021-07";
        }
        if (kit.name === "Kit C1D8 & C1D9") {
          kit.study = "2018-26";
        }
        if (kit.name === "Kit SALIVA (BASELINE / IN CASE OF CR)") {
          kit.study = "2018-26";
        }
        if (kit.name === "Kit BASELINE MRD") {
          kit.study = "2018-26";
        }
        if (kit.name === "Kit BASELINE Bcl-2 MUTATIONS") {
          kit.study = "2018-26";
        }
        if (kit.name === "Kit BASELINE BIOPSY") {
          kit.study = "2018-26";
        }
        return kit;
      });
  }, [kits]);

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
            rows={kits}
            columns={columns}
            loading={isLoading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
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
      <ModalKit
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            console.log("load kits after closing modal");
            store.dispatch(getKits());
          }
        }}
      ></ModalKit>
    </Grid>
  );
};
