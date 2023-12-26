import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalMaterial } from "../../modals/Material";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getMaterials } from "../../../redux/actions/material";
import { store } from "../../../store";
import { useLocation } from "react-router-dom";

const SPACING = 50;
const columns = [
  { field: "name", headerName: "Material Type", width: 300 },
  { field: "stock", headerName: "Stock", width: 100 },
  { field: "notes", headerName: "Notes", width: 200 },
];

export const ScreenMaterials = (props) => {
  const location = useLocation();
  const studyId = location.state?.studyId;
  const centerId = location.state?.centerId;
  const materials = useSelector((state) => state.material.materials);
  const isLoading = useSelector((state) => state.material.isLoadingMaterials);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  React.useEffect(() => {
    if (centerId) {
      store.dispatch(getMaterials(centerId));
    } else if (studyId) {
      store.dispatch(getMaterials(studyId));
    }
  }, [studyId, centerId]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
        >
        <div style={{ width: "100%", height: "80vh" }}>
        {materials ? (
          <DataGrid
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={materials}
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
          ) : (
            <div>Loading...</div>
          )}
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
      <ModalMaterial
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            console.log("load materials after closing modal");
            store.dispatch(getMaterials(studyId));
          }
        }}
      ></ModalMaterial>
    </Grid>
    
  );
};
