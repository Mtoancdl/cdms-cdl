import { useLocation } from 'react-router-dom';
import { Button, Grid, Typography } from '@mui/material';
import Paper from "@mui/material/Paper";
import { CustomTextField } from '../../ui/CustomTextField';

export const ScreenConfirmOrderForm = (props) => {
    const location = useLocation();
    const orderData = location.state?.orderData;
    const materials = location.state?.materials;

    return (
        <Grid item xs={12}>
            <Paper
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    p: 2,
                }}
            >
                <Grid container spacing={3}>

                    {Object.entries(orderData).map(([key, value]) => {
                        if (['centerId', 'comment', 'supplies', 'materials'].includes(key)) {
                            return null;
                        }

                        return (
                            <CustomTextField
                                key={key}
                                id={key}
                                name={key}
                                label={key.charAt(0).toUpperCase() + key.slice(1)}
                                autoComplete={key}
                                defaultValue={value}
                                disabled
                            />
                        );
                    })}

                    {/* ADD the materials */}

                    <Grid item xs={6}>
    <Button variant="contained" color="secondary" >
      Edit Order
    </Button>
  </Grid>

  {/* Confirm Order button */}
  <Grid item xs={6}>
    <Button variant="contained" color="primary" >
      Confirm Order
    </Button>
  </Grid>
                </Grid>
            </Paper>
        </Grid>
    );
};