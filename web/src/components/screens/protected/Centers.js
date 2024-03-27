import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { useSelector } from "react-redux";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import * as React from "react";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import LinearProgress from "@mui/material/LinearProgress";
import AddIcon from "@mui/icons-material/Add";
import { ModalCenter } from "../../modals/Center";
import { getCenters } from "../../../redux/actions/center";
import { store } from "../../../store";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import CSVDownloader from "../../ui/CSVDownloader";
import { getToday } from "../../ui/DateUtils";

const SPACING = 50;

export const ScreenCenters = (props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.user.user);
  const adminUser = user.role === "admin";
  const studyId = location.state?.studyId;
  const studyCode = location.state?.studyCode;
  const centers = useSelector((state) => state.center.centers);
  const isLoading = useSelector((state) => state.center.isLoadingCenters);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const [selectedCentersForDownload, setSelectedCentersForDownload] =
    React.useState([]);

  const columns = [
    {
      field: "centerNumber",
      headerName: "Center number",
      width: 130,
      renderCell: (params) => (
        <div
          style={{ cursor: "pointer" }}
          onClick={() =>
            navigate(`/productions`, {
              state: {
                centerId: params.row.id,
                centerNumber: params.row.centerNumber,
                studyId: studyId,
                studyCode: studyCode,
              },
            })
          }
        >
          {params.value}
        </div>
      ),
    },
    { field: "country", headerName: "Country", width: 130 },
    { field: "city", headerName: "City", width: 100 },
    { field: "status", headerName: "Status", width: 100 },
    { field: "contactName", headerName: "Contact", width: 200 },
    {
      field: "Protocols",
      headerName: "Protocol",
      width: 200,
      renderCell: (params) => {
        const protocols = params.row.Protocols;
        const references = protocols.map(protocol => protocol.reference);
        const referencesString = references.join(', ');
        return referencesString;
      }
    }

  ];

  React.useEffect(() => {
    if (studyId) {
      store.dispatch(getCenters(studyId));
    } else {
      navigate("/studies");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studyId]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "85vh" }}>
          <DataGrid
            disableRowSelectionOnClick
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={centers}
            columns={columns}
            loading={isLoading}
            getRowId={(row) => row.id}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            pageSizeOptions={[10, 20]}
            checkboxSelection
            rowHeight={40}
            onRowSelectionModelChange={(newSelection) => {
              const selectedCenters = centers
                .filter((center) => newSelection.includes(center.id))
                .map((center) => {
                  const filteredCenter = {};
                  columns.forEach((column) => {
                    filteredCenter[column.headerName] = center[column.field];
                  });
                  return filteredCenter;
                });
              setSelectedCentersForDownload(selectedCenters);
            }}
          />
        </div>
        {selectedCentersForDownload.length > 0 && (
          <CSVDownloader
            data={selectedCentersForDownload}
            filename={`${studyCode}_centers_${getToday()}.csv`}
            name="selected centers"
          />
        )}
      </Paper>
      {adminUser && (
        <>
          <Fab
            color="primary"
            aria-label="add"
            onClick={() => {
              setVisibleCreateEdit(true);
            }}
            style={{ position: "absolute", right: SPACING, bottom: SPACING }}
          >
            <AddIcon />
          </Fab>
          <ModalCenter
            visible={visibleCreateEdit}
            studyId={studyId}
            studyCode={studyCode}
            onClose={(refresh) => {
              setVisibleCreateEdit(false);
              if (refresh) {
                console.log("load centers after closing modal");
                store.dispatch(getCenters(studyId));
              }
            }}
          ></ModalCenter>
        </>
      )}
    </Grid>
  );
};
