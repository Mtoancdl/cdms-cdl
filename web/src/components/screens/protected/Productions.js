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
import { instance } from "../../../axios";

const SPACING = 50;
const columns = [
  {
    field: "centerNumber",
    headerName: "Center",
    width: 100,
    valueGetter: (params) => {
      return params.row.Center ? params.row.Center.centerNumber : "At CDL";
    },
  },
  { field: "batchNumber", headerName: "Batch", width: 100 },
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
    width: 150,
    valueGetter: (params) => {
      return moment(params.value).format("DD/MM/YYYY");
    },
  },
  {
    field: "expirationDate",
    headerName: "Expiration date",
    width: 150,
    valueGetter: (params) => {
      if (params.row.status === "attributed to patient") {
        return "Used";
      } else {
        return moment(params.value).format("DD/MM/YYYY");
      }
    },
    renderCell: (params) => {
      const isExpired =
        params.row.status === "at center" &&
        moment(params.value, "DD/MM/YYYY").isBefore(moment());
      return (
        <div style={isExpired ? { color: "red" } : {}}>{params.value}</div>
      );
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
  console.log("Productions:", productions);
  const cdlUser = useSelector(
    (state) => state.user.user.organization === "CDL"
  );
  const studyId = location.state?.studyId;
  const studyCode = location.state?.studyCode;
  const centerId = location.state?.centerId;
  const expiring = location.state?.expiring;
  const isLoading = useSelector(
    (state) => state.production.isLoadingProductions
  );
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const [sortedProductions, setSortedProductions] = React.useState([]);
  const [selectedRows, setSelectedRows] = React.useState([]);

  const handleDestroy = async () => {
    // Loop through the selected rows and update their status to 'destroyed'
    for (const id of selectedRows) {
      const production = sortedProductions.find((p) => p.id === id);
      if (production) {
        instance.put(`/api/productions/${id}`, {
          ...production,
          status: "destroyed",
        });
      }
    }
    // Reload the productions after updating
    await store.dispatch(getProductionsByCenter(centerId));
  };

  // Fetch productions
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

  // Sort productions and filter them based on user type
  React.useEffect(() => {
    if (productions) {
      // if not cdlUser, remove from productions all that have centerId null
      let sorted;
      if (!cdlUser) {
        sorted = productions.filter(
          (production) => production.centerId !== null
        );
      } else {
        sorted = [...productions];
      }

      // Sort the productions so that those with status "at center" appear first
      sorted.sort((a, b) =>
        a.status === "at center" && b.status !== "at center" ? -1 : 1
      );

      setSortedProductions(sorted);
    }
  }, [cdlUser, productions]);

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

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
          flexWrap: "wrap",
          height: "100%",
          overflow: "auto",
        }}
      >
        <div style={{ width: "100%", height: "75vh" }}>
          <DataGrid
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={sortedProductions}
            columns={columnsToShow}
            loading={isLoading}
            getRowId={(row) => row.id}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 50 },
              },
            }}
            pageSizeOptions={[20, 50]}
            checkboxSelection
            onSelectionModelChange={(newSelection) => {
              setSelectedRows(newSelection.selectionModel);
            }}
          />
        </div>
        {selectedRows.length > 0 && (
          <button
            style={{
              display: "block",
              margin: "10px auto",
              padding: "10px",
              backgroundColor: "#007BFF",
              color: "white",
              zIndex: 1,
            }}
            onClick={handleDestroy}
          >
            Destroy Selected Kits
          </button>
        )}
      </Paper>
      {cdlUser && (
        <>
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
            studyId={studyId}
            studyCode={studyCode}
            onClose={(refresh) => {
              setVisibleCreateEdit(false);
              if (refresh) {
                console.log("load productions after closing modal");
                store.dispatch(getProductions(studyId));
              }
            }}
          ></ModalProduction>
        </>
      )}
    </Grid>
  );
};
