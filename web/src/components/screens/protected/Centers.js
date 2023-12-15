import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { useSelector } from "react-redux";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import * as React from "react";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import LinearProgress from "@mui/material/LinearProgress";
import AddIcon from "@mui/icons-material/Add";
import { ModalCenter } from "../../modals/Center";
import { getCenters } from "../../../redux/actions/center";
import { store } from "../../../store";

const SPACING = 50;

export const ScreenCenters = (props) => {
  const centers = useSelector((state) => state.center.centers);
  const isLoading = useSelector((state) => state.center.isLoadingCenters);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  const columns = [
    { field: "centerNumber", headerName: "Center number", width: 130 },
    { field: "country", headerName: "Country", width: 130 },
    { field: "city", headerName: "City", width: 100 },
    { field: "status", headerName: "Status", width: 100 },
    { field: "monitors", headerName: "Monitors", width: 130},
    { field: "Contact", headerName: "Contacts", width: 200}
  ];

  React.useEffect(() => {
    if (centers)
      centers.map((center) => {
        if (center.id === 1) {
          center.country = "France";
          center.city = "Paris";
          center.status = "open";
          center.studies = "2020-08";
        }
        if (center.id === 2) {
          center.country = "Belgium";
          center.city = "Bruxelles";
          center.status = "open";
          center.studies = "2020-08, 2021-08";
        }
        if (center.id === 3) {
          center.country = "Spain";
          center.city = "Barcelona";
          center.status = "closed";
          center.studies = "2020-08";
        }
        return center;
      });
  }, [centers]);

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
            rows={centers}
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
