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
import { getCenters } from "../../../redux/actions/center";
import { store } from "../../../store";

const SPACING = 50;

export const ScreenSponsors = (props) => {
  const sponsors = useSelector((state) => state.sponsor.sponsors);
  const isLoading = useSelector((state) => state.sponsor.isLoadingSponsors);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  const columns = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "name", headerName: "Name", width: 130 },
    { field: "address", headerName: "Address", width: 200 },
    { field: "city", headerName: "City", width: 130 },
    { field: "country", headerName: "Country", width: 130 },
  ];

  React.useEffect(() => {
    if (sponsors)
      sponsors.map((sponsor) => {
        return sponsor;
      });
  }, [sponsors]);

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
                paginationModel: { page: 0, pageSize: 5 },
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
      <ModalSponsor
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            console.log("load centers after closing modal");
            store.dispatch(getCenters());
          }
        }}
      ></ModalSponsor>
    </Grid>
  );
};
