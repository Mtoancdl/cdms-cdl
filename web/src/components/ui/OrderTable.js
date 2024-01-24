import { Table, TableBody, TableCell, TableRow, TableContainer, Paper } from '@mui/material';
import { format } from 'date-fns';

export default function OrderTable({ order, studyCode, centerNumber }) {
    return (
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
    );
}