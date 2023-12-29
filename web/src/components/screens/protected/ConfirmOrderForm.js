import { useLocation } from 'react-router-dom';
import { Button, Grid, Typography } from '@mui/material';

export const ConfirmOrderForm = () => {
    const location = useLocation();
    const orderData = location.state?.orderData;

    return (
        <Grid container spacing={3}>
            {Object.entries(orderData).map(([key, value]) => (
                <Grid item xs={12} key={key}>
                    <Typography variant="body1">
                        <strong>{key}:</strong> {value}
                    </Typography>
                </Grid>
            ))}

            <Grid item xs={12}>
                {/* onClick= handle edit order */} 
                <Button variant="contained" color="secondary" >
                    Edit Order
                </Button>
                {/* onClick= handle confirm order */}
                <Button variant="contained" color="primary" >
                    Confirm Order
                </Button>
            </Grid>
        </Grid>
    );
};