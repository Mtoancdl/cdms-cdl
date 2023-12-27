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
import { getMaterials, getMaterialsByCenter } from "../../../redux/actions/material";
import { store } from "../../../store";
import { useLocation } from "react-router-dom";

const SPACING = 50;

export const ScreenMaterials = (props) => {
  const location = useLocation();
  const user = useSelector((state) => state.user.user);
  const materials = useSelector((state) => state.material.materials);
  const isLoading = useSelector((state) => state.material.isLoadingMaterials);
  const studyId = location.state?.studyId;
  const centerId = location.state?.centerId;
  console.log("studyId", studyId, "centerId", centerId);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  const columns = React.useMemo(() => {
    if (centerId) {
      return [
        { field: "name", headerName: "Material Type", width: 400 },
        { field: "productionCount", headerName: "Stock", width: 100 },
        { field: "notes", headerName: "Notes", width: 400 },
      ];
    } else { if (user.organization === 'CDL' || user.id === 3) {
      return [
        { field: "name", headerName: "Material Type", width: 500 },
        { field: "availableCount", headerName: "Available", width: 100 },
        { field: "productionCount", headerName: "Total", width: 100 },
        { field: "destructionCount", headerName: "Destroyed", width: 100 },
        { field: "attributedCount", headerName: "Attributed", width: 100 },
      ];
    } else {
      return [
        { field: "name", headerName: "Material Type", width: 500 },
      ];
    }
    }
  }, [centerId, user.organization]);

  React.useEffect(() => {
    if (centerId) {
      store.dispatch(getMaterialsByCenter(centerId));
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
                paginationModel: { page: 0, pageSize: 20 },
              },
            }}
            pageSizeOptions={[20, 40]}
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
