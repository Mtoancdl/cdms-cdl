import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { DataGrid } from "@mui/x-data-grid";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { format } from "date-fns";
import * as React from "react";
import { useSelector } from "react-redux";
import { store } from "../../../store";
import { getOrder } from "../../../redux/actions/order";
import { useLocation } from "react-router-dom";

export const ScreenCreateShippingForm = (props) => {
  const location = useLocation();
  const orderId = location.state?.orderId;
  const order = useSelector((state) => state.order.order);
  const [isLoading, setIsLoading] = React.useState(true);
  const centerNumber = location.state?.centerNumber;
  const studyCode = location.state?.studyCode;

  const [editRowsModel, setEditRowsModel] = React.useState({});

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
        flex: 0.3,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        valueGetter: (params) => params.row.Material.name,
      },
      {
        field: "quantity",
        headerName: "Quantity Needed",
        flex: 0.2,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "shippingQuantity",
        headerName: "Quantity Sent",
        flex: 0.2,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        editable: true,
        renderCell: (params) => (
          <div
            onDoubleClick={(event) => {
              event.stopPropagation();
              params.api.setCellMode(params.id, params.field, "edit");
            }}
          >
            {params.isEditable ? (
              <NumericInputCell {...params} />
            ) : (
              params.value
            )}
          </div>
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
        editRowsModel={editRowsModel}
        onEditCellChange={(id, field, props) => {
          setEditRowsModel((state) => {
            return { ...state, [id]: { ...state[id], [field]: { ...props } } };
          });
        }}
        onCellDoubleClick={(params, event) => {
          event.defaultMuiPrevented = true;
          setEditRowsModel((state) => {
            return {
              ...state,
              [params.id]: {
                ...state[params.id],
                [params.field]: { value: params.value, isEditing: true },
              },
            };
          });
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

  // Cell editor for numeric input
  function NumericInputCell(props) {
    const { id, value, api, field } = props;

    const handleChange = (event) => {
      api.setEditCellValue({ id, field, value: event.target.value }, event);
    };

    return (
      <TextField
        type="number"
        defaultValue={value}
        onBlur={handleChange}
        autoFocus
        fullWidth
      />
    );
  }

  React.useEffect(() => {
    store.dispatch(getOrder(orderId)).then(() => setIsLoading(false));
  }, [orderId]);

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
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="simple table">
              <TableBody>
                <TableRow>
                  <TableCell>Study</TableCell>
                  <TableCell>Center Number</TableCell>
                  <TableCell>Order Number</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Order Date</TableCell>
                  {order.status === "confirmed" && (
                    <TableCell>Confirmation Date</TableCell>
                  )}
                  {order.status === "sent" && (
                    <TableCell>Sending Date</TableCell>
                  )}
                  {(order.status === "delivered" ||
                    order.status === "received") && (
                    <TableCell>Delivery Date</TableCell>
                  )}
                  <TableCell>Material Quantity</TableCell>
                  {order.comment && <TableCell>Comment</TableCell>}
                </TableRow>
                <TableRow>
                  <TableCell>{studyCode}</TableCell>
                  <TableCell>{centerNumber}</TableCell>
                  <TableCell>{order.orderNumber}</TableCell>
                  <TableCell>{order.status}</TableCell>
                  <TableCell>
                    {format(new Date(order.orderDate), "dd/MM/yyyy")}
                  </TableCell>
                  {order.status === "confirmed" && (
                    <TableCell>
                      {order.confirmationDate
                        ? format(new Date(order.confirmationDate), "dd/MM/yyyy")
                        : ""}
                    </TableCell>
                  )}
                  {order.status === "sent" && (
                    <TableCell>
                      {order.sendingDate
                        ? format(new Date(order.sendingDate), "dd/MM/yyyy")
                        : ""}
                    </TableCell>
                  )}
                  {(order.status === "delivered" ||
                    order.status === "received") && (
                    <TableCell>
                      {/* TODO : DELIVERY DATE IS SHIPMENT.DELIVERYDATE  */}
                      {order.deliveryDate
                        ? format(new Date(order.deliveryDate), "dd/MM/yyyy")
                        : ""}
                    </TableCell>
                  )}
                  <TableCell>{order.totalQuantity}</TableCell>
                  {order.comment && <TableCell>{order.comment}</TableCell>}
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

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
      </Paper>
    </Grid>
  );
};
