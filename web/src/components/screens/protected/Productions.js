import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalProduction } from "../../modals/Production";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getProductions, getProductionsByCenter } from "../../../redux/actions/production";
import { store } from "../../../store";
import { useLocation } from "react-router-dom";
import moment from "moment";

const SPACING = 50;
const columns = [
  { field: "batchNumber", headerName: "Batch", width: 70 },
  { field: "reference", headerName: "Reference", width: 100 },
  { field: "materialName", headerName: "Material type", width: 250,
  valueGetter: (params) => {
    return params.row.Material.name;
  },
  },
  {
    field: "productionDate",
    headerName: "Production date",
    width: 130,
    valueGetter: (params) => {
      return moment(params.value).format("DD/MM/YYYY");
    },
  },
  {
    field: "expirationDate",
    headerName: "Expiration date",
    width: 130,
    valueGetter: (params) => {
      return moment(params.value).format("DD/MM/YYYY");
    },
  },
  { field: "status", headerName: "Status", width: 170 },
  { 
    field: "centerNumber", 
    headerName: "Center", 
    width: 100,
    valueGetter: (params) => {
      return params.row.Center.centerNumber;
    },
  },
  { field: "sendingAuthorization", headerName: "Sending Authorization", width: 200, 
  valueGetter: (params) => {
    return moment(params.value).format("DD/MM/YYYY");
  }, },
  { field: "comment", headerName: "Comments", width: 200 },
]

export const ScreenProductions = (props) => {
  const location = useLocation();
  const productions = useSelector((state) => state.production.productions);
  const studyId = location.state?.studyId;
  const centerId = location.state?.centerId;
  const centerNumber = location.state?.centerNumber;
  console.log( centerId, centerNumber);
  const isLoading = useSelector(
    (state) => state.production.isLoadingProductions
  );
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const [dataFetched, setDataFetched] = React.useState(false);

  React.useEffect(() => {
    if (!dataFetched) {
      if (centerId) {
        store.dispatch(getProductionsByCenter(centerId));
      } else if (studyId) {
        store.dispatch(getProductions(studyId));
      }
      setDataFetched(true);
    }
  }, [studyId, centerId, dataFetched]);

  const columnsToShow = React.useMemo(() => {
    if (centerId) {
      // If center, filter out the centerNumber sendingAuthorization columns
      return columns.filter(column => column.field !== 'centerNumber' && column.field !== 'sendingAuthorization');
    } else {
      // TODO : If sponsorUser
      return columns;
    }
  }, [centerId]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "80vh" }}>
          <DataGrid
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={productions}
            columns={columnsToShow}
            loading={isLoading}
            getRowId={(row) => row.id}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            pageSizeOptions={[10, 20]}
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
      <ModalProduction
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            console.log("load productions after closing modal");
            store.dispatch(getProductions(studyId));
          }
        }}
      ></ModalProduction>
    </Grid>
  );
};
