import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { Grid, Paper } from "@mui/material";
import LocalizedDataGrid from "../../ui/datagrid/LocalizedDataGrid";
import LinearProgress from "@mui/material/LinearProgress";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import { Fab } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { store } from "../../../store";
import {
  getSampleShipmentsByCenter,
  getSampleShipmentsByStudy,
  getSampleShipments,
} from "../../../redux/actions/sampleShipment";
import dayjs from "dayjs";

const SPACING = 50;

export const ScreenSampleShipments = (props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const studyId = location.state?.studyId;
  const studyCode = location.state?.studyCode;
  const centerId = location.state?.centerId;
  const centerNumber = location.state?.centerNumber;
  const isLoading = useSelector((state) => state.center.isLoadingCenters);
  const sampleShipments = useSelector(
    (state) => state.sampleShipment.sampleShipments
  );
  console.log("Sample Shipments:", sampleShipments);

  function handleShipmentClick(shipment, navigate) {
    const shipmentId =
      typeof shipment.id === "string" ? shipment.id.split("-")[0] : shipment.id;

    const sampleIds = (shipment.samples || []).map((s) => s.id);
    const orderSampleIds = (shipment.sampleShipmentOrders || []).flatMap(
      (order) => (order.samples || []).map((s) => s.id)
    );

    const allSamplesLinked =
      sampleIds.length > 0 &&
      sampleIds.every((id) => orderSampleIds.includes(id));

    if (!allSamplesLinked) {
      navigate("/sample-shipments/summary", {
        state: {
          sampleShipmentId: shipmentId,
          studyCode,
          centerNumber,
          studyId,
          centerId,
        },
      });
    } else {
      navigate("/sample-shipments/confirmation-form", {
        state: {
          sampleShipmentId: shipmentId,
          sampleShipmentOrder: shipment.sampleShipmentOrders?.[0],
          studyCode,
          centerNumber,
          studyId,
          centerId,
        },
      });
    }
  }

  const transformDataByTemperature = (sampleShipments) => {
    const transformedData = [];

    sampleShipments.forEach((shipment) => {
      const samples = shipment.samples || [];
      const uniqueTemperatures = [
        ...new Set(
          samples
            .map((sample) => sample.analysis?.Temperature?.name)
            .filter(Boolean)
        ),
      ];

      uniqueTemperatures.forEach((temperature) => {
        const samplesForTemperature = samples.filter(
          (sample) => sample.analysis?.Temperature?.name === temperature
        );
        transformedData.push({
          ...shipment,
          samples: samplesForTemperature,
          temperature,
          id: `${shipment.id}-${temperature}`,
        });
      });
    });

    return transformedData;
  };

  const transformedSampleShipments =
    transformDataByTemperature(sampleShipments);

  const columns = [
    {
      field: "reference",
      headerName: t("number"),
      minWidth: 100,
      renderCell: (params) => (
        <span
          style={{ cursor: "pointer" }}
          onClick={() => handleShipmentClick(params.row, navigate)}
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "centerNumber",
      headerName: t("center"),
      minWidth: 100,
      renderCell: (params) => {
        try {
          const address = JSON.parse(params.row.address);
          return address.centerNumber || "";
        } catch (error) {
          console.error("Error parsing address:", error);
          return "";
        }
      },
    },
    {
      field: "status",
      headerName: t("status"),
      minWidth: 150,
    },
    {
      field: "city",
      headerName: t("city"),
      minWidth: 130,
      renderCell: (params) => {
        try {
          const address = JSON.parse(params.row.address);
          return address.city || "";
        } catch (error) {
          console.error("Error parsing address:", error);
          return "";
        }
      },
    },
    {
      field: "patient",
      headerName: t("patientCode"),
      minWidth: 150,
      renderCell: (params) => {
        try {
          const samples = params.row.samples || [];
          const patientNumbers = [
            ...new Set(
              samples.map((sample) => sample.patient?.number).filter(Boolean)
            ),
          ];

          return patientNumbers.join(", ");
        } catch (error) {
          console.error("Error processing patient numbers:", error);
          return "";
        }
      },
    },
    {
      field: "shippingTemperature",
      headerName: t("shippingTemperature"),
      minWidth: 160,
      renderCell: (params) => {
        try {
          const samples = params.row.samples || [];
          const temperatures = [
            ...new Set(
              samples.map((sample) => sample.analysis?.Temperature?.name)
            ),
          ];

          return temperatures.join(", ");
        } catch (error) {
          console.error("Error processing shipping temperatures:", error);
          return ""; 
        }
      },
      renderHeader: () => (
        <div style={{ whiteSpace: "normal", lineHeight: "normal" }}>
          {t("temperature")}
        </div>
      ),
    },
    {
      field: "sendingDate",
      headerName: t("sendingDate"),
      minWidth: 130,
      renderCell: (params) => {
        const date = params.value;
        return date ? dayjs(date).format("DD/MM/YYYY") : "";
      },
      renderHeader: () => (
        <div style={{ whiteSpace: "normal", lineHeight: "normal" }}>
          {t("orderDate")}
          <br />
          <span style={{ fontSize: "x-small" }}>(DD/MM/YYYY)</span>
        </div>
      ),
    },
    {
      field: "carrier",
      headerName: t("carrier"),
      minWidth: 130,
      renderCell: (params) => {
        const order = params.row.sampleShipmentOrders?.[0];
        return order?.carrier || "";
      },
    },
    {
      field: "airwaybill",
      headerName: t("airwaybill"),
      minWidth: 130,
      renderCell: (params) => {
        const order = params.row.sampleShipmentOrders?.[0];
        return order?.airwaybill || "";
      },
    },
    {
      field: "deliveryDate",
      headerName: t("deliveryDate"),
      minWidth: 130,
    },
    {
      field: "laboratory",
      headerName: t("laboratory"),
      minWidth: 150,
    },

    {
      field: "timePickupToDelivery",
      headerName: t("timePickupToDelivery"),
      minWidth: 130,
      renderHeader: () => (
        <div style={{ whiteSpace: "normal", lineHeight: "normal" }}>
          {t("timePickupToDelivery")}
        </div>
      ),
    },
    {
      field: "conformity",
      headerName: t("conformity"),
      minWidth: 100,
      renderCell: (params) => {
        const order = params.row.sampleShipmentOrders?.[0];
        if (order?.conformity === true) return t("Conform");
        if (order?.conformity === false) return t("Not conform");
        return "";
      },
    },
    {
      field: "comment",
      headerName: t("comment"),
      minWidth: 150,
      renderCell: (params) => {
        const order = params.row.sampleShipmentOrders?.[0];
        return order?.comment || "";
      },
    },
  ];

  React.useEffect(() => {
    if (centerId) {
      console.log("Fetching sample shipments by center:", centerId);
      store.dispatch(getSampleShipmentsByCenter(centerId));
    } else if (studyId) {
      console.log("Fetching sample shipments by study:", studyId);
      store.dispatch(getSampleShipmentsByStudy(studyId));
    } else {
      console.log("Fetching all sample shipments");
      store.dispatch(getSampleShipments());
    }
  }, [centerId, studyId]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "85vh" }}>
          <LocalizedDataGrid
            disableRowSelectionOnClick
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={transformedSampleShipments}
            columns={columns}
            loading={isLoading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 20 },
              },
            }}
            pageSizeOptions={[20, 50]}
            checkboxSelection
            rowHeight={40}
          />
        </div>
      </Paper>
      {centerId && (
        <Fab
          color="primary"
          aria-label="add"
          onClick={() => {
            navigate("/sample-shipments/new", {
              state: { centerId, studyId, centerNumber, studyCode },
            });
          }}
          style={{ position: "absolute", right: SPACING, bottom: SPACING }}
        >
          <AddIcon />
        </Fab>
      )}
    </Grid>
  );
};
