import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalStudyMaterial } from "../../modals/StudyMaterial";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getStudyMaterials } from "../../../redux/actions/studymaterial";
import { store } from "../../../store";

const SPACING = 50;
const columns = [
  { field: "id", headerName: "ID", width: 70 },
  { field: "name", headerName: "Name", width: 230 },
  { field: "stock", headerName: "Stock", width: 100 },
];

export const ScreenStudyMaterial = (props) => {
  const studyMaterials = useSelector((state) => state.studyMaterial.studyMaterials);
  const isLoading = useSelector((state) => state.studyMaterial.isLoadingStudyMaterials);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  React.useEffect(() => {
    if (studyMaterials)
      studyMaterials.map((studyMaterial) => {
        if (studyMaterial.name === "Kit For week 5 or week 9") {
          studyMaterial.stock = "07";
        }
        if (studyMaterial.name === "Kit Week 2") {
          studyMaterial.stock = "21";
        }
        if (studyMaterial.name === "Kit C1D8 & C1D9") {
          studyMaterial.study = "2018-26";
        }
        if (studyMaterial.name === "Kit SALIVA (BASELINE / IN CASE OF CR)") {
          studyMaterial.study = "2018-26";
        }
        if (studyMaterial.name === "Kit BASELINE MRD") {
          studyMaterial.study = "2018-26";
        }
        if (studyMaterial.name === "Kit BASELINE Bcl-2 MUTATIONS") {
          studyMaterial.study = "2018-26";
        }
        if (studyMaterial.name === "Kit BASELINE BIOPSY") {
          studyMaterial.study = "2018-26";
        }
        return studyMaterial;
      });
  }, [studyMaterials]);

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
            rows={studyMaterials}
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
      <ModalStudyMaterial
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            console.log("load studyMaterials after closing modal");
            store.dispatch(getStudyMaterials());
          }
        }}
      ></ModalStudyMaterial>
    </Grid>
  );
};
