import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalMaterial } from "../../modals/Material";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import {
  getMaterials,
  getMaterialsByCenter,
} from "../../../redux/actions/material";
import { store } from "../../../store";
import { useLocation, useNavigate } from "react-router-dom";

const SPACING = 50;

export const ScreenMaterials = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const studyCode = location.state?.studyCode;
  const centerNumber = location.state?.centerNumber;
  const user = useSelector((state) => state.user.user);
  const cdlUser = user.organization === "CDL";
  const adminUser = user.role === "admin";
  const materials = useSelector((state) => state.material.materials);
  const isLoading = useSelector((state) => state.material.isLoadingMaterials);
  const studyId = location.state?.studyId;
  console.log("Study ID:", studyId);
  const centerId = location.state?.centerId;
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);

  // Sort materials by number first, then alphabetically for materials, then sort by other types
  const sortedMaterials = Array.isArray(materials)
    ? [...materials]
        .filter((material) => material.type === "material")
        .sort(
          (a, b) =>
            (isNaN(parseInt(a.name))
              ? Infinity
              : parseInt(a.name.split(" - ")[0])) -
            (isNaN(parseInt(b.name))
              ? Infinity
              : parseInt(b.name.split(" - ")[0]))
        )
        .concat(materials.filter((material) => material.type !== "material"))
    : [];

  const columns = React.useMemo(() => {
    if (centerId) {
      return [
        { field: "name", headerName: "MATERIAL", width: 500 },
        {
          field: "productionCount",
          headerName: "Stock",
          width: 100,
          valueGetter: (params) =>
            params.row.type === "material" ? params.value : "",
        },
        {
          field: "notes",
          headerName: "",
          width: 400,
          renderCell: (params) => (
            <div
              style={{ cursor: "pointer", textDecoration: "none" }}
              onClick={() =>
                navigate(`/productions`, {
                  state: {
                    centerId: centerId,
                    centerNumber: centerNumber,
                    studyId: studyId,
                    studyCode: studyCode,
                    materialId: params.row.id,
                    expiring: true,
                  },
                })
              }
            >
              {params.value}
            </div>
          ),
        },
      ];
    } else {
      if (cdlUser) {
        return [
          { field: "name", headerName: "Material Type", width: 500 },
          { field: "availableCount", headerName: "Available", width: 100 },
          { field: "inTransitCount", headerName: "In Transit", width: 100 },
          {
            field: "atCenterCount",
            headerName: "At Center",
            width: 100,
            valueGetter: (params) =>
              params.row.type === "material" ? params.value : "",
          },
          {
            field: "attributedCount",
            headerName: "Attributed",
            width: 100,
            valueGetter: (params) =>
              params.row.type === "material" ? params.value : "",
          },
          {
            field: "destructionCount",
            headerName: "Destroyed",
            width: 100,
            valueGetter: (params) =>
              params.row.type === "material" ? params.value : "",
          },
          { field: "productionCount", headerName: "Total", width: 100 },
        ];
      } else {
        return [{ field: "name", headerName: "MATERIAL", width: 500 }];
      }
    }
  }, [centerId, cdlUser, centerNumber, studyId, studyCode, navigate]);

  React.useEffect(() => {
    const fetchData = async () => {
      if (centerId) {
        await store.dispatch(getMaterialsByCenter(centerId));
      } else if (studyId) {
        await store.dispatch(getMaterials(studyId));
      } else {
        navigate("/studies");
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studyId, centerId]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "90vh" }}>
          {materials ? (
            <DataGrid
              slots={{
                noRowsOverlay: NoRowOverlay,
                loadingOverlay: LinearProgress,
              }}
              rows={sortedMaterials}
              columns={columns}
              loading={isLoading}
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 50 },
                },
              }}
              pageSizeOptions={[20, 50]}
              rowHeight={30}
            />
          ) : (
            <div>Loading...</div>
          )}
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
          <ModalMaterial
            visible={visibleCreateEdit}
            studyId={studyId}
            studyCode={studyCode}
            onClose={(refresh) => {
              setVisibleCreateEdit(false);
              if (refresh) {
                console.log("load materials after closing modal");
                store.dispatch(getMaterials(studyId));
              }
            }}
          ></ModalMaterial>
        </>
      )}
    </Grid>
  );
};
