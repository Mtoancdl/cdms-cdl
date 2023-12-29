import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { useSelector } from "react-redux";
import * as React from "react";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalCenter } from "../../modals/Center";
import { getCenter, getCenters } from "../../../redux/actions/center";
import { store } from "../../../store";
import { useLocation } from "react-router-dom";
import { Card, CardContent, Typography } from "@material-ui/core";

const SPACING = 50;

export const ScreenProfiles = (props) => {
  const location = useLocation();
  const centerId = location.state?.centerId;
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const center = useSelector((state) => state.center.center);

  React.useEffect(() => {
    if (centerId) {
      store.dispatch(getCenter(centerId));
    }
  }, [centerId]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "70vh" }}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="div">
                {center?.centerNumber}
              </Typography>
              <Typography variant="body2" color="inherit">
                Address: {center?.address}, {center?.city}, {center?.country}
              </Typography>
              <Typography variant="body2" color="inherit">
                Contact: {center?.contactName}, {center?.contactEmail},{" "}
                {center?.contactPhone}
              </Typography>
              <Typography variant="body2" color="inherit">
                Office Phone: {center?.officePhone}
              </Typography>
              <Typography variant="body2" color="inherit">
                Status: {center?.status}
              </Typography>
            </CardContent>
          </Card>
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
