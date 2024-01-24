import { Grid, Paper, Box, TextField } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import CloseIcon from '@mui/icons-material/Close';
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import * as React from "react";
import { useSelector } from "react-redux";
import { store } from "../../../store";
import { getOrder } from "../../../redux/actions/order";
import { useLocation } from "react-router-dom";
import OrderTable from "../../ui/OrderTable";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import OutlinedInput from "@mui/material/OutlinedInput";
import Button from "@mui/material/Button";
import { getProductionsByMaterial } from "../../../redux/actions/production";

export const ScreenCreateShippingForm = (props) => {
  const location = useLocation();
  const orderId = location.state?.orderId;
  const order = useSelector((state) => state.order.order);
  const [productions, setProductions] = React.useState({});
  const [productionsSent, setProductionsSent] = React.useState({});
  const [isLoading, setIsLoading] = React.useState(true);
  const centerNumber = location.state?.centerNumber;
  const studyCode = location.state?.studyCode;
  const [shippingQuantities, setShippingQuantities] = React.useState({});

  // Select component for quantity sent
  const QuantitySelect = ({ options, onChange, value = 0 }) => {
    return (
      <Select value={value} onChange={onChange} input={<OutlinedInput />}>
        {options.map((option, index) => (
          <MenuItem key={index} value={option}>
            {option}
          </MenuItem>
        ))}
      </Select>
    );
  };

  // action for sending shipment button
  const handleNewShipment = () => {
    // const supplies = order.Supplies.map(supply => {
    //   return {
    //     supplyId: supply.id,
    //     shippingQuantity: supply.shippingQuantity
    //   }
    // });
    // const shipment = {
    //   orderId: orderId,
    //   supplies: supplies
    // }
    // store.dispatch(createShipment(shipment));
  };

  const materialsTypeMaterial = order.Supplies.filter(
    (supply) => supply.Material.type === "material"
  );
  const materialsTypeSupply = order.Supplies.filter(
    (supply) => supply.Material.type === "supply"
  );
  const materialsTypeReagent = order.Supplies.filter(
    (supply) => supply.Material.type === "reagent"
  );
  const materialsTypeDocuments = order.Supplies.filter(
    (supply) => supply.Material.type === "documents"
  );

  const CustomDataGrid = ({ rows, headerName }) => {
    const columns = [
      {
        field: "materialName",
        headerName: headerName,
        flex: 0.2,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        valueGetter: (params) => params.row.Material.name,
      },
      {
        field: "quantity",
        headerName: "Quantity Needed",
        flex: 0.1,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "shippingQuantity",
        headerName: "Quantity Sent",
        flex: 0.1,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params) => {
          return (
            <div>
              {(productionsSent[params.row.Material.id] || []).length}
            </div>
          );
        },
      },
      // References field to pick productions from the stock to select to send
      {
        field: "productions",
        headerName: "Productions Sent",
        flex: 0.2,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params) => {
          const options = productions[params.row.Material.id] || [];
          if (options.length === 0) {
            return <div>No production available at CDL</div>;
          }
          return (
            <Select
              value=""
              onChange={(event) => {
                setProductionsSent({
                  ...productionsSent,
                  [params.row.Material.id]: [
                    ...(productionsSent[params.row.Material.id] || []),
                    options.find((option) => option.id === event.target.value),
                  ],
                });
              }}
              input={<OutlinedInput />}
              style={{ width: '100%' }}
              disabled={(productionsSent[params.row.Material.id] || []).length >= params.row.quantity}
            >
              {options.map((option, index) => (
                <MenuItem key={index} value={option.id} style={{ height: '2rem' }}> 
                  {option.reference} 
                </MenuItem>
              ))}
            </Select>
          );
        },
      },
      {
        field: "selectedProductions",
        headerName: "Selected Productions",
        flex: 0.2,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params) => {
          return (
            <div>
              {(productionsSent[params.row.Material.id] || []).map((production, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ marginRight: '0.5rem' }}>{production.reference}</div>
                  <CloseIcon
                    onClick={() => {
                      setProductionsSent({
                        ...productionsSent,
                        [params.row.Material.id]: productionsSent[params.row.Material.id].filter(
                          (prod) => prod.id !== production.id
                        ),
                      });
                    }}
                    style={{ cursor: 'pointer', color: 'white', backgroundColor: 'darkblue', borderRadius: '50%' }}
                  />
                </div>
              ))}
            </div>
          );
        },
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
          if (
            params.field === "shippingQuantity" &&
            isNaN(Number(params.props.value))
          ) {
            alert("Please enter a valid number");
          }
        }}
      />
    );
  };

  // fetch order
  React.useEffect(() => {
    store.dispatch(getOrder(orderId)).then(() => setIsLoading(false));
  }, [orderId]);

  // fetch productions available to ship
  React.useEffect(() => {
    if (order) {
      order.Supplies.forEach((supply) => {
        store
          .dispatch(getProductionsByMaterial(supply.Material.id))
          .then((productions) => {
            console.log(`Productions for material ${supply.Material.id}:`, productions); 
            setProductions((prevProductions) => ({
              ...prevProductions,
              [supply.Material.id]: productions,
            }));
          });
      });
    }
  }, [order]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "auto" }}>
          <OrderTable
            order={order}
            studyCode={studyCode}
            centerNumber={centerNumber}
          />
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
            />

            <TextField
              value={order.shippingAddress}
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
              multiline
              maxRows={4}
            />
          </Box>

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
              />
              <CustomDataGrid rows={materialsTypeSupply} headerName="Supply" />
              <CustomDataGrid
                rows={materialsTypeReagent}
                headerName="Reagent"
              />
              <CustomDataGrid
                rows={materialsTypeDocuments}
                headerName="Document"
              />
            </div>
          </Box>
        </div>
        <Grid
          item
          xs={12}
          style={{ display: "flex", justifyContent: "flex-end" }}
        >
          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={handleNewShipment}
            style={{ padding: "16px 88px", margin: "16px" }}
          >
            Send shipment information
          </Button>
        </Grid>
      </Paper>
    </Grid>
  );
};
