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

const SPACING = 50;
const columns = [
  { field: "id", headerName: "ID", width: 70 },
  { field: "name", headerName: "Name", width: 230 },
  { field: "stock", headerName: "Stock", width: 100 },
];

export const ScreenMaterials = (props) => {
  const materials = useSelector((state) => state.material.materials);
  const isLoading = useSelector((state) => state.material.isLoadingMaterials);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  React.useEffect(() => {
    if (materials)
      materials.map((material) => {
        if (material.name === "Kit For week 5 or week 9") {
          material.stock = "07";
        }
        if (material.name === "Kit Week 2") {
          material.stock = "21";
        }
        if (material.name === "Kit C1D8 & C1D9") {
          material.study = "2018-26";
        }
        if (material.name === "Kit SALIVA (BASELINE / IN CASE OF CR)") {
          material.study = "2018-26";
        }
        if (material.name === "Kit BASELINE MRD") {
          material.study = "2018-26";
        }
        if (material.name === "Kit BASELINE Bcl-2 MUTATIONS") {
          material.study = "2018-26";
        }
        if (material.name === "Kit BASELINE BIOPSY") {
          material.study = "2018-26";
        }
        return material;
      });
  }, [materials]);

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
            store.dispatch(getMaterials());
          }
        }}
      ></ModalMaterial>
    </Grid>
  );
};
