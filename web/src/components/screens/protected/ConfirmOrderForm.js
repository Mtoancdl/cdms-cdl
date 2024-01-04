import { useLocation, useNavigate } from "react-router-dom";
import { Button, Grid } from "@mui/material";
import Paper from "@mui/material/Paper";
import { CustomTextField } from "../../ui/CustomTextField";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { DataGrid } from "@mui/x-data-grid";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";

export const ScreenConfirmOrderForm = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const orderData = location.state?.orderData;
  const materials = location.state.materials;
  const centerId = location.state?.centerId;
  const studyId = location.state?.studyId;
  const centerNumber = location.state?.centerNumber;
  const studyName = location.state?.studyName;
  console.log(materials);

  const handleEditOrder = () => {
    navigate("/orders/new", {
      state: {
        orderData,
        materials,
        centerId,
        studyId,
        centerNumber,
        studyName,
      },
    });
  };

  const materialsTypeMaterial = materials.filter(
    (material) => material.type === "material"
  );
  const materialsTypeSupply = materials.filter(
    (material) => material.type === "supply"
  );
  const materialsTypeReagent = materials.filter(
    (material) => material.type === "reagent"
  );
  const materialsTypeDocuments = materials.filter(
    (material) => material.type === "documents"
  );

  const CustomDataGrid = ({ rows, headerName }) => {
    const columns = [
      { field: "name", headerName: headerName, flex: 0.8 },
      {
        field: "quantity",
        headerName: "Quantity",
        flex: 0.2,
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
          {Object.entries(orderData).map(([key, value]) => {
            if (["centerId", "comment"].includes(key)) {
              return null;
            }

            return (
              <CustomTextField
                key={key}
                id={key}
                name={key}
                label={key.charAt(0).toUpperCase() + key.slice(1)}
                defaultValue={value}
                readOnly
              />
            );
          })}
        </Grid></Box>
        {/* ADD the materials */}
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
          {orderData.comment !== "" && (
            <TextField
              id="comment"
              name="comment"
              label="Comment"
              fullWidth
              multiline
              rows={4}
              sx={{ mb: 2 }}
              value={orderData.comment}
              readOnly
            />
          )}
          <Grid container item xs={12} justifyContent={"space-between"}>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleEditOrder}
              size="large"
              style={{ padding: '16px 88px' }}
            >
              Edit Order
            </Button>

            <Button
              variant="contained"
              size="large"
              color="primary"
              style={{ padding: '16px 88px' }}
            >
              Confirm Order
            </Button>
          </Grid>
        </Box>
      </Paper>
    </Grid>
  );
};
