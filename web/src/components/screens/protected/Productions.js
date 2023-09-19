import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import { ModalProduction } from "../../modals/Production";
import * as React from "react";
import { useSelector } from "react-redux";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { getProductions } from "../../../redux/actions/production";
import { store } from "../../../store";
import moment from "moment";

const SPACING = 50;
const columns = [
  { field: "id", headerName: "ID", width: 70 },
  {
    field: "dateProd",
    headerName: "Date prod.",
    width: 110,
    valueGetter: (params) => {
      return moment(params.value).format("L");
    },
  },
  {
    field: "datePer",
    headerName: "Date per.",
    width: 110,
    valueGetter: (params) => {
      return moment(params.value).format("L");
    },
  },
  { field: "kit", headerName: "Kit", width: 150 },
  { field: "batchNumber", headerName: "# Lot", width: 70 },
  { field: "reference", headerName: "Reference", width: 100 },
  { field: "status", headerName: "Status", width: 200 },
];

export const ScreenProductions = (props) => {
  const productions = useSelector((state) => state.production.productions);
  const isLoading = useSelector(
    (state) => state.production.isLoadingProductions
  );
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  React.useEffect(() => {
    //if (productions) console.log(productions);
  }, [productions]);

  React.useEffect(() => {
    if (productions)
      productions.map((production) => {
        production.date = new Date();
        return production;
      });
  }, [productions]);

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
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={[
              {
                id: "1",
                dateProd: new Date("11/06/2019"),
                datePer: new Date("11/04/2020"),
                kit: "Kit BASELINE MRD",
                reference: "182601001",
                batchNumber: "01",
                status: "DESTRUCTION",
              },
              {
                id: "2",
                dateProd: new Date("11/06/2019"),
                datePer: new Date("11/04/2020"),
                kit: "Kit BASELINE MRD",
                reference: "182601002",
                batchNumber: "01",
                status: "DESTRUCTION",
              },
              {
                id: "3",
                dateProd: new Date("11/06/2019"),
                datePer: new Date("11/04/2020"),
                kit: "Kit BASELINE MRD",
                reference: "182601003",
                batchNumber: "01",
                status: "ATTRIBUTED TO PATIENT",
              },
              {
                id: "4",
                dateProd: new Date("11/06/2019"),
                datePer: new Date("01/03/2020"),
                kit: "Kit BASELINE MRD",
                reference: "182601004",
                batchNumber: "01",
                status: "DESTRUCTION",
              },
              {
                id: "5",
                dateProd: new Date("11/06/2019"),
                datePer: new Date("01/03/2020"),
                kit: "Kit C1D1/C1D2",
                reference: "182601005",
                batchNumber: "01",
                status: "DESTRUCTION",
              },
              {
                id: "6",
                dateProd: new Date("11/06/2019"),
                datePer: new Date("01/03/2020"),
                kit: "Kit C1D1/C1D2",
                reference: "182601006",
                batchNumber: "01",
                status: "AT INVESTIGATOR'S",
              },
            ]}
            columns={columns}
            loading={isLoading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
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
          setVisibleCreateEdit(true);
        }}
        style={{ position: "absolute", right: SPACING, bottom: SPACING }}
      >
        <AddIcon />
      </Fab>
      <ModalProduction
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            console.log("load productions after closing modal");
            store.dispatch(getProductions());
          }
        }}
      ></ModalProduction>
    </Grid>
  );
};
