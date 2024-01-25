import { useLocation, useNavigate } from "react-router-dom";
import { Button, Grid } from "@mui/material";
import Paper from "@mui/material/Paper";
import { CustomTextField } from "../../ui/CustomTextField";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { DataGrid } from "@mui/x-data-grid";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { useSelector } from "react-redux";
import { instance } from "../../../axios";
import Swal from "sweetalert2";

export const ScreenConfirmOrderForm = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const orderData = location.state?.orderData;
  const materials = location.state.materials;
  const centerId = location.state?.centerId;
  const studyId = location.state?.studyId;
  const centerNumber = location.state?.centerNumber;
  const studyCode = location.state?.studyCode;

  if (!orderData) {
    return null; 
  }

  const shippingAddress = [
    orderData?.ward && `Ward: ${orderData.ward.replace(/,/g, "")}`,
    orderData?.floor && `Floor: ${orderData.floor.replace(/,/g, "")}`,
    orderData?.building && `Building: ${orderData.building.replace(/,/g, "")}`,
    orderData?.hospital.replace(/,/g, ""),
    orderData?.street.replace(/,/g, ""),
    orderData?.city.replace(/,/g, ""),
    orderData?.zipcode.replace(/,/g, ""),
    orderData?.country.replace(/,/g, ""),
  ]
    .filter(Boolean)
    .join(", ");

  const handleEditOrder = () => {
    navigate("/orders/new", {
      state: {
        orderData,
        materials,
        centerId,
        studyId,
        centerNumber,
        studyCode,
      },
    });
  };

  const handleConfirmOrder = async () => {
    try {
      // Create the order
      const orderResponse = await instance({
        method: "POST",
        url: "/order",
        data: {
          status: "placed",
          orderDate: new Date(),
          UserId: user.id,
          centerId: centerId,
          totalQuantity: materials.reduce(
            (total, material) => total + material.quantity,
            0
          ),
          shippingAddress: shippingAddress,
          comment: orderData.comment,
        },
      });

      // Get the created order's id to link the supplies
      const orderId = orderResponse.data.id;
      for (const material of materials) {
        const supplyResponse = await instance({
          method: "POST",
          url: "/supply",
          data: {
            materialId: material.id,
            quantity: material.quantity,
            orderId: orderId,
          },
        });
        console.log("supplyResponse", supplyResponse);
      }
      // Display a popup message
      Swal.fire({
        title: "Success!",
        text: "Your order was successfully created",
        icon: "success",
        timer: 2000,
        timerProgressBar: true,
        confirmButtonColor: "#1e3179",
      });
      navigate(`/order-info`, { state: { orderId: orderId } });
    } catch (error) {
      Swal.fire({
        title: "Error!",
        text: "An error occurred while creating the order",
        icon: "error",
        confirmButtonColor: "#1e3179",
      });
      console.error("An error occurred while creating the order:", error);
      navigate(`/orders/`);
    }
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

  const CustomDataGrid = ({ rows, headerName, disabled }) => {
    const columns = [
      {
        field: "name",
        headerName: headerName,
        flex: 0.8,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "quantity",
        headerName: "Quantity",
        flex: 0.2,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        editable: !disabled,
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
        disableColumnMenu
        isRowSelectable={() => !disabled}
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
          <TextField
            value="SHIPPING ADDRESS"
            InputProps={{
              readOnly: true,
            }}
            inputProps={{
              style: { textAlign: "center" },
            }}
            fullWidth
            style={{ marginBottom: "16px" }}
          />

          <Grid container spacing={3}>
            {Object.entries(orderData).map(([key, value]) => {
              if (["centerId", "comment"].includes(key)) {
                return null;
              }

              return (
                <CustomTextField
                  key={key}
                  name={key}
                  defaultValue={value}
                  disabled
                />
              );
            })}
          </Grid>
        </Box>
        {/* ADD the materials */}
        <Box sx={{ p: 2 }}>
          <div style={{ width: "100%" }}>
            <TextField
              value="MATERIAL ORDER"
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />
            <CustomDataGrid
              rows={materialsTypeMaterial}
              headerName="Material"
              disabled
            />
            <CustomDataGrid
              rows={materialsTypeSupply}
              headerName="Supply"
              disabled
            />
            <CustomDataGrid
              rows={materialsTypeReagent}
              headerName="Reagent"
              disabled
            />
            <CustomDataGrid
              rows={materialsTypeDocuments}
              headerName="Document"
              disabled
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

          <Box mb={4}>
            <TextField
              value="PERSON PLACING THIS ORDER"
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
              style={{ marginBottom: "16px" }}
            />
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField
                  label="Name"
                  value={user.firstname + " " + user.name}
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                  disabled
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Email"
                  value={user.email}
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                  disabled
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Date"
                  value={new Date().toLocaleDateString()}
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                  disabled
                />
              </Grid>
            </Grid>
          </Box>

          <Grid container item xs={12} justifyContent={"space-between"}>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleEditOrder}
              size="large"
              style={{ padding: "16px 88px" }}
            >
              Edit Order
            </Button>

            <Button
              variant="contained"
              size="large"
              color="primary"
              style={{ padding: "16px 88px" }}
              onClick={handleConfirmOrder}
            >
              Confirm Order
            </Button>
          </Grid>
        </Box>
      </Paper>
    </Grid>
  );
};
