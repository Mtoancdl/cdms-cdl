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
  const studyId = location.state?.studyId;
  const studyName = location.state?.studyName;
  const center = useSelector((state) =>
    state.center.centers.find((center) => center.id === centerId)
  );
  const materials = useSelector((state) => state.material.materials);
  const [quantities, setQuantities] = React.useState({});

  const [hospital, setHospital] = React.useState("");
  const [ward, setWard] = React.useState("");
  const [building, setBuilding] = React.useState("");
  const [street, setStreet] = React.useState("");
  const [floor, setFloor] = React.useState("");
  const [zipcode, setZipcode] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [comment, setComment] = React.useState("");
  const [scrollPosition, setScrollPosition] = React.useState(0);
  const [errorMessage, setErrorMessage] = React.useState(''); // error if no material ordered
  const [fieldErrors, setFieldErrors] = React.useState({}); // error if fields are empty

  const validateFields = () => {
    const errors = {};
    if (hospital.trim() === '') {
      errors.hospital = 'This field cannot be empty';
    }
    if (street.trim() === '') {
      errors.street = 'This field cannot be empty';
    }
    if (zipcode.trim() === '') {
      errors.zipcode = 'This field cannot be empty';
    }
    if (phone.trim() === '') {
      errors.phone = 'This field cannot be empty';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  React.useEffect(() => {
    window.scrollTo(0, scrollPosition);
  }, [scrollPosition]);

  const handleScroll = () => {
    setScrollPosition(window.scrollY);
  };

  window.addEventListener("scroll", handleScroll);

  const materialsWithId = materials.map((material, index) => ({
    id: material.id,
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
      {
        field: "name",
        headerName: headerName,
        flex: 0.8,
        sortable: false,
        filterable: false,
        hideable: false,
      },
      {
        field: "quantity",
        headerName: "QUANTITY",
        flex: 0.2,
        editable: true,
        sortable: false,
        filterable: false,
        hideable: false,
        renderCell: (params) => (
          <TextField
            type="number"
            value={quantities[params.id] || 0}
            onChange={(e) => {
              let value = parseInt(e.target.value, 10);
              if (isNaN(value) || value < 0) {
                value = 0;
              }
              params.api.setEditCellValue(params.id, params.field, value);
              setQuantities((prev) => ({ ...prev, [params.id]: value })); // update quantities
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
      />
    );
  };

  const handleNewOrder = () => {
    const { centerNumber, city, country } = center;
    const materialsWithQuantity = materials
      .filter((material) => quantities[material.id] > 0)
      .map((material) => ({
        ...material,
        quantity: quantities[material.id],
      }));

      if (!validateFields()) {
        return;
      }

      if (materialsWithQuantity.length === 0) {
        setErrorMessage('You need add a quantity to at least one item to order');
        return;
      }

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
    };

    console.log(orderData);

    navigate("/orders/confirm", {
      state: {
        orderData,
        materials: materialsWithQuantity,
        centerId,
        studyId,
        centerNumber,
        studyName,
      },
    });
    window.removeEventListener("scroll", handleScroll);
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
          <TextField
                  value="SHIPPING ADDRESS"
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: 'center' },
                  }}
                  fullWidth
  sx={{ mt: 1, ml: 3 }}
                />
            <CustomTextField
              id="centerNumber"
              name="centerNumber"
              label="N° Site"
              value={centerNumber}
              readOnly
            />
            <CustomTextField
              id="hospital"
              name="hospital"
              label="Hospital"
              autoComplete="hospital"
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              error={!!fieldErrors.hospital}
  helperText={fieldErrors.hospital}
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
              error={!!fieldErrors.street}
  helperText={fieldErrors.street}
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
              error={!!fieldErrors.zipcode}
  helperText={fieldErrors.zipcode}
            />
            <CustomTextField
              id="city"
              name="city"
              label="City"
              autoComplete="city"
              value={center.city}
              readOnly
            />
            <CustomTextField
              id="country"
              name="country"
              label="Country"
              autoComplete="country"
              value={center.country}
              readOnly
            />
            <CustomTextField
              id="phone"
              name="phone"
              label="Phone"
              autoComplete="phone"
              defaultValue={center.officePhone}
              onChange={(e) => setPhone(e.target.value)}
              error={!!fieldErrors.phone}
  helperText={fieldErrors.phone}
            />
          </Grid>
        </Box>
        <Box sx={{ p: 2 }}>
          <div style={{ width: "100%" }}>
          <TextField
                  value="MATERIAL ORDER"
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: 'center' },
                  }}
                  fullWidth
                />
            <CustomDataGrid
              rows={materialsTypeMaterial}
              headerName="MATERIALS"
            />
            <CustomDataGrid rows={materialsTypeSupply} headerName="SUPPLIES" />
            <CustomDataGrid rows={materialsTypeReagent} headerName="REAGENTS" />
            <CustomDataGrid
              rows={materialsTypeDocuments}
              headerName="DOCUMENTS"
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
            rows={3}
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
              style={{ padding: '16px 88px' }}
            >
              Create Order
            </Button>
          </Grid>
            {errorMessage && 
              <div style={{ 
                color: '#721c24', 
                backgroundColor: '#f8d7da', 
                borderColor: '#f5c6cb', 
                padding: '10px', 
                margin: '15px', 
                border: '1px solid transparent', 
                borderRadius: '4px' 
              }}>
                {errorMessage}
              </div>
            }
        </Box>
      </Paper>
    </Grid>
  );
};
