import React from "react";
import { Button } from "@mui/material";

const ActionButton = ({ onClick, children }) => {
  return (
    <Button
      variant="contained"
      color="primary"
      onClick={onClick}
      style={{
        padding: "16px",
        marginBottom: "4px",
        width: "350px",
      }}
    >
      {children}
    </Button>
  );
};

export default ActionButton;
