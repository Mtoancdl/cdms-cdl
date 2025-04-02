import React, { useState, useEffect } from "react";
import { Grid, Paper, Box, Button, CircularProgress, Typography } from "@mui/material";
import { getTestFiles, downloadFile } from "../../../services/fileService";
import LocalizedDataGrid from "../../ui/datagrid/LocalizedDataGrid";
import { t } from "i18next";

export const ScreenExports = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true); 

  const fetchFiles = async () => {
    try {
      const data = await getTestFiles();
      const formattedFiles = data.files.map((file, index) => ({
        id: index, // Unique ID for each row
        name: file,
      }));
      setFiles(formattedFiles);
    } catch (error) {
      console.error("Error fetching files:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (fileName) => {
    try {
      await downloadFile(fileName);
    } catch (error) {
      console.error("Error downloading file:", error);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const columns = [
    {
      field: "name",
      headerName: "File Name",
      flex: 0.8,
    },
    {
      field: "actions",
      flex: 0.2,
      headerName: "",
      sortable: false,
      renderCell: (params) => (
        <Button
          variant="contained"
          style={{ padding: "4px 16px", marginLeft: "auto" }}
          color="primary"
          onClick={() => handleDownload(params.row.name)}
        >
         {t("download")}
        </Button>
      ),
    },
  ];

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Paper
          sx={{
            display: "flex",
            flexDirection: "column",
            height: "80vh",
            padding: 4,
          }}
        >
          <Box sx={{ height: "100%", width: "100%" }}>
            {loading ? ( 
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <CircularProgress />
                <Typography variant="h6" sx={{ ml: 2 }}>
                  Loading files...
                </Typography>
              </Box>
            ) : (
              <LocalizedDataGrid
                rows={files}
                columns={columns}
                rowsPerPageOptions={[10, 20, 50]}
                disableSelectionOnClick
              />
            )}
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
};