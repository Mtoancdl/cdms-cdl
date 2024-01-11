import Grid from "@mui/material/Grid";
import { getCenterUsers } from "../../../redux/actions/user";
import Paper from "@mui/material/Paper";
import { useSelector } from "react-redux";
import * as React from "react";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalCenter } from "../../modals/Center";
import { getCenter, getCenters } from "../../../redux/actions/center";
import { store } from "../../../store";
import { useLocation } from "react-router-dom";
import { TextField } from "@mui/material";
import { Box } from "@mui/system";
import { DataGrid } from "@mui/x-data-grid";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import LinearProgress from "@mui/material/LinearProgress";

const SPACING = 50;
const columns = [
  { field: "name", headerName: "Name", width: 130 },
  { field: "firstname", headerName: "First name", width: 130 },
  { field: "email", headerName: "Mail", width: 200 },
  { field: "phoneNumber", headerName: "Phone", width: 130 },
];

export const ScreenCenterInfo = (props) => {
  const location = useLocation();
  const centerId = location.state?.centerId;
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const center = useSelector((state) => state.center.center);
  const employees = useSelector((state) => state.user.employees);
  const monitors = useSelector((state) => state.user.monitors);

  const isLoading = useSelector((state) => state.user.isLoadingUsers);

  React.useEffect(() => {
    store.dispatch(getCenter(centerId));
    store.dispatch(getCenterUsers(centerId));
  }, [centerId]);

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
          <Box m={4}>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField
                  label="Center Number"
                  value={center?.centerNumber || ""}
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Status"
                  value={center?.status || ""}
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Office Phone"
                  value={center?.officePhone || ""}
                  InputProps={{
                    readOnly: true,
                  }}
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
              label="Address"
              value={`${center?.address}, ${center?.city}, ${center?.country}`}
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
              multiline
              maxRows={4}
            />
          </Box>

          <Box m={4}>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField
                  label="Contact Name"
                  value={center?.contactName || ""}
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Contact Phone"
                  value={center?.contactPhone || ""}
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Contact Email"
                  value={center?.contactEmail || ""}
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
            </Grid>
          </Box>
          <Box mx={4} mt={8}>
            <TextField
              value="CENTER EMPLOYEES"
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />
            {employees.length > 0 ? (
              <DataGrid
                disableRowSelectionOnClick
                slots={{
                  noRowsOverlay: NoRowOverlay,
                  loadingOverlay: LinearProgress,
                }}
                rows={employees}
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
                There are no center employees for this center yet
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
            {monitors.length > 0 ? (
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
                There are no monitors for this center yet
              </div>
            )}
          </Box>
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
      <ModalCenter
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            console.log("load centers after closing modal");
            store.dispatch(getCenters());
          }
        }}
      ></ModalCenter>
    </Grid>
  );
};
