import React from "react";
import { Grid, Paper, TextField } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import UserInfo from "../../ui/UserInfo";
import { FormControl, InputLabel, MenuItem, Select } from "@mui/material";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { createSampleShipmentOrder } from "../../../services/sampleShipmentOrderService";
import { ListItemText } from "@mui/material";
import { Typography } from "@mui/material";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { useLocation } from "react-router-dom";
import ReadOnlyTextField from "../../ui/ReadOnlyTextField";
import { useTranslation } from "react-i18next";
import AddressContactInfo from "../../ui/AddressContactInfo";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import CustomDatePicker from "../../ui/utils/CustomDatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { printSampleShipmentOrder } from "../../ui/SamplePdfGenerator";
import { store } from "../../../store";
import { getSampleShipment } from "../../../redux/actions/sampleShipment";
import DownloadIcon from "@mui/icons-material/Download";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import { showErrorAlert, showSuccessAlert } from "../../ui/utils/AlertUtils";
import { getCenter } from "../../../redux/actions/center";
import { getStudyInfo } from "../../../redux/actions/study";

export const ScreenSampleShipmentSummary = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const sampleShipment = useSelector(
    (state) => state.sampleShipment.sampleShipment || {}
  );
  const center = useSelector((state) => state.center.center);
  const study = useSelector((state) => state.study.study);
  const sampleShipmentId = location.state?.sampleShipmentId;
  const user = useSelector((state) => state.user.user);
  const adminUser = user.role === "admin";
  const addressObj = sampleShipment.address
    ? {
        ...sampleShipment.address,
        shippingAddress: `${sampleShipment.address.city || ""}${
          sampleShipment.address.city && sampleShipment.address.country
            ? ", "
            : ""
        }${sampleShipment.address.country || ""}`,
      }
    : {};

  const fullAddress = AddressContactInfo({ order: addressObj });
  const [sameDestination, setSameDestination] = React.useState(true);
  const [shipmentDataFrames, setShipmentDataFrames] = React.useState([
    {
      carrier: "",
      airwaybill: "",
      dateOfShipment: sampleShipment.expectedShippingDate,
      startTimeOfShipment: dayjs(sampleShipment.pickupStart, "HH:mm:ss"),
      endTimeOfShipment: dayjs(sampleShipment.pickupEnd, "HH:mm:ss"),
      selectedFile: null,
      sampleIds: [],
    },
  ]);
  const allSamples = React.useMemo(() => {
    if (!sampleShipment.patients) return [];
    return sampleShipment.patients.flatMap((patient) =>
      (patient.samples || []).map((sample) => ({
        ...sample,
        id: sample.id,
      }))
    );
  }, [sampleShipment.patients]);

  React.useEffect(() => {
    if (
      shipmentDataFrames.length === 1 &&
      allSamples.length > 0 &&
      shipmentDataFrames[0].sampleIds.length !== allSamples.length
    ) {
      setShipmentDataFrames([
        {
          ...shipmentDataFrames[0],
          sampleIds: allSamples.map((sample) => sample.id),
        },
      ]);
    }
    // eslint-disable-next-line
  }, [allSamples, shipmentDataFrames.length]);

  const handleAddFrame = () => {
    setShipmentDataFrames([
      ...shipmentDataFrames,
      {
        carrier: "",
        airwaybill: "",
        dateOfShipment: sampleShipment.expectedShippingDate,
        startTimeOfShipment: dayjs(sampleShipment.pickupStart, "HH:mm:ss"),
        endTimeOfShipment: dayjs(sampleShipment.pickupEnd, "HH:mm:ss"),
        selectedFile: null,
        sampleIds: [],
      },
    ]);
  };

  const handleRemoveFrame = (index) => {
    const updatedFrames = shipmentDataFrames.filter((_, i) => i !== index);
    setShipmentDataFrames(updatedFrames);
  };

  const handleFrameChange = (index, field, value) => {
    const updatedFrames = [...shipmentDataFrames];
    if (field === "startTimeOfShipment" || field === "endTimeOfShipment") {
      let timeEnd = dayjs.isDayjs(value) ? value.format("HH:mm") : "";
      if (field === "endTimeOfShipment") {
        const start = updatedFrames[index].startTimeOfShipment;
        if (
          start &&
          timeEnd &&
          dayjs(timeEnd, "HH:mm").isBefore(dayjs(start, "HH:mm"))
        ) {
          showErrorAlert("End time cannot be before start time.");
          timeEnd = start + 2
          return;
        }
        updatedFrames[index][field] = timeEnd;
      } else if (field === "startTimeOfShipment") {
        updatedFrames[index][field] = timeEnd;
        const end = updatedFrames[index].endTimeOfShipment;
        if (
          !end ||
          end === "" ||
          dayjs(end, "HH:mm").isBefore(dayjs(timeEnd, "HH:mm"))
        ) {
          const plus2 = dayjs.isDayjs(value)
            ? value.add(2, "hour").format("HH:mm")
            : "";
          updatedFrames[index].endTimeOfShipment = plus2;
        }
      }
    } else if (field === "dateOfShipment") {
      updatedFrames[index][field] = dayjs.isDayjs(value)
        ? value.format("YYYY-MM-DD")
        : "";
    } else {
      updatedFrames[index][field] = value;
    }
    setShipmentDataFrames(updatedFrames);
  };

  const handleSampleAssign = (frameIndex, sampleIds) => {
    const updatedFrames = [...shipmentDataFrames];
    updatedFrames[frameIndex].sampleIds = sampleIds;
    setShipmentDataFrames(updatedFrames);
  };

  const assignedSampleIdsPerFrame = shipmentDataFrames.map((_, index) =>
    shipmentDataFrames.filter((_, i) => i !== index).flatMap((f) => f.sampleIds)
  );

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleConfirmClick = async () => {
    const orders = shipmentDataFrames.map((frame) => ({
      sampleShipmentId: sampleShipment.id,
      carrier: frame.carrier,
      airwaybill: frame.airwaybill,
      confirmedShippingDate: dayjs.isDayjs(frame.dateOfShipment) || null,
      confirmedPickupStart: dayjs.isDayjs(frame.startTimeOfShipment)
        ? frame.startTimeOfShipment.format("HH:mm")
        : frame.startTimeOfShipment || null,
      confirmedPickupEnd: dayjs.isDayjs(frame.endTimeOfShipment)
        ? frame.endTimeOfShipment.format("HH:mm")
        : frame.endTimeOfShipment || null,
      sampleIds: frame.sampleIds,
      status: "waiting for pickup",
      conformity: true,
      confirmedById: user.id,
      deliveryPlace: "VELA Dx", // TO CHANGE LATER
      confirmationDate: new Date().toISOString(),
    }));

    try {
      for (const order of orders) {
        await createSampleShipmentOrder(order);
      }
      showSuccessAlert(t("sampleShipmentOrderCreated"));
      navigate("/sample-shipments/confirmation-form", {
        state: {
          sampleShipmentId: sampleShipment.id,
        },
      });
    } catch (error) {
      console.error("Error creating orders:", error);
      alert("Error creating orders. Please try again.");
    }
  };

  const handleImportClick = (event, index) => {
    const file = event.target.files[0];
    if (file) {
      const updatedFrames = [...shipmentDataFrames];
      updatedFrames[index].selectedFile = file.name;
      setShipmentDataFrames(updatedFrames);
      console.log(`File selected for shipment ${index}:`, file);
    }
  };

  // 1. Get sample shipment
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

  return (
    <Grid container justifyContent="center">
      <Paper
        elevation={3}
        style={{ padding: "20px", width: "80%", marginTop: "20px" }}
      >
        <Box sx={{ p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={4}>
              <TextField
                label={t("shipmentNumber")}
                value={sampleShipment.reference}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                label={t("status")}
                value={sampleShipment.status}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
              />
            </Grid>
            <Grid item xs={4}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  printSampleShipmentOrder(sampleShipment, study);
                }}
                style={{ padding: "16px", width: "100%" }}
                startIcon={<DownloadIcon />}
              >
                {t("shipmentOrderForm")}
              </Button>
            </Grid>
          </Grid>
        </Box>
        <ReadOnlyTextField
          title={t("shippingAddress").toUpperCase()}
          value={fullAddress}
          multiline
          maxRows={4}
        />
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
          {sampleShipment.patients &&
            sampleShipment.patients.map((patient, patientIndex) => (
              <section
                key={patientIndex}
                style={{
                  marginBottom: "16px",
                  backgroundColor: "#f5f5f5",
                  padding: "10px",
                }}
                id="patient-section"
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
                        <TableCell>Total Number of Samples</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {patient.samples &&
                        patient.samples.map((sample, sampleIndex) => (
                          <TableRow key={sampleIndex}>
                            <TableCell>{sample.analysis.name}</TableCell>
                            <TableCell>
                              {sample.primary ? "Primary" : "Back Up"}
                            </TableCell>
                            <TableCell>
                              {sample.visits
                                ?.map((visit) => visit.name)
                                .join(", ")}
                            </TableCell>
                            <TableCell>
                              {sample.analysis?.temperature.name}
                            </TableCell>
                            <TableCell>{sample.quantitySent}</TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </section>
            ))}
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
                {formatDate(sampleShipment.expectedShippingDate)} between{" "}
                {sampleShipment.pickupStart} and {sampleShipment.pickupEnd}
              </p>
            </Grid>
          </Grid>
          {adminUser && (
            <Grid
              container
              spacing={2}
              sx={{
                border: "2px solid #c9c9c9",
                alignItems: "flex-start",

                margin: "0 auto",
              }}
            >
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={sameDestination}
                      onChange={(e) => {
                        setSameDestination(e.target.checked);
                        if (e.target.checked) {
                          setShipmentDataFrames([
                            {
                              carrier: "",
                              airwaybill: "",
                              dateOfShipment:
                                sampleShipment.expectedShippingDate,
                              startTimeOfShipment: dayjs(
                                sampleShipment.pickupStart,
                                "HH:mm:ss"
                              ),
                              endTimeOfShipment: dayjs(
                                sampleShipment.pickupEnd,
                                "HH:mm:ss"
                              ),
                              selectedFile: null,
                              sampleIds: allSamples.map((sample) => sample.id),
                            },
                          ]);
                        }
                      }}
                      color="primary"
                    />
                  }
                  label={t("sameShipmentForAll")}
                />
              </Grid>

              {sameDestination ? (
                <Grid container spacing={2} sx={{ mb: 2, ml: 2 }}>
                  <Grid item xs={4}>
                    <FormControl fullWidth>
                      <InputLabel>{t("carrier")}</InputLabel>
                      <Select
                        label={t("carrier")}
                        value={shipmentDataFrames[0].carrier}
                        onChange={(e) =>
                          handleFrameChange(0, "carrier", e.target.value)
                        }
                      >
                        <MenuItem value="GoPak">GoPak</MenuItem>
                        <MenuItem value="QuickSTAT">QuickSTAT</MenuItem>
                        <MenuItem value="Transcourrier">Transcourrier</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={2}>
                    <TextField
                      label={t("airwaybillNumber")}
                      value={shipmentDataFrames[0].airwaybill}
                      onChange={(e) =>
                        handleFrameChange(0, "airwaybill", e.target.value)
                      }
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <Button
                      variant="contained"
                      color="primary"
                      component="label"
                      style={{ padding: "16px" }}
                    >
                      {shipmentDataFrames[0].selectedFile
                        ? shipmentDataFrames[0].selectedFile
                        : t("importAirwaybill")}
                      <input
                        type="file"
                        accept=".pdf,.jpeg,.jpg,.png"
                        hidden
                        onChange={(event) => handleImportClick(event, 0)}
                      />
                    </Button>
                    {!shipmentDataFrames[0].selectedFile && (
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ marginTop: "8px" }}
                      >
                        (Accepted formats: .pdf, .jpeg, .jpg, .png)
                      </Typography>
                    )}
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body1" gutterBottom>
                      Pick up date and time:
                    </Typography>
                  </Grid>

                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <CustomDatePicker
                      label={t("dateOfShipment")}
                      value={shipmentDataFrames[0].dateOfShipment}
                      minDate={new Date()}
                      onChange={(date) =>
                        handleFrameChange(0, "dateOfShipment", date)
                      }
                    />
                  </LocalizationProvider>
                  <Grid item xs={3}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <TimePicker
                        label={t("startTime")}
                        value={shipmentDataFrames[0].startTimeOfShipment}
                        ampm={false}
                        onChange={(time) =>
                          handleFrameChange(0, "startTimeOfShipment", time)
                        }
                        slotProps={{
                          textField: {
                            fullWidth: true,
                          },
                        }}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={3}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <TimePicker
                        label={t("endTime")}
                        value={shipmentDataFrames[0].endTimeOfShipment}
                        ampm={false}
                        onChange={(time) =>
                          handleFrameChange(0, "endTimeOfShipment", time)
                        }
                        slotProps={{
                          textField: {
                            fullWidth: true,
                          },
                        }}
                      />
                    </LocalizationProvider>
                  </Grid>
                </Grid>
              ) : (
                shipmentDataFrames.map((frame, index) => (
                  <Grid
                    container
                    spacing={2}
                    sx={{
                      m: 2,
                      backgroundColor: "#f5f5f5",
                      padding: "16px",
                      borderRadius: "8px",
                    }}
                    key={index}
                  >
                    <Grid item xs={4}>
                      <FormControl fullWidth>
                        <InputLabel>{t("carrier")}</InputLabel>
                        <Select
                          label={t("carrier")}
                          value={frame.carrier}
                          onChange={(e) =>
                            handleFrameChange(index, "carrier", e.target.value)
                          }
                        >
                          <MenuItem value="GoPak">GoPak</MenuItem>
                          <MenuItem value="QuickSTAT">QuickSTAT</MenuItem>
                          <MenuItem value="Transcourrier">
                            Transcourrier
                          </MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={2}>
                      <TextField
                        label={t("airwaybillNumber")}
                        value={frame.airwaybill}
                        onChange={(e) =>
                          handleFrameChange(index, "airwaybill", e.target.value)
                        }
                        variant="outlined"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Button
                        variant="contained"
                        color="primary"
                        component="label"
                        style={{ padding: "16px" }}
                      >
                        {frame.selectedFile
                          ? frame.selectedFile
                          : t("importAirwaybill")}
                        <input
                          type="file"
                          accept=".pdf,.jpeg,.jpg,.png"
                          hidden
                          onChange={(event) => handleImportClick(event, index)}
                        />
                      </Button>
                      {!frame.selectedFile && (
                        <Typography
                          variant="body2"
                          color="textSecondary"
                          sx={{ marginTop: "8px" }}
                        >
                          (Accepted formats: .pdf, .jpeg, .jpg, .png)
                        </Typography>
                      )}
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body1" gutterBottom>
                        Pick up date and time:
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <CustomDatePicker
                          label={t("dateOfShipment")}
                          value={frame.dateOfShipment}
                          minDate={new Date()}
                          onChange={(date) =>
                            handleFrameChange(index, "dateOfShipment", date)
                          }
                        />
                      </LocalizationProvider>
                    </Grid>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <Grid item xs={3}>
                        <TimePicker
                          label={t("startTime")}
                          value={
                            frame.startTimeOfShipment
                              ? dayjs(frame.startTimeOfShipment, "HH:mm")
                              : null
                          }
                          ampm={false}
                          onChange={(time) =>
                            handleFrameChange(
                              index,
                              "startTimeOfShipment",
                              time
                            )
                          }
                          slotProps={{
                            textField: {
                              fullWidth: true,
                            },
                          }}
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <TimePicker
                          label={t("endTime")}
                          value={
                            frame.endTimeOfShipment
                              ? dayjs(frame.endTimeOfShipment, "HH:mm")
                              : null
                          }
                          ampm={false}
                          onChange={(time) =>
                            handleFrameChange(index, "endTimeOfShipment", time)
                          }
                          slotProps={{
                            textField: {
                              fullWidth: true,
                            },
                          }}
                        />
                      </Grid>
                    </LocalizationProvider>
                    <FormControl fullWidth sx={{ mt: 2 }}>
                      <InputLabel>{t("assignSamples")}</InputLabel>
                      <Select
                        multiple
                        label={t("assignSamples")}
                        value={frame.sampleIds}
                        onChange={(e) =>
                          handleSampleAssign(index, e.target.value)
                        }
                        renderValue={(selected) =>
                          selected
                            .map((id) => {
                              const sample = allSamples.find(
                                (sample) => sample.id === id
                              );
                              const analysis =
                                sample?.analysis?.name;
                              const temp = sample?.analysis?.temperature?.name
                                ? ` (${sample.analysis.temperature.name})`
                                : "";
                              return `${analysis}${temp}`;
                            })
                            .join(", ")
                        }
                      >
                        {allSamples
                          .filter(
                            (sample) =>
                              !assignedSampleIdsPerFrame[index].includes(
                                sample.id
                              ) || frame.sampleIds.includes(sample.id)
                          )
                          .map((sample) => (
                            <MenuItem key={sample.id} value={sample.id}>
                              <Checkbox
                                checked={frame.sampleIds.includes(sample.id)}
                              />
                              <ListItemText
                                primary={
                                  `${
                                    sample?.analysis?.name 
                                  }` +
                                  (sample.analysis?.temperature?.name
                                    ? ` (${sample.analysis.temperature.name})`
                                    : "")
                                }
                              />
                            </MenuItem>
                          ))}
                      </Select>
                    </FormControl>

                    <Grid item xs={12} sx={{ textAlign: "right" }}>
                      <Button
                        variant="outlined"
                        color="secondary"
                        onClick={() => handleRemoveFrame(index)}
                      >
                        {t("removeShipment")}
                      </Button>
                    </Grid>
                  </Grid>
                ))
              )}
              {!sameDestination && (
                <Box sx={{ textAlign: "center", mt: 2, ml: 2 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleAddFrame}
                  >
                    {t("addNewShipment")}
                  </Button>
                </Box>
              )}
              <Grid item xs={4}></Grid>
              <Grid
                item
                xs={12}
                sx={{ display: "flex", justifyContent: "center" }}
              >
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleConfirmClick}
                  style={{ padding: "16px 88px", margin: "16px" }}
                >
                  {t("confirm")}
                </Button>
              </Grid>
            </Grid>
          )}
          <UserInfo
            title={t("personRequestingShipment").toUpperCase()}
            user={sampleShipment.user}
            date={
              sampleShipment.sendingDate
                ? dayjs(sampleShipment.sendingDate).format("DD MMM YYYY")
                : ""
            }
          />
        </Box>
      </Paper>
    </Grid>
  );
};
