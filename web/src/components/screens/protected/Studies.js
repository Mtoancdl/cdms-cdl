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
import { getStudies, getStudiesBySponsor } from "../../../redux/actions/study";
import { store } from "../../../store";
import { useNavigate } from "react-router-dom";
import { getCenters } from "../../../redux/actions/center";

const SPACING = 50;

export const ScreenStudies = (props) => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const sponsorUser = (user.organization === 'sponsor' || user.id === 2);
  const studies = useSelector((state) => state.study.studies);
  const isLoading = useSelector((state) => state.study.isLoadingStudies);
  const [visibleStudyCreateEdit, setVisibleStudyCreateEdit] = React.useState(false);
  const [visibleProductionCreateEdit, setVisibleProductionCreateEdit] = React.useState(false);

    
    React.useEffect(() => {
    if (sponsorUser) {
      store.dispatch(getStudiesBySponsor(user.id));
    } else {
      store.dispatch(getStudies()); 
    }
    }, [sponsorUser, user]);

    // add the sponsor name to each study
    const studiesWithSponsorName = studies.map(study => ({
      ...study,
      sponsorName: study.sponsor ? study.sponsor.name : '',
    }));
    
    // on click, navigate to the centers page
    const handleCellClick = (params, event) => {
      if (params.field === 'cdlStudyCode' || params.field === 'sponsorStudyCode') {
        const study = studies.find(study => study.id === params.row.id);

        let studyName = study.cdlStudyCode; // by default, use the cdl study code
    if (sponsorUser) {
      studyName = study.sponsorStudyCode; // if the user is a sponsor, use the sponsor study code
    }
          navigate(`/centers`, { state: { studyId: params.row.id, studyName }});
        }
    };

    let columns = [
      { field: "sponsorName", headerName: "Sponsor", width: 100 },
      {
        field: "cdlStudyCode",
        headerName: "CDL study code",
        width: 150,
        renderCell: (params) => (
          <div
            style={{ cursor: 'pointer'}}
            onClick={() => store.dispatch(getCenters(params.row.id))}
          >
            {params.value}
          </div>
        ),
      },
      { field: "sponsorStudyCode", headerName: "Sponsor study code", width: 170,
      renderCell: (params) => (
        <div
          style={{ cursor: 'pointer'}}
        >
          {params.value}
        </div> ) },
      { field: "status", headerName: "Status", width: 130 },
    ];

    if (sponsorUser) {
      columns = [
        { field: "sponsorStudyCode", headerName: "Study code", width: 170,
        renderCell: (params) => (
          <div
            style={{ cursor: 'pointer'}}
          >
            {params.value}
          </div> )  },
        { field: "status", headerName: "Status", width: 130 },
      ];
    }
    

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "80vh" }}>
          <DataGrid
            disableRowSelectionOnClick
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            onCellClick={handleCellClick}
            rows={studiesWithSponsorName}
            columns={columns}
            sortModel={sponsorUser ? [{ field: 'status', sort: 'asc' }] : []}
            loading={isLoading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 5 },
              },
            }}
            pageSizeOptions={[10, 20]}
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