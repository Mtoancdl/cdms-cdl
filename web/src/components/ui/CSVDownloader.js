import React from "react";
import Papa from "papaparse";
import { Button, Grid } from "@mui/material";

const CSVDownloader = ({ data, filename, name }) => {
  const handleDownload = () => {
    const modifiedData = data.map((row) => {
      const modifiedRow = {};
      for (const key in row) {
        modifiedRow[key] = row[key] === null ? "" : `="${row[key]}"`;
      }
      return modifiedRow;
    });

    const csv = Papa.unparse(modifiedData, { delimiter: ";" }); 

    const BOM = "\uFEFF";
    const csvWithBOM = BOM + csv;

    const blob = new Blob([csvWithBOM], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Grid item xs={12} sm={6} md={4}>
      <Button
        onClick={handleDownload}
        variant="contained"
        color="primary"
        size="large"
        style={{ padding: "16px 8px", margin: "16px" }}
        fullWidth
      >
        Download {name}
      </Button>
    </Grid>
  );
};

export default CSVDownloader;
