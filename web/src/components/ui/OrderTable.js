import {
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  Paper,
} from "@mui/material";
import { format } from "date-fns";
import * as React from "react";
import Button from "@mui/material/Button";
import { useNavigate } from "react-router-dom";

export default function OrderTable({
  order,
  studyCode,
  centerNumber,
  centerId,
  cdlUser,
  studyId,
}) {
  const navigate = useNavigate();

  const handleShipmentDetails = (shipmentIndex) => {
    navigate("/shipping", {
      state: { order, orderId: order.id, centerNumber, studyCode, studyId, shipmentIndex, centerId },
    });
  };
  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="simple table">
        <TableBody>
          <TableRow>
            <TableCell>Study</TableCell>
            <TableCell>Center Number</TableCell>
            <TableCell>Order Number</TableCell>
            <TableCell>Order Date</TableCell>
            {order.status !== "placed" && (
              <TableCell>Confirmation Date</TableCell>
            )}
            <TableCell>Status</TableCell>
            {order.shipments && order.shipments.length === 1 && (
              <>
                <TableCell>Sending Date</TableCell>
                <TableCell>Delivery Date</TableCell>
                <TableCell>Total Quantity</TableCell>
              </>
            )}
          </TableRow>
          <TableRow>
            <TableCell>{studyCode}</TableCell>
            <TableCell>{centerNumber}</TableCell>
            <TableCell>{order.orderNumber}</TableCell>
            <TableCell>
              {new Date(order.orderDate).toLocaleDateString("en-GB")}
            </TableCell>
            {order.status !== "placed" && (
              <TableCell>
                {new Date(order.confirmationDate).toLocaleDateString("en-GB")}
              </TableCell>
            )}
            <TableCell>{order.status}</TableCell>
            {order.shipments && order.shipments.length === 1 && (
              <>
                <TableCell>
                  {format(
                    new Date(order.shipments[0].sendingDate),
                    "dd/MM/yyyy"
                  )}
                </TableCell>
                <TableCell>
                  {order.shipments[0].deliveryDate
                    ? format(
                        new Date(order.shipments[0].deliveryDate),
                        "dd/MM/yyyy"
                      )
                    : "Not delivered yet"}
                </TableCell>
                <TableCell>{order.totalQuantity}</TableCell>
              </>
            )}
          </TableRow>
        </TableBody>
      </Table>
      {order.shipments &&
        cdlUser &&
        order.shipments.map((shipment, index) => (
          <Table sx={{ minWidth: 650 }} aria-label="simple table" key={index}>
            <TableBody>
              <TableRow style={{ backgroundColor: "#5b6db1" }}>
                <TableCell>Shipment {index + 1}: </TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Sending Date</TableCell>
                <TableCell>Delivery Date</TableCell>
                {cdlUser && <TableCell>Packing Slip</TableCell>}
                <TableCell>Quantity Shipped</TableCell>
                {shipment.comment && <TableCell>Comment</TableCell>}
              </TableRow>
              <TableRow>
                <TableCell>
                  <Button
                    variant="contained"
                    size="large"
                    color="primary"
                    style={{
                      padding: "16px 24px",
                      marginTop: "1rem",
                      display: "block",
                      marginLeft: "auto",
                      marginRight: "auto",
                    }}
                    onClick={() => handleShipmentDetails(index)} 
                  >
                    shipping details
                  </Button>
                </TableCell>
                <TableCell>{shipment.status}</TableCell>
                <TableCell>
                  {format(new Date(shipment.sendingDate), "dd/MM/yyyy")}
                </TableCell>
                <TableCell>
                  {shipment.deliveryDate
                    ? format(new Date(shipment.deliveryDate), "dd/MM/yyyy")
                    : "Not delivered yet"}
                </TableCell>
                {cdlUser && <TableCell>{shipment.packingSlip}</TableCell>}
                <TableCell>{shipment.shippedQuantity}</TableCell>
                {shipment.comment && <TableCell>{shipment.comment}</TableCell>}
              </TableRow>
            </TableBody>
          </Table>
        ))}
    </TableContainer>
  );
}
