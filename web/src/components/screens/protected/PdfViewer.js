import React from "react";
import { Button } from "@mui/material";

const PdfViewer = ({ pdfName }) => {
  const pdfUrl = `/pdfs/${pdfName}`;
  return (
    <Button
      variant="contained"
      color="primary"
      href={pdfUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      View PDF
    </Button>
  );
};