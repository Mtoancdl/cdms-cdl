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
import {
  editMaterial,
  getMaterials,
  getMaterialsByCenter,
} from "../../../redux/actions/material";
import { store } from "../../../store";
import { useLocation, useNavigate } from "react-router-dom";
import CSVDownloader from "../../ui/CSVDownloader";
import { getToday } from "../../ui/DateUtils";
import { Button } from "@mui/material";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import TextField from "@mui/material/TextField";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Swal from "sweetalert2";

const SPACING = 50;

export const ScreenMaterials = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const studyCode = location.state?.studyCode;
  const centerNumber = location.state?.centerNumber;
  const user = useSelector((state) => state.user.user);
  const cdlUser = user.organization === "CDL";
  const adminUser = user.role === "admin";
  const materials = useSelector((state) => state.material.materials);
  const isLoading = useSelector((state) => state.material.isLoadingMaterials);
  const studyId = location.state?.studyId;
  const centerId = location.state?.centerId;
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [selectedCell, setSelectedCell] = React.useState(null);
  const [name, setName] = React.useState("");
  const [type, setType] = React.useState("");
  const [amendment, setAmendment] = React.useState("");
  const [status, setStatus] = React.useState("");
  const updatedMaterial = useSelector(
    (state) => state.material.updatedMaterial
  );

  const handleCellDoubleClick = (params) => {
    if (params.field === "name") {
      setSelectedCell(params.id);
      const selectedMaterial = materials.find(
        (material) => material.id === params.id
      );
      setName(selectedMaterial.name);
      setType(selectedMaterial.type);
      setAmendment(selectedMaterial.amendment);
      setStatus(selectedMaterial.status);
      setOpen(true);
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const updatedMaterial = {
      name: name,
      type: type,
      amendment: amendment,
      status: status,
    };
    store
      .dispatch(editMaterial(selectedCell, updatedMaterial))
      .then((response) => {
        setOpen(false);
        setTimeout(() => {
          if (updatedMaterial) {
            Swal.fire({
              title: "Success",
              text: "Material updated successfully",
              icon: "success",
            });
          } else {
            Swal.fire({
              title: "Error",
              text: "Failed to update material",
              icon: "error",
            });
          }
        }, 100); // Delay of 100ms
      });
  };

  // Sort materials by number first, then alphabetically for materials, then sort by other types
  const sortedMaterials = Array.isArray(materials)
    ? [...materials]
        .filter((material) => material.type === "material")
        .sort(
          (a, b) =>
            (isNaN(parseInt(a.name))
              ? Infinity
              : parseInt(a.name.split(" - ")[0])) -
            (isNaN(parseInt(b.name))
              ? Infinity
              : parseInt(b.name.split(" - ")[0]))
        )
        .concat(materials.filter((material) => material.type !== "material"))
    : [];

  const columns = React.useMemo(() => {
    if (centerId) {
      return [
        { field: "name", headerName: "MATERIAL", width: 500 },
        {
          field: "productionCount",
          headerName: "Stock",
          width: 100,
          valueGetter: (params) =>
            params.row.type === "material" ? params.value : "",
        },
        {
          field: "notes",
          headerName: "",
          width: 400,
          renderCell: (params) => (
            <div
              style={{ cursor: "pointer", textDecoration: "none" }}
              onClick={() =>
                navigate(`/productions`, {
                  state: {
                    centerId: centerId,
                    centerNumber: centerNumber,
                    studyId: studyId,
                    studyCode: studyCode,
                    materialId: params.row.id,
                    expiring: true,
                  },
                })
              }
            >
              {params.value}
            </div>
          ),
        },
      ];
    } else {
      if (cdlUser) {
        return [
          { field: "name", headerName: "Material Type", width: 500 },
          { field: "availableCount", headerName: "Available", width: 100 },
          { field: "inTransitCount", headerName: "In Transit", width: 100 },
          {
            field: "atCenterCount",
            headerName: "At Center",
            width: 100,
          },
          {
            field: "attributedCount",
            headerName: "Attributed",
            width: 100,
            valueGetter: (params) =>
              params.row.type === "material" ? params.value : "NA",
          },
          {
            field: "destructionCount",
            headerName: "Destroyed",
            width: 100,
          },
          { field: "productionCount", headerName: "Total", width: 100 },
        ];
      } else {
        return [{ field: "name", headerName: "MATERIAL", width: 500 }];
      }
    }
  }, [centerId, cdlUser, centerNumber, studyId, studyCode, navigate]);

  // Extract the field values from the columns array
  const visibleColumns = columns.map((column) => column.field);
  const headerMapping = columns.reduce((acc, column) => {
    acc[column.field] = column.headerName;
    return acc;
  }, {});

  // Filter the data based on the visible columns and replace keys with headerName
  const filteredMaterials = sortedMaterials.map((row) => {
    const filteredRow = {};
    for (const key in row) {
      if (visibleColumns.includes(key)) {
        filteredRow[headerMapping[key]] = row[key];
      }
    }
    return filteredRow;
  });

  React.useEffect(() => {
    const fetchData = async () => {
      if (centerId) {
        await store.dispatch(getMaterialsByCenter(centerId));
      } else if (studyId) {
        await store.dispatch(getMaterials(studyId));
      } else {
        navigate("/studies");
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studyId, centerId, updatedMaterial]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", minHeight: "80vh", height: "auto" }}>
          {materials ? (
            <DataGrid
              slots={{
                noRowsOverlay: NoRowOverlay,
                loadingOverlay: LinearProgress,
              }}
              rows={sortedMaterials}
              columns={columns}
              loading={isLoading}
              hideFooter
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 100 },
                },
              }}
              pageSizeOptions={[50, 100]}
              rowHeight={30}
              onCellDoubleClick={handleCellDoubleClick}
            />
          ) : (
            <div>Loading...</div>
          )}
          <Dialog open={open} onClose={handleClose}>
            <DialogTitle>Edit Material Type</DialogTitle>
            <DialogContent>
              <form onSubmit={handleSubmit}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      required
                      name="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      label="Name"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel id="type-label">Type</InputLabel>
                      <Select
                        labelId="type-label"
                        id="type"
                        name="type"
                        value={type}
                        onChange={(event) => setType(event.target.value)}
                        required
                      >
                        <MenuItem value={"material"}>Kit</MenuItem>
                        <MenuItem value={"supply"}>Supply</MenuItem>
                        <MenuItem value={"reagent"}>Reagent</MenuItem>
                        <MenuItem value={"document"}>Document</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      name="amendment"
                      value={amendment}
                      onChange={(event) => setAmendment(event.target.value)}
                      label="Amendment"
                      type="number"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel id="status-label">Status</InputLabel>
                      <Select
                        labelId="status-label"
                        id="status"
                        name="status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        required
                      >
                        <MenuItem value={"active"}>Active</MenuItem>
                        <MenuItem value={"finished"}>Finished</MenuItem>
                        <MenuItem value={"planned"}>Planned</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </form>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClose} color="primary">
                Cancel
              </Button>
              <Button onClick={handleSubmit} color="primary">
                Save
              </Button>
            </DialogActions>
          </Dialog>
        </div>
        <CSVDownloader
          data={filteredMaterials}
          filename={`${studyCode}${
            centerNumber ? `_${centerNumber}` : ""
          }_materials_${getToday()}.csv`}
          name="material list"
        />
      </Paper>
      {adminUser && (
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
          <ModalMaterial
            visible={visibleCreateEdit}
            studyId={studyId}
            studyCode={studyCode}
            onClose={(refresh) => {
              setVisibleCreateEdit(false);
              if (refresh) {
                console.log("load materials after closing modal");
                store.dispatch(getMaterials(studyId));
              }
            }}
          ></ModalMaterial>
        </>
      )}
    </Grid>
  );
};
