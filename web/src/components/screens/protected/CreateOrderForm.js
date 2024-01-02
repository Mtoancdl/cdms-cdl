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
  const [hospital, setHospital] = React.useState("");
  const [ward, setWard] = React.useState("");
  const [building, setBuilding] = React.useState("");
  const [street, setStreet] = React.useState("");
  const [floor, setFloor] = React.useState("");
  const [zipcode, setZipcode] = React.useState("");
  const [phone, setPhone] = React.useState("");
// TODO: Test materials array for next screen (ConfirmOrderForm)
  const [updatedMaterials, setUpdatedMaterials] = React.useState([]);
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
            type="number"
            defaultValue={params.value || 0}
            onBlur={(e) => {
              let value = parseInt(e.target.value, 10);
              if (isNaN(value) || value < 0) {
                value = 0;
              }
              params.api.setEditCellValue(params.id, params.field, value);
            }}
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
            setUpdatedMaterials((prevMaterials) => {
              const existingMaterialIndex = prevMaterials.findIndex(
                (material) => material.id === params.id
              );
              if (existingMaterialIndex !== -1) {
                const newMaterials = [...prevMaterials];
                newMaterials[existingMaterialIndex].quantity = params.props.value;
                return newMaterials;
              } else {
                return [...prevMaterials, { ...params.row, quantity: params.props.value }];
              }
            });
          }
        }}
      />
    );
  };

  const handleNewOrder = () => {
    const { centerNumber, city, country } = center;

    const orderData = {
      centerId,
      centerNumber,
      //shipping address
      hospital,
      ward,
      building,
      street,
      floor,
      zipcode,
      city,
      country,
      phone,
      comment,
      // materials with quantity > 0
      materials: updatedMaterials.filter((material) => material.quantity > 0),    };

    console.log(orderData);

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
              disabled
            />
            <CustomTextField
              id="hospital"
              name="hospital"
              label="Hospital"
              autoComplete="hospital"
              onChange={(e) => setHospital(e.target.value)}
            />
            <CustomTextField
              id="ward"
              name="ward"
              label="Ward"
              autoComplete="ward"
              required={false}
              onChange={(e) => setWard(e.target.value)}
            />
            <CustomTextField
              id="building"
              name="building"
              label="Building"
              autoComplete="building"
              required={false}
              onChange={(e) => setBuilding(e.target.value)}
            />
            <CustomTextField
              id="street"
              name="street"
              label="Street"
              autoComplete="street"
              onChange={(e) => setStreet(e.target.value)}
            />
            <CustomTextField
              id="floor"
              name="floor"
              label="Floor"
              autoComplete="floor"
              required={false}
              onChange={(e) => setFloor(e.target.value)}
            />
            <CustomTextField
              id="zipcode"
              name="zipcode"
              label="Zipcode"
              autoComplete="zipcode"
              onChange={(e) => setZipcode(e.target.value)}
            />
            <CustomTextField
              id="city"
              name="city"
              label="City"
              autoComplete="city"
              defaultValue={center.city}
              disabled
            />
            <CustomTextField
              id="country"
              name="country"
              label="Country"
              autoComplete="country"
              defaultValue={center.country}
              disabled
            />
            <CustomTextField
              id="phone"
              name="phone"
              label="Phone"
              autoComplete="phone"
              defaultValue={center.officePhone}
              onChange={(e) => setPhone(e.target.value)}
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
          <Grid
            item
            xs={12}
            style={{ display: "flex", justifyContent: "flex-end" }}
          >
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={handleNewOrder}
              style={{ paddingLeft: 115, paddingRight: 115 }}
            >
              Create Order
            </Button>
          </Grid>
        </Box>
      </Paper>
    </Grid>
  );
};
