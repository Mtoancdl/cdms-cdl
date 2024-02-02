import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import Button from "@mui/material/Button";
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
import Swal from "sweetalert2";
import jsPDF from 'jspdf';
import 'jspdf-autotable';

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
  const cdlUser = useSelector(
    (state) => state.user.user.organization === "CDL"
  );
  const centerUser = useSelector((state) => state.user.user.organization === "Center");
  const reduxCenterId = useSelector((state) => state.user.user.centerId);
  const studyId = location.state?.studyId;
  const studyCode = location.state?.studyCode;
  const centerId = centerUser ? reduxCenterId : location.state?.centerId;
    const expiring = location.state?.expiring;
  const isLoading = useSelector(
    (state) => state.production.isLoadingProductions
  );
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const [sortedProductions, setSortedProductions] = React.useState([]);
  const [selectedRows, setSelectedRows] = React.useState([]);

    
  // Destroy productions 
  const handleDestroyExpiringProductions = async () => {
    console.log("Destroying productions");
    console.log(selectedRows);

    // Display a confirmation dialog
    const result = await Swal.fire({
      title: 'Are you sure you want to destroy these productions?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: "#1e3179",
      confirmButtonText: 'Yes, destroy them',
      cancelButtonText: 'No, cancel',
      reverseButtons: true
    });

    // If the user confirmed the action, destroy the productions
    if (result.isConfirmed) {
      try {
        const response = await instance.put("/production/destroy", {
          ids: selectedRows,
        });

        console.log(response.data.message);
        Swal.fire({
          icon: "success",
          title: "Productions destroyed successfully",
          timer: 2000,
          timerProgressBar: true,
          confirmButtonColor: "#1e3179",
        }).then(() => {
          window.location.reload();
        });
      } catch (error) {
        console.error("Error destroying productions:", error);
      }
    }
  }
  
  // Print selected productions
  const handlePrintSelectedProductions = () => {
    console.log("Printing productions");
    console.log(selectedRows);

    const doc = new jsPDF(); 

    // Filter the productions and the columns to include in the PDF
    const selectedProductions = productions.filter(production => selectedRows.includes(production.id));
    const includedColumns = ['reference', 'expirationDate', 'materialName']; //columns to include in the PDF
    const visibleColumns = columns.filter(column => includedColumns.includes(column.field)); 

    const printableData = selectedProductions.map(production => visibleColumns.map(column => {
      if (column.field === 'expirationDate') {
        return new Date(production[column.field]).toLocaleDateString();
      }
      return column.valueGetter ? column.valueGetter({ row: production }) : production[column.field];
    }));

    const headers = visibleColumns.map(column => column.headerName); 

    // Add the table to the PDF
    doc.autoTable({
      head: [headers], // column headers
      body: printableData, // rows
    });

    doc.save('selected_productions.pdf');
  }
  
  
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
            onRowSelectionModelChange = {(selection) => {
              setSelectedRows(selection);
            }
          }
                />
        </div>

        {selectedRows.length > 0 && (
  <Grid container justifyContent="space-around" spacing={2}>
    <Grid item xs={12} sm={6} md={4}>
      <Button
        onClick={handleDestroyExpiringProductions}
        variant="contained"
        color="secondary"
        size="large"
        style={{ padding: "16px 8px", margin: "16px"}}
        fullWidth
      >
        Destroy Selected Productions
      </Button>
    </Grid>
    <Grid item xs={12} sm={6} md={4}>
      <Button
        onClick={handlePrintSelectedProductions}
        variant="contained"
        color="primary"
        size="large"
        style={{ padding: "16px 8px", margin: "16px" }}
        fullWidth
      >
        Print Selected Productions
      </Button>
    </Grid>
  </Grid>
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
