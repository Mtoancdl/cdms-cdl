import React from "react";
import {
  Grid,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  TextField,
} from "@mui/material";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CustomDatePicker from "../../ui/utils/CustomDatePicker";
import { store } from "../../../store";
import { getSampleShipment } from "../../../redux/actions/sampleShipment";
import { getCenter } from "../../../redux/actions/center";
import { getStudyInfo } from "../../../redux/actions/study";
import {
  printSampleShipmentOrder,
  printSampleShipmentConfirmation,
} from "../../ui/SamplePdfGenerator";
import DownloadIcon from "@mui/icons-material/Download";

const ScreenSampleConfirmationForm = (props) => {
  const { t } = useTranslation();
  const location = useLocation();
  const sampleShipment = useSelector(
    (state) => state.sampleShipment.sampleShipment
  );
  const center = useSelector((state) => state.center.center);
  const study = useSelector((state) => state.study.study);
  const shipmentOrder = sampleShipment.sampleShipmentOrders[0] || [];
  const sampleShipmentId = location.state?.sampleShipmentId;
  const [status, setStatus] = React.useState("Waiting for pickup by carrier");
  const [biobankingDate, setBiobankingDate] = React.useState(null);
  const [initials, setInitials] = React.useState("");
  const [editablePatients, setEditablePatients] = React.useState([]);
  const [primarySamplesStorageLocation, setPrimarySamplesStorageLocation] =
    React.useState("");
  const [backupSamplesStorageLocation, setBackupSamplesStorageLocation] =
    React.useState("");
  const [comments, setComments] = React.useState("");

  const calculateShippingTemperatureTotals = () => {
    const totals = {
      "Dry Ice": 0,
      "4°C": 0,
      "Room Temperature": 0,
    };

    sampleShipment.patients?.forEach((patient) => {
      patient.samples?.forEach((sample) => {
        const temp = sample.analysis?.temperature?.name;
        if (temp && totals[temp] !== undefined) {
          totals[temp] += sample.quantitySent || 0;
        }
      });
    });

    return Object.entries(totals).map(([key, value]) => ({
      temperature: key,
      total: value,
    }));
  };

  // 1. Get sampleShipment
  React.useEffect(() => {
    if (sampleShipmentId) {
      store.dispatch(getSampleShipment(sampleShipmentId));
    }
  }, [sampleShipmentId]);

  // 2. Get center
  React.useEffect(() => {
    if (sampleShipment && sampleShipment.centerId) {
      store.dispatch(getCenter(sampleShipment.centerId));
    }
  }, [sampleShipment]);

  // 3. Get study
  React.useEffect(() => {
    if (center && center.studyId) {
      store.dispatch(getStudyInfo(center.studyId));
    }
  }, [center]);

  const shippingTemperatureSummary = calculateShippingTemperatureTotals();

  const handleConfirmClick = () => {
    setStatus("Received");
  };

  const handleBiobankingDateChange = (date) => {
    setBiobankingDate(date);
  };

  const handleInitialsChange = (event) => {
    setInitials(event.target.value);
  };

  const handlePrimarySamplesStorageLocationChange = (event) => {
    setPrimarySamplesStorageLocation(event.target.value);
  };

  const handleBackupSamplesStorageLocationChange = (event) => {
    setBackupSamplesStorageLocation(event.target.value);
  };

  const handleCommentsChange = (event) => {
    setComments(event.target.value);
  };

  const handleTotalReceivedChange = (event, patientIndex, sampleIndex) => {
    let newTotalReceived = event.target.value;

    // Only allow positive integers (including empty string for clearing)
    if (/^\d*$/.test(newTotalReceived)) {
      setEditablePatients((prev) => {
        const updated = [...prev];
        updated[patientIndex].samples[sampleIndex].totalReceived =
          newTotalReceived;
        return updated;
      });
    }
  };

  React.useEffect(() => {
    if (sampleShipment && sampleShipment.patients) {
      // Deep copy to avoid mutating Redux state
      setEditablePatients(JSON.parse(JSON.stringify(sampleShipment.patients)));
    }
  }, [sampleShipment]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
          flexWrap: "wrap",
          height: "100%",
          overflow: "auto",
        }}
      >
        <Box sx={{ p: 2 }}>
          <TextField
            value={t("shipmentConfirmationForm").toUpperCase()}
            InputProps={{
              readOnly: true,
            }}
            inputProps={{
              style: { textAlign: "center" },
            }}
            fullWidth
          />
          <Grid container spacing={2} alignItems="center" sx={{ mt: 2, mb: 2 }}>
            <Grid item xs={6}>
              <TextField
                label={t("shipmentNumber")}
                value={sampleShipment.reference}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t("status")}
                value={status}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t("dateOfShipmentConfirmation")}
                value={new Date().toLocaleDateString()}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t("centerId")}
                value={sampleShipment.address.centerNumber}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t("deliveryPlace")}
                value={shipmentOrder.deliveryPlace || "VelaDx USA"}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t("pickupDate")}
                value={`${new Date(
                  shipmentOrder.confirmedShippingDate
                ).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })} between ${shipmentOrder.confirmedPickupStart} and ${
                  shipmentOrder.confirmedPickupEnd
                }`}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t("carrier")}
                value={shipmentOrder.carrier || "N/A"}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
            </Grid>
            <Grid item xs={6}>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <TextField
                    label={t("airwaybill")}
                    value={shipmentOrder.airwaybill}
                    variant="outlined"
                    fullWidth
                  />
                </Grid>
                <Grid item xs={6} display="flex" alignItems="center">
                  <Button
                    variant="contained"
                    color="primary"
                    style={{ width: "100%", padding: "16px 0", margin: "0" }}
                  >
                    {t("viewAirwaybill")}
                  </Button>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={6}>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("shippingTemperature")}</TableCell>
                      <TableCell>{t("totalSamples")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {shippingTemperatureSummary.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>{item.temperature}</TableCell>
                        <TableCell>{item.total}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            <Grid item xs={6}>
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                gap={2}
                width="75%"
              >
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => {
                    printSampleShipmentOrder(sampleShipment, study);
                  }}
                  style={{ padding: "16px" }}
                  startIcon={<DownloadIcon />}
                  fullWidth
                >
                  {t("shipmentOrderForm")}
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => {
                    printSampleShipmentConfirmation(
                      sampleShipment,
                      shipmentOrder,
                      study
                    );
                  }}
                  style={{ padding: "16px" }}
                  startIcon={<DownloadIcon />}
                  fullWidth
                >
                  {t("shipmentConfirmationForm")}
                </Button>
              </Box>
            </Grid>
          </Grid>
          {sampleShipment.patients &&
            sampleShipment.patients.map((patient, patientIndex) => (
              <section
                key={patientIndex}
                style={{
                  marginBottom: "16px",
                  backgroundColor: "#f5f5f5",
                  padding: "10px",
                }}
              >
                <h3>Patient ID {patient.number}</h3>
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Analysis</TableCell>
                        <TableCell>Primary or Backup</TableCell>
                        <TableCell>Visits</TableCell>
                        <TableCell>Shipping Temperature</TableCell>
                        <TableCell>Total Number of Samples Sent</TableCell>
                        <TableCell>Total Received</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {patient.samples &&
                        patient.samples.map((sample, sampleIndex) => (
                          <TableRow key={sampleIndex}>
                            <TableCell>{sample.analysis.name}</TableCell>
                            <TableCell>
                              {sample.primary ? "Primary" : "Back up"}
                            </TableCell>
                            <TableCell>
                              {sample.visits && sample.visits.length > 0
                                ? sample.visits.map((v) => v.name).join(", ")
                                : ""}
                            </TableCell>
                            <TableCell>
                              {sample.analysis.temperature.name}
                            </TableCell>
                            <TableCell>{sample.quantitySent}</TableCell>
                            <TableCell>
                              {status === "received" ? (
                                sample.totalReceived
                              ) : (
                                <TextField
                                  value={sample.totalReceived}
                                  type="number"
                                  onChange={(e) =>
                                    handleTotalReceivedChange(
                                      e,
                                      patientIndex,
                                      sampleIndex
                                    )
                                  }
                                  fullWidth
                                  inputProps={{ min: 0 }}
                                />
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </section>
            ))}
          <TextField
            value={t("biobankingOfSamples").toUpperCase()}
            InputProps={{
              readOnly: true,
            }}
            inputProps={{
              style: { textAlign: "center" },
            }}
            fullWidth
          />

          <TableContainer component={Paper}>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell>{t("biobankingDate")}</TableCell>
                  <TableCell>
                    <CustomDatePicker
                      label={t("biobankingDate")}
                      name={t("biobankingDate")}
                      value={biobankingDate}
                      onChange={handleBiobankingDateChange}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t("initials")}</TableCell>
                  <TableCell>
                    <TextField
                      value={initials}
                      onChange={handleInitialsChange}
                      fullWidth
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t("primarySamplesStorageLocation")}</TableCell>
                  <TableCell>
                    <TextField
                      value={primarySamplesStorageLocation}
                      onChange={handlePrimarySamplesStorageLocationChange}
                      fullWidth
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t("backupSamplesStorageLocation")}</TableCell>
                  <TableCell>
                    <TextField
                      value={backupSamplesStorageLocation}
                      onChange={handleBackupSamplesStorageLocationChange}
                      fullWidth
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t("comments")}</TableCell>
                  <TableCell>
                    <TextField
                      value={comments}
                      onChange={handleCommentsChange}
                      fullWidth
                    />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
          <Grid container item xs={12} justifyContent={"right"}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleConfirmClick}
              style={{ padding: "16px 88px", margin: "16px" }}
            >
              {t("confirmReception")}
            </Button>
          </Grid>
        </Box>
      </Paper>
    </Grid>
  );
};

export default ScreenSampleConfirmationForm;
