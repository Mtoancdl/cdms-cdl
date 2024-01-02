import React from "react";
import { Grid, TextField } from "@mui/material";

export const CustomTextField = ({
  required = true,
  disabled = false,
  ...props
}) => {
  return (
    <Grid item xs={12} sm={6}>
      <TextField fullWidth required={required} disabled={disabled} {...props} />
    </Grid>
  );
};
