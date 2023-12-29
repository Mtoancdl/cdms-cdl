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
import {
  getProductions,
  getProductionsByCenter,
  getExpiringProductions,
} from "../../../redux/actions/production";
import { store } from "../../../store";
import { useLocation } from "react-router-dom";
import moment from "moment";

const SPACING = 50;
const columns = [
  {
    field: "centerNumber",
    headerName: "Center",
    width: 100,
    valueGetter: (params) => {
      return params.row.Center
        ? params.row.Center.centerNumber
        : "Not assigned";
    },
  },
  { field: "batchNumber", headerName: "Batch", width: 70 },
  { field: "reference", headerName: "Reference", width: 100 },
  {
    field: "materialName",
    headerName: "Material type",
    width: 250,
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
      if (params.row.status === "attributed to patient") {
        return "Used";
      } else {
        return moment(params.value).format("DD/MM/YYYY");
      }
    },
  },
  { field: "status", headerName: "Status", width: 170 },
  {
    field: "sendingAuthorization",
    headerName: "Sending Authorization",
    width: 200,
    valueGetter: (params) => {
      return moment(params.value).format("DD/MM/YYYY");
    },
  },
  { field: "comment", headerName: "Comments", width: 200 },
];

export const ScreenProductions = (props) => {
  const location = useLocation();
  const productions = useSelector((state) => state.production.productions);
  // TODO remove user.id === 3 when CDL is implemented
  const cdlUser = useSelector(
    (state) =>
      state.user.user.organization === "CDL" || state.user.user.id === 3
  );
  const studyId = location.state?.studyId;
  const centerId = location.state?.centerId;
  const expiring = location.state?.expiring;
  const isLoading = useSelector(
    (state) => state.production.isLoadingProductions
  );
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const statusOrder = {
    "at center": 1,
    "attributed to patient": 2,
    destroyed: 3,
  };

  const sortedProductions = [...productions].sort(
    (a, b) => statusOrder[a.status] - statusOrder[b.status]
  );

  React.useEffect(() => {
    const fetchData = async () => {
      if (expiring) {
        await store.dispatch(getExpiringProductions(centerId));
      } else if (centerId) {
        await store.dispatch(getProductionsByCenter(centerId));
      } else if (studyId) {
        await store.dispatch(getProductions(studyId));
      }
    };

    fetchData();
  }, [studyId, centerId, expiring]);

  const columnsToShow = React.useMemo(() => {
    let filteredColumns = columns;

    if (centerId) {
      // If center, filter out the centerNumber column
      filteredColumns = filteredColumns.filter(
        (column) => column.field !== "centerNumber"
      );
    }

    if (!cdlUser) {
      // If not cdlUser, filter out the batch, sendingAuthorization, and comment columns
      filteredColumns = filteredColumns.filter(
        (column) =>
          column.field !== "batchNumber" &&
          column.field !== "productionDate" &&
          column.field !== "sendingAuthorization" &&
          column.field !== "comment"
      );
    }

    return filteredColumns;
  }, [centerId, cdlUser]);

  const sortedProductionsWithId = sortedProductions
    .filter((production) => cdlUser || production.status !== "produced")
    .map((production, index) => ({
      ...production,
      id: index,
    }));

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
            rows={sortedProductionsWithId}
            columns={columnsToShow}
            loading={isLoading}
            getRowId={(row) => row.id}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 20 },
              },
            }}
            pageSizeOptions={[20, 50]}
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
