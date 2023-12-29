import React from 'react';
import { Grid, TextField } from '@mui/material';

export const CustomTextField = ({
    id,
    name,
    label,
    autoComplete,
    defaultValue,
    required = true,
}) => {
    return (
        <Grid item xs={12} sm={6}>
            <TextField
                required={required}
                id={id}
                name={name}
                label={label}
                fullWidth
                autoComplete={autoComplete}
                defaultValue={defaultValue}
            />
        </Grid>
    );
};