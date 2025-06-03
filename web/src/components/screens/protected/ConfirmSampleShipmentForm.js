import { Grid, Paper, Box, TextField } from "@mui/material";
import { Button } from "@mui/material";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import * as React from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import UserInfo from "../../ui/UserInfo";
import { CustomTextField } from "../../ui/CustomTextField";
import { getTemperatures } from "../../../services/temperatureService";
import { createSampleShipment } from "../../../redux/actions/sampleShipment";
import { createSample } from "../../../redux/actions/sample";
import dayjs from "dayjs";
import { store } from "../../../store";
import { showSuccessAlert } from "../../ui/utils/AlertUtils";

export const ScreenConfirmSampleShipmentForm = (props) => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const analyses = useSelector((state) => state.analysis.analyses);
  const visits = useSelector((state) => state.visit.visits);
  const user = useSelector((state) => state.user.user);
  const centerId = location.state?.centerId;
  const studyId = location.state?.studyId;
  const studyCode = location.state?.studyCode;
  const shipmentData = location.state?.shipmentData;
  const [temperatures, setTemperatures] = React.useState([]);
  console.log("shipmentData", shipmentData);
  console.log("analyses", analyses);
  console.log("visits", visits);

  const handleEditSampleShipment = () => {
    navigate("/sample-shipments/new", {
      state: {
        initialShipment: shipmentData,
        centerId,
        studyId,
        studyCode,
        centerNumber: shipmentData.centerNumber,
      },
    });
  };

  const handleConfirmSampleShipment = async () => {
    try {
      // Generate the reference
      const centerNumber = shipmentData.centerNumber;
      const dateTime = dayjs().format("YYMMDD"); // Current date and hour in YYYYMMDDHH format
      const reference = `${dateTime}${centerNumber}`;

      // Prepare the sample shipment data
      const sampleShipmentPayload = {
        shipmentNumber: shipmentData.shipmentNumber,
        centerId: centerId,
        reference: reference,
        address: JSON.stringify({
          building: shipmentData.address.building,
          centerNumber: shipmentData.address.centerNumber,
          city: shipmentData.address.city,
          contactEmail: shipmentData.address.contactEmail,
          contactName: shipmentData.address.contactName,
          contactPhone: shipmentData.address.contactPhone,
          country: shipmentData.address.country,
          floor: shipmentData.address.floor,
          hospital: shipmentData.address.hospital,
          street: shipmentData.address.street,
          ward: shipmentData.address.ward,
          zipcode: shipmentData.address.zipcode,
        }),
        expectedShippingDate: shipmentData.expectedShippingDate,
        pickupStart: shipmentData.pickUpSampleStartTime,
        pickupEnd: shipmentData.pickUpSampleEndTime,
        userId: shipmentData.user.id,
        status: "Placed",
        sendingDate: new Date().toISOString(),
      };
   
      const response = await store.dispatch(
        createSampleShipment(sampleShipmentPayload)
      );

     // Create the samples one by one
     const samples = shipmentData.patients.flatMap((patient) =>
      patient.samples.map((sample) => ({
        sampleShipmentId: response.data.id,
        analysisId: sample.selectedAnalysis,
        patientId: patient.patientId,
        visits: sample.selectedVisits,
        quantitySent: sample.totalSamples,
        primary: sample.sampleType === "Primary",
      }))
    );

    for (const sample of samples) {
      const sampleCreated = await store.dispatch(createSample(sample));
      console.log("Sample created successfully:", sampleCreated.data);
    }

      showSuccessAlert("Sample shipment confirmed successfully!");
      navigate("/sample-shipments/summary", {
        state: {
          centerId,
          studyId,
          studyCode,
          centerNumber: shipmentData.centerNumber,
          sampleShipmentId: response.data.id,
          shipment: shipmentData,
        },
      });
    } catch (error) {
      console.error("Error creating sample shipment:", error);
      alert("Failed to confirm the sample shipment. Please try again.");
    }
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  React.useEffect(() => {
    if (analyses) {
      getTemperatures().then((data) => setTemperatures(data));
    }
  }, [analyses]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
          p: 2,
        }}
      >
        <Box sx={{ p: 2 }}>
          <TextField
            value={t("shippingAddress").toUpperCase()}
            InputProps={{
              readOnly: true,
            }}
            inputProps={{
              style: { textAlign: "center" },
            }}
            fullWidth
            style={{ marginBottom: "16px" }}
          />

          <Grid container spacing={2}>
            {Object.entries(shipmentData.address).map(([key, value]) => {
              if (["comment"].includes(key)) {
                return null;
              }

              return (
                <CustomTextField
                  key={key}
                  label={t(key)}
                  name={key}
                  defaultValue={value}
                  disabled
                />
              );
            })}
          </Grid>
        </Box>
        <Box sx={{ p: 2 }}>
          <TextField
            value={t("samplesToShip").toUpperCase()}
            InputProps={{
              readOnly: true,
            }}
            inputProps={{
              style: { textAlign: "center" },
            }}
            fullWidth
            sx={{ mt: 1, mb: 1 }}
          />
          {shipmentData.patients &&
            shipmentData.patients.map((patient, patientIndex) => (
              <section
                key={patientIndex}
                style={{
                  marginBottom: "16px",
                  backgroundColor: "#f5f5f5",
                  padding: "10px",
                }}
                id="patient-section"
              >
                <h3>Patient ID {patient.selectedPatient}</h3>
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Analysis</TableCell>
                        <TableCell>Primary or Backup</TableCell>
                        <TableCell>Visits</TableCell>
                        <TableCell>Shipping Temperature</TableCell>
                        <TableCell>Total Number of Samples</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {patient.samples &&
                        patient.samples.map((sample, sampleIndex) => (
                          <TableRow key={sampleIndex}>
                            <TableCell>
                              {
                                analyses.find(
                                  (a) => a.id === sample.selectedAnalysis
                                )?.name
                              }
                            </TableCell>
                            <TableCell>{sample.sampleType}</TableCell>
                            <TableCell>
                              {sample.selectedVisits
                                .map(
                                  (visitId) =>
                                    visits.find((visit) => visit.id === visitId)
                                      ?.name
                                )
                                .filter((name) => name)
                                .join(", ")}
                            </TableCell>
                            <TableCell>
                              {" "}
                              {temperatures.find(
                                (temp) =>
                                  temp.id ===
                                  analyses.find(
                                    (a) => a.id === sample.selectedAnalysis
                                  )?.temperatureId
                              )?.name || "N/A"}
                            </TableCell>
                            <TableCell>{sample.totalSamples}</TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </section>
            ))}
        </Box>
        <TextField
          value={t("transportInformation").toUpperCase()}
          InputProps={{
            readOnly: true,
          }}
          inputProps={{
            style: { textAlign: "center" },
          }}
          fullWidth
          sx={{ mt: 2 }}
        />
        <Grid container spacing={2} sx={{ mb: 2, ml: 2 }}>
          <Grid item xs={12}>
            <p>
              <strong>Expected Shipping Date:</strong>{" "}
              {formatDate(shipmentData.expectedShippingDate)} between{" "}
              {shipmentData.pickUpSampleStartTime} and{" "}
              {shipmentData.pickUpSampleEndTime}
            </p>
          </Grid>
        </Grid>
        <UserInfo
          title={t("personRequestingShipment").toUpperCase()}
          user={user}
          date={new Date().toLocaleDateString()}
        />
        <Grid container item xs={12} justifyContent={"space-between"}>
          <Button
            variant="contained"
            color="secondary"
            onClick={handleEditSampleShipment}
            style={{ padding: "16px 88px" }}
          >
            {t("editSampleShipment")}
          </Button>

          <Button
            variant="contained"
            color="primary"
            style={{ padding: "16px 88px" }}
            onClick={handleConfirmSampleShipment}
          >
            {t("confirmSampleShipment")}
          </Button>
        </Grid>
      </Paper>
    </Grid>
  );
};
