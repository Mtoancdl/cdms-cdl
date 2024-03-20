import { Grid, Paper, Box, TextField } from "@mui/material";
import * as React from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { getStudyInfo } from "../../../redux/actions/study";
import { store } from "../../../store";
import { DataGrid } from "@mui/x-data-grid";
import { LinearProgress } from "@mui/material";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { Button } from "@mui/material";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import {
  addCenterToProtocol,
  createProtocol,
  deleteProtocol,
  getCentersForProtocol,
} from "../../../services/protocolService";
import { Checkbox, FormControlLabel } from "@material-ui/core";
import Swal from "sweetalert2";

export const ScreenStudyInfo = (props) => {
  const location = useLocation();
  const studyId = location.state.studyId;
  const study = useSelector((state) => state.study.study);
  const isLoading = useSelector((state) => state.study.isLoading);
  const sponsorManagers = study.sponsors;
  const protocols = study.protocols;
  const centers = useSelector((state) => state.center.centers);
  const [centersDialogOpen, setCentersDialogOpen] = React.useState(false);
  const [selectedCenters, setSelectedCenters] = React.useState([]);
  const [currentProtocolId, setCurrentProtocolId] = React.useState(null);
  const [addedCenters, setAddedCenters] = React.useState([]);

  const monitors = study.Centers.reduce((acc, center) => {
    center.monitors.forEach((monitor) => {
      // Find the monitor in the accumulator array
      const existingMonitor = acc.find((m) => m.id === monitor.id);

      // If the monitor is already included, add the current center to his centers array
      if (existingMonitor) {
        existingMonitor.centers.push({
          id: center.id,
          centerNumber: center.centerNumber,
        });
      } else {
        // If the monitor is not included, add him to the array with the current center
        acc.push({
          id: monitor.id,
          name: monitor.name,
          firstname: monitor.firstname,
          email: monitor.email,
          phoneNumber: monitor.phoneNumber,
          centers: [{ id: center.id, centerNumber: center.centerNumber }],
        });
      }
    });
    return acc;
  }, []);
  const [open, setOpen] = React.useState(false);
  const [startDate, setStartDate] = React.useState(
    dayjs().format("YYYY-MM-DD")
  );
  const [reference, setReference] = React.useState("");
  const [protocolChanged, setProtocolChanged] = React.useState(false);

  const handleNewProtocol = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleCreateProtocol = async (event) => {
    event.preventDefault();
    setOpen(false);
    const body = { studyId, startDate, reference };
    try {
      const response = await createProtocol(body);
      if (response) {
        setProtocolChanged(true);
        Swal.fire({
          icon: "success",
          title: "Protocol created successfully",
          timer: 2000,
          timerProgressBar: true,
          confirmButtonColor: "#1e3179",
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to create protocol",
      });
    }
  };

  const handleCentersDialogOpen = async (protocolId) => {
    try {
      const linkedCenters = await getCentersForProtocol(protocolId);
      const linkedCenterIds = linkedCenters.map(center => center.id.toString());
      setSelectedCenters(linkedCenterIds);
    } catch (error) {
      console.error("Failed to fetch centers for protocol", error);
    }
    setCentersDialogOpen(true);
  };
  const handleCentersDialogClose = () => {
    setCentersDialogOpen(false);
  };
  const handleCheckboxChange = (event) => {
    if (event.target.checked) {
      setSelectedCenters([...selectedCenters, event.target.name]);
    } else {
      setSelectedCenters(
        selectedCenters.filter((centerId) => centerId !== event.target.name)
      );
    }
  };

  const handleConfirm = async () => {
    if (selectedCenters.length === 0) {
      handleCentersDialogClose();
      Swal.fire({
        icon: "info",
        title: "No center selected",
        timer: 2000,
        timerProgressBar: true,
        confirmButtonColor: "#1e3179",
      });
    } else {
      for (const centerId of selectedCenters) {
        try {
          const response = await addCenterToProtocol(currentProtocolId, centerId);
          if (response) {
            Swal.fire({
              icon: "success",
              title: "Center added to protocol successfully",
              timer: 2000,
              timerProgressBar: true,
              confirmButtonColor: "#1e3179",
            });
            setProtocolChanged(true);
            // Update the addedCenters state
            setAddedCenters(prevAddedCenters => [...prevAddedCenters, centerId]);
          }
        } catch (error) {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "Failed to add center to protocol",
          });
        }
      }
      setSelectedCenters([]); // Clear selectedCenters array
    }
    handleCentersDialogClose();
  };

  const renderEditCell = (params) => {
    const onClick = () => {
      const protocolId = params.row.id;
      setCurrentProtocolId(protocolId);
      handleCentersDialogOpen(protocolId);
    };

    return (
      <div>
        <Button onClick={onClick}>Add Center</Button>
        <Dialog
          open={centersDialogOpen}
          onClose={handleCentersDialogClose}
          disableScrollLock={true}
          aria-labelledby="add-centers-dialog-title"
          aria-describedby="add-centers-dialog-description"
        >
          <DialogTitle id="add-centers-dialog-title">Add Centers</DialogTitle>
          <DialogContent id="add-centers-dialog-description" style={{ display: "flex", flexDirection: "column" }}>
            {centers.map((center) => (
              <FormControlLabel
                control={
                  <Checkbox
                    onChange={handleCheckboxChange}
                    name={center.id.toString()}
                    checked={selectedCenters.includes(center.id.toString())}
                  />
                }
                label={center.centerNumber}
              />
            ))}
          </DialogContent>
          <DialogActions style={{ justifyContent: "space-between" }}>
            <Button onClick={handleCentersDialogClose}>Cancel</Button>
            <Button onClick={handleConfirm}>Confirm</Button>
          </DialogActions>
        </Dialog>
      </div>
    );
  };

  const columns = [
    { field: "name", headerName: "Name", flex: 1 },
    { field: "firstname", headerName: "First name", flex: 1 },
    { field: "email", headerName: "Mail", flex: 1 },
    { field: "phoneNumber", headerName: "Phone", flex: 1 },
  ];

  React.useEffect(() => {
    if (protocolChanged) {
      setProtocolChanged(false);
    }
    store.dispatch(getStudyInfo(studyId));
  }, [studyId, protocolChanged]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "auto",
        }}
      >
        <div style={{ width: "100%" }}>
          <Box mx={4} mt={8}>
            <Grid container direction="row" spacing={2}>
              <Grid item xs={4}>
                <TextField
                  label="CDL Study Code"
                  value={study.cdlStudyCode || ""}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Sponsor Study Code"
                  value={study.sponsorStudyCode || ""}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Sponsor"
                  value={study.sponsor?.name || ""}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
            </Grid>
          </Box>
          <Box m={4}>
            <TextField
              value="SPONSOR MANAGERS"
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />
            {sponsorManagers && sponsorManagers?.length > 0 ? (
              <DataGrid
                disableRowSelectionOnClick
                slots={{
                  noRowsOverlay: NoRowOverlay,
                  loadingOverlay: LinearProgress,
                }}
                rows={sponsorManagers}
                columns={columns}
                loading={isLoading}
                initialState={{
                  pagination: {
                    paginationModel: { page: 0, pageSize: 10 },
                  },
                }}
                pageSizeOptions={[10, 20]}
                checkboxSelection
                hideFooter
              />
            ) : (
              <div style={{ display: "flex", justifyContent: "center" }}>
                There are no sponsor managers for this study yet
              </div>
            )}
          </Box>
          <Box m={4}>
            <TextField
              value="MONITORS"
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />
            {monitors && monitors?.length > 0 ? (
              <DataGrid
                disableRowSelectionOnClick
                slots={{
                  noRowsOverlay: NoRowOverlay,
                  loadingOverlay: LinearProgress,
                }}
                rows={monitors}
                columns={columns}
                loading={isLoading}
                initialState={{
                  pagination: {
                    paginationModel: { page: 0, pageSize: 10 },
                  },
                }}
                pageSizeOptions={[10, 20]}
                checkboxSelection
                hideFooter
              />
            ) : (
              <div style={{ display: "flex", justifyContent: "center" }}>
                There are no monitors for this study yet
              </div>
            )}
          </Box>

          <Box m={4}>
            <TextField
              value="PROTOCOLS"
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />
            {protocols && protocols?.length > 0 ? (
              <DataGrid
                disableRowSelectionOnClick
                slots={{
                  noRowsOverlay: NoRowOverlay,
                  loadingOverlay: LinearProgress,
                }}
                rows={protocols}
                columns={[
                  { field: "reference", headerName: "Reference", flex: 0.4 },
                  {
                    field: "startDate",
                    headerName: "Start Date",
                    flex: 0.4,
                    valueFormatter: (params) => {
                      return dayjs(params.value).format("DD/MM/YYYY");
                    },
                  },
                  {
                    field: "edit",
                    headerName: "",
                    sortable: false,
                    width: 250,
                    disableClickEventBubbling: true,
                    renderCell: renderEditCell,
                  },
                  {
                    field: "delete",
                    headerName: "",
                    sortable: false,
                    width: 150,
                    disableClickEventBubbling: true,
                    renderCell: (params) => {
                      const onClick = async () => {
                        const id = params.row.id;
                        Swal.fire({
                          title: 'Are you sure?',
                          text: "You won't be able to revert this!",
                          icon: 'warning',
                          showCancelButton: true,
                          confirmButtonColor: "#1e3179",
                          confirmButtonText: 'Yes, delete it!'
                        }).then(async (result) => {
                          if (result.isConfirmed) {
                            try {
                              const protocolDeleted = await deleteProtocol(id);
                              if (protocolDeleted) {
                                Swal.fire({
                                  icon: "success",
                                  title: "Protocol deleted successfully",
                                  timer: 2000,
                                  timerProgressBar: true,
                                  confirmButtonColor: "#1e3179",
                                });
                                setProtocolChanged(true);
                              }
                            } catch (error) {
                              Swal.fire({
                                icon: "error",
                                title: "Error",
                                text: "Failed to delete protocol",
                              });
                            }
                          }
                        })
                      };

                      return <Button onClick={onClick}>Delete PROTOCOL</Button>;
                    },
                  },
                ]}
                loading={isLoading}
                pageSizeOptions={[10, 20]}
                hideFooter
              />
            ) : (
              <div style={{ display: "flex", justifyContent: "center" }}>
                There are no additional protocols for this study yet
              </div>
            )}

            <Box display="flex" justifyContent="center">
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={handleNewProtocol}
                style={{ padding: "16px 88px", marginTop: "16px" }}
              >
                Add a new protocol
              </Button>
              <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby="form-dialog-title"
              >
                <DialogTitle id="form-dialog-title">New Protocol</DialogTitle>
                <DialogContent>
                  <Box mb={2}>
                    <TextField
                      autoFocus
                      margin="dense"
                      id="reference"
                      label="Reference"
                      type="text"
                      fullWidth
                      value={reference}
                      onChange={(event) => setReference(event.target.value)}
                    />
                  </Box>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="Start Date"
                      name="start_date"
                      value={dayjs(startDate)}
                      onChange={(newValue) => {
                        setStartDate(newValue.format("YYYY-MM-DD"));
                      }}
                      sx={{ width: "100%" }}
                    />
                  </LocalizationProvider>
                </DialogContent>
                <DialogActions>
                  <Button onClick={handleClose} color="primary">
                    Cancel
                  </Button>
                  <Button onClick={handleCreateProtocol} color="primary">
                    Create
                  </Button>
                </DialogActions>
              </Dialog>
            </Box>
          </Box>
        </div>
      </Paper>
    </Grid>
  );
};
