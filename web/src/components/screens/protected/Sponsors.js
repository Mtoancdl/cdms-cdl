import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { useSelector } from "react-redux";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import * as React from "react";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import LinearProgress from "@mui/material/LinearProgress";
import AddIcon from "@mui/icons-material/Add";
import { ModalSponsor } from "../../modals/Sponsor";
import { store } from "../../../store";
import { getSponsors } from "../../../redux/actions/sponsor";

const SPACING = 50;

export const ScreenSponsors = (props) => {
  const sponsors = useSelector((state) => state.sponsor.sponsors);
  const isLoading = useSelector((state) => state.sponsor.isLoadingSponsors);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  React.useEffect(() => {
    store.dispatch(getSponsors());
  }, []);

  const columns = [
    { field: "name", headerName: "Name", width: 130 },
    { field: "address", headerName: "Address", width: 200 },
    { field: "city", headerName: "City", width: 130 },
    { field: "country", headerName: "Country", width: 130 },
  ];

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
            rows={sponsors}
            columns={columns}
            loading={isLoading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            pageSizeOptions={[10, 20]}
            rowHeight={40}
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
      <ModalSponsor
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            store.dispatch(getSponsors());
          }
        }}
      ></ModalSponsor>
    </Grid>
  );
};
