import React from "react";
import { Grid, TextField } from "@mui/material";

export const CustomTextField = ({
  readOnly = false,
  value,
  onChange,
  ...props
}) => {
  return (
    <Grid item xs={12} sm={6}>
      <TextField 
        fullWidth 
        InputProps={{
          readOnly: readOnly,
        }}
        value={value} 
        onChange={onChange} 
        {...props} 
      />
    </Grid>
  );
};