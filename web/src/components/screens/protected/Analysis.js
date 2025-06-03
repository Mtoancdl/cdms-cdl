import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import LocalizedDataGrid from "../../ui/datagrid/LocalizedDataGrid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { store } from "../../../store";
import { useLocation, useNavigate } from "react-router-dom";
import CSVDownloader from "../../ui/CSVDownloader";
import { getToday } from "../../ui/utils/DateUtils";
import { useTranslation } from "react-i18next";
import { ModalAnalysis } from "../../modals/Analysis";
import { getAnalysesByStudy } from "../../../redux/actions/analysis";

const SPACING = 50;

export const ScreenAnalysis = (props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const studyCode = location.state?.studyCode;
  const centerNumber = location.state?.centerNumber;
  const user = useSelector((state) => state.user.user);
  const adminUser = user.role === "admin";
  const centerUser = user.organization === "Center";
  const studyId = location.state?.studyId;
  const centerId = location.state?.centerId;
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const analyses = useSelector((state) => state.analysis.analyses);

  const columns = React.useMemo(() => {
    return [
      { field: "name", headerName: t("name"), width: 200 },
      { field: "description", headerName: t("description"), width: 200 },
      {
        field: "visits",
        headerName: t("visits"),
        width: 300,
        renderCell: (params) =>
          params.value && Array.isArray(params.value)
            ? params.value.map((visit) => visit.name).join(", ")
            : t("noVisits"), 
      },
      {
        field: "Temperature",
        headerName: t("shippingTemperature"),
        width: 200,
        renderCell: (params) =>
          params.row.Temperature?.name || t("noTemperature"),
      },
      {
        field: "isPrimary",
        headerName: t("primary"),
        width: 180,
        renderCell: (params) =>
          params.value ? t("primary") : t("primaryAndBackup"),
      },
    ];
  }, [t]);

  React.useEffect(() => {
    const fetchData = async () => {
      if (studyId) {
        await store.dispatch(getAnalysesByStudy(studyId));
      } else {
        navigate("/studies");
      }
    };
    fetchData();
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
        <div style={{ width: "100%", height: "80vh" }}>
          {analyses ? (
            <LocalizedDataGrid
              autoWidth
              slots={{
                noRowsOverlay: NoRowOverlay,
                loadingOverlay: LinearProgress,
              }}
              rows={analyses}
              columns={columns}
              loading={false} 
              hideFooter
              checkboxSelection={!centerUser && !centerId}
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 100 },
                },
              }}
              pageSizeOptions={[50, 100]}
              rowHeight={30}
            />
          ) : (
            <div>Loading...</div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-around" }}>
          <CSVDownloader
            data={analyses}
            filename={`${studyCode}${centerNumber ? `_${centerNumber}` : ""}_analyses_${getToday()}`}
            name={t("analysisList")}
          />
        </div>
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
          <ModalAnalysis
            visible={visibleCreateEdit}
            studyId={studyId}
            studyCode={studyCode}
            onClose={(refresh) => {
              setVisibleCreateEdit(false);
              if (refresh) {
                store.dispatch(getAnalysesByStudy(studyId));
              }
            }}
          ></ModalAnalysis>
        </>
      )}
    </Grid>
  );
};