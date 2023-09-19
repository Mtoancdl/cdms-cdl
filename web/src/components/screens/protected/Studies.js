import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalStudy } from "../../modals/Study";
import { ModalProduction } from "../../modals/Production";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getStudies } from "../../../redux/actions/study";
import { store } from "../../../store";
import { useNavigate } from "react-router-dom";

const SPACING = 50;

export const ScreenStudies = (props) => {
  const navigate = useNavigate();
  const studies = useSelector((state) => state.study.studies);
  const isLoading = useSelector((state) => state.study.isLoadingStudies);
  const [visibleStudyCreateEdit, setVisibleStudyCreateEdit] =
    React.useState(false);
  const [visibleProductionCreateEdit, setVisibleProductionCreateEdit] =
    React.useState(false);

  React.useEffect(() => {
    if (studies)
      studies.map((study) => {
        study.status = "On going";
        study.refsponsor = "CL1-6589-" + study.id;
        study.refcdl = "ABL-" + study.id;
        study.centre = "Centre 1";
        return study;
      });
  }, [studies]);

  const columns = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "name", headerName: "Name", width: 130 },
    { field: "refsponsor", headerName: "Ref. Sponsor", width: 130 },
    { field: "refcdl", headerName: "Ref. CDL", width: 130 },
    { field: "status", headerName: "Status", width: 130 },
    { field: "centre", headerName: "Centre(s)", width: 130 },
    {
      /*
      field: "action",
      headerName: "Action",
      sortable: false,
      renderCell: (params) => {
        return (
          <Tooltip title="Create a production">
            <IconButton
              onClick={(event) => {
                event.preventDefault();
                setVisibleProductionCreateEdit(true);
              }}
            >
              <ProductionsIcon />
            </IconButton>
          </Tooltip>
        );
      },
    */
    },
  ];

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "70vh" }}>
          <DataGrid
            disableRowSelectionOnClick
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={studies}
            columns={columns}
            loading={isLoading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 5 },
              },
            }}
            pageSizeOptions={[5, 10]}
            checkboxSelection
          />
        </div>
      </Paper>
      <Fab
        color="primary"
        aria-label="add"
        onClick={() => {
          setVisibleStudyCreateEdit(true);
        }}
        style={{ position: "absolute", right: SPACING, bottom: SPACING }}
      >
        <AddIcon />
      </Fab>
      <ModalStudy
        visible={visibleStudyCreateEdit}
        onClose={(refresh) => {
          setVisibleStudyCreateEdit(false);
          if (refresh) {
            console.log("load productions after closing modal");
            store.dispatch(getStudies());
          }
        }}
      ></ModalStudy>
      <ModalProduction
        visible={visibleProductionCreateEdit}
        onClose={(refresh) => {
          setVisibleProductionCreateEdit(false);
          if (refresh) {
            navigate("/productions");
          }
        }}
      ></ModalProduction>
    </Grid>
  );
};
