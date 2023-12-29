import * as React from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { store } from "../../../store";
import { getMaterialsForOrder } from "../../../redux/actions/material";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { CustomTextField } from "../../ui/CustomTextField";

export const ScreenCreateOrderForm = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const centerId = location.state?.centerId;
  const centerNumber = location.state?.centerNumber;
  const center = useSelector((state) =>
    state.center.centers.find((center) => center.id === centerId)
  );
  const materials = useSelector((state) => state.material.materials);

  const [supplies, setSupplies] = React.useState([]);
  const [comment, setComment] = React.useState("");

  const materialsWithId = materials.map((material, index) => ({
    id: index,
    ...material,
  }));
  const materialsTypeMaterial = materialsWithId.filter(
    (material) => material.type === "material"
  );
  const materialsTypeSupply = materialsWithId.filter(
    (material) => material.type === "supply"
  );
  const materialsTypeReagent = materialsWithId.filter(
    (material) => material.type === "reagent"
  );
  const materialsTypeDocuments = materialsWithId.filter(
    (material) => material.type === "documents"
  );

  const CustomDataGrid = ({ rows, headerName }) => {
    const columns = [
      { field: "name", headerName: headerName, flex: 0.8 },
      {
        field: "quantity",
        headerName: "Quantity",
        flex: 0.2,
        editable: true,
        renderCell: (params) => (
          <TextField
            value={params.value}
            onChange={(e) => {
              if (!isNaN(e.target.value)) {
                params.setValue(e.target.value);
              }
            }}
            inputProps={{ pattern: "\\d*" }} // Only allow digits
          />
        ),
      },
    ];

    if (rows.length === 0) {
      return <div></div>;
    }

    return (
      <DataGrid
        slots={{
          noRowsOverlay: NoRowOverlay,
          loadingOverlay: LinearProgress,
        }}
        rows={rows}
        columns={columns}
        initialState={{
          pagination: {
            paginationModel: { page: 0, pageSize: 30 },
          },
        }}
        pageSizeOptions={[30, 50]}
        disableSelectionOnClick
        hideFooter
        autoHeight
        onEditCellChangeCommitted={(params) => {
          if (params.field === "quantity") {
            setSupplies((prevSupplies) => {
              const existingSupplyIndex = prevSupplies.findIndex(
                (supply) => supply.materialId === params.id
              );
              if (existingSupplyIndex !== -1) {
                // Update quantity of existing supply
                const newSupplies = [...prevSupplies];
                newSupplies[existingSupplyIndex].quantity = params.props.value;
                return newSupplies;
              } else {
                // Create a new supply
                const newSupply = {
                  materialId: params.id,
                  quantity: params.props.value,
                };
                return [...prevSupplies, newSupply];
              }
            });
          }
        }}
      />
    );
  };

  const handleNewOrder = () => {
    const orderData = {
      centerId,
      centerNumber,
      comment,
      supplies,
      // TODO : Check if i need to add something else
    };

    navigate("/confirm-order", { state: { orderData } });
  };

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
        <Box sx={{ p: 2 }}>
          <Grid container spacing={3}>
            <CustomTextField
              id="centerNumber"
              name="centerNumber"
              label="N° Site"
              defaultValue={centerNumber}
            />
            <CustomTextField
              id="hospital"
              name="hospital"
              label="Hospital"
              autoComplete="hospital"
            />
            <CustomTextField
              id="ward"
              name="ward"
              label="Ward"
              autoComplete="ward"
              required={false}
            />
            <CustomTextField
              id="building"
              name="building"
              label="Building"
              autoComplete="building"
              required={false}
            />
            <CustomTextField
              id="street"
              name="street"
              label="Street"
              autoComplete="street"
            />
            <CustomTextField
              id="floor"
              name="floor"
              label="Floor"
              autoComplete="floor"
              required={false}
            />
            <CustomTextField
              id="zipcode"
              name="zipcode"
              label="Zipcode"
              autoComplete="zipcode"
            />
            <CustomTextField
              id="city"
              name="city"
              label="City"
              autoComplete="city"
              defaultValue={center.city}
            />
            <CustomTextField
              id="country"
              name="country"
              label="Country"
              autoComplete="country"
              defaultValue={center.country}
            />
            <CustomTextField
              id="phone"
              name="phone"
              label="Phone"
              autoComplete="phone"
              defaultValue={center.officePhone}
            />
          </Grid>
        </Box>
        <Box sx={{ p: 2 }}>
          <div style={{ width: "100%" }}>
            <CustomDataGrid
              rows={materialsTypeMaterial}
              headerName="Material"
            />
            <CustomDataGrid rows={materialsTypeSupply} headerName="Supply" />
            <CustomDataGrid rows={materialsTypeReagent} headerName="Reagent" />
            <CustomDataGrid
              rows={materialsTypeDocuments}
              headerName="Document"
            />
          </div>
        </Box>
        <Box sx={{ p: 2 }}>
          <TextField
            id="comment"
            name="comment"
            label="Comment"
            fullWidth
            multiline
            rows={4}
            sx={{ mb: 2 }}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <Grid item xs={12} justifyContent="flex-end">
            <Button
              variant="contained"
              color="primary"
              onClick={handleNewOrder}
            >
              Create Order
            </Button>
          </Grid>
        </Box>
      </Paper>
    </Grid>
  );
};
