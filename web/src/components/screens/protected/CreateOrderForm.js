import * as React from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { store } from "../../../store";
import { getMaterialsForOrder } from "../../../redux/actions/material";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

const columns = [
  { field: "name", headerName: "Name", width: 500 },
  {
    field: "quantity",
    headerName: "Quantity",
    width: 130,
    editable: true,
  },
];

export const ScreenCreateOrderForm = (props) => {
  const location = useLocation();
  const centerId = location.state?.centerId;
  const centerNumber = location.state?.centerNumber;
  const materials = useSelector((state) => state.material.materials);
  const materialsWithId = materials.map((material, index) => ({
    id: index,
    ...material,
  }));

  React.useEffect(() => {
    if (centerId) {
      store.dispatch(getMaterialsForOrder(centerId));
    }
  }, [centerId]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
          p: 2,
        }}
      >
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="centerNumber"
              name="centerNumber"
              label="N° Site"
              fullWidth
              defaultValue={centerNumber}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="hospital"
              name="hospital"
              label="Hospital"
              fullWidth
              autoComplete="organization"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="ward"
              name="ward"
              label="Ward"
              fullWidth
              autoComplete="section"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="building"
              name="building"
              label="Building"
              fullWidth
              autoComplete="shipping address-level1"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="street"
              name="street"
              label="Street"
              fullWidth
              autoComplete="shipping address-line1"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="floor"
              name="floor"
              label="Floor"
              fullWidth
              autoComplete="shipping floor"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="zipcode"
              name="zipcode"
              label="Zipcode"
              fullWidth
              autoComplete="shipping postal-code"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="city"
              name="city"
              label="City"
              fullWidth
              autoComplete="shipping address-level2"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="country"
              name="country"
              label="Country"
              fullWidth
              autoComplete="shipping country"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              id="phone"
              name="phone"
              label="Phone"
              fullWidth
              autoComplete="phone"
            />
          </Grid>
        </Grid>
        <Box sx={{ p: 2 }}>
          <div style={{ width: "100%", height: "70vh" }}>
            <DataGrid
              slots={{
                noRowsOverlay: NoRowOverlay,
                loadingOverlay: LinearProgress,
              }}
              rows={materialsWithId}
              columns={columns}
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 30 },
                },
              }}
              pageSizeOptions={[30, 50]}
              disableSelectionOnClick
            />
          </div>
        </Box>
      </Paper>
      <Box sx={{ p: 2 }}>
        <Grid item xs={12}>
          <Button variant="contained" color="primary">
            Create Order
          </Button>
        </Grid>
      </Box>
    </Grid>
  );
};
