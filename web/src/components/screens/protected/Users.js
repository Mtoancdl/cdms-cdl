import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { useSelector } from "react-redux";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import * as React from "react";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import LinearProgress from "@mui/material/LinearProgress";
import AddIcon from "@mui/icons-material/Add";
import { getUsers } from "../../../redux/actions/user";
import { store } from "../../../store";

const SPACING = 50;

export const ScreenUsers = (props) => {
  const users = useSelector((state) => state.user.users);
  const isLoading = useSelector((state) => state.user.isLoadingUsers);

  const columns = [
    { field: "name", headerName: "Name", flex: 130 / 850 },
    { field: "firstname", headerName: "First name", flex: 130 / 850 },
    { field: "organization", headerName: "Organization", flex: 130 / 850 },
    { field: "role", headerName: "Role", flex: 130 / 850 },
    { field: "email", headerName: "Mail", flex: 200 / 850 },
    { field: "phoneNumber", headerName: "Phone", flex: 130 / 850 },
  ];

  React.useEffect(() => {
    store.dispatch(getUsers());
  }, []);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "85vh" }}>
          <DataGrid
            disableRowSelectionOnClick
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={users}
            columns={columns}
            loading={isLoading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            rowHeight={40}
            pageSizeOptions={[10, 20]}
            checkboxSelection
          />
        </div>
      </Paper>
      <Fab
        color="primary"
        aria-label="add"
        onClick={() => {}}
        style={{ position: "absolute", right: SPACING, bottom: SPACING }}
      >
        <AddIcon />
      </Fab>
    </Grid>
  );
};
