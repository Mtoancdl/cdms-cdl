import React from "react";
import { Grid, TextField } from "@mui/material";

export const CustomTextField = ({
  required = true,
  disabled = false,
  value,
  onChange,
  error,
  ...props
}) => {
  return (
    <Grid item xs={12} sm={6}>
      <TextField 
        fullWidth 
        required={required} 
        disabled={disabled} 
        error={error} 
        helperText={error ? 'Please fill in this field' : ''} 
        value={value} 
        onChange={onChange} 
        {...props} 
      />
    </Grid>
  );
};