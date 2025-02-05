import React from "react";
import { FormControl, InputLabel } from "@mui/material";
import { Checkbox, ListItemText } from "@mui/material";
import { FormControlLabel, Radio, RadioGroup } from "@mui/material";
import { useLocation } from "react-router-dom";
import { Box, Grid, Paper, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import CustomDatePicker from "../../ui/utils/CustomDatePicker";
import { MenuItem, Select } from "@mui/material";
import UserInfo from "../../ui/UserInfo";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Button } from "@mui/material";
import AddressForm from "../../ui/utils/AddressForm";

export const ScreenSampleShipmentForm = () => {
  const location = useLocation();
  const { t } = useTranslation();
  const studyId = location.state?.studyId;
  const user = useSelector((state) => state.user.user);
  const studyCode = location.state?.studyCode;
  const centerId = location.state?.centerId;
  const centerNumber = location.state?.centerNumber;
  const center = useSelector((state) => state.center.center);
  const [hospital, setHospital] = React.useState("");
  const [ward, setWard] = React.useState("");
  const [building, setBuilding] = React.useState("");
  const [street, setStreet] = React.useState("");
  const [floor, setFloor] = React.useState("");
  const [zipcode, setZipcode] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [expectedShippingDate, setExpectedShippingDate] = React.useState(
    new Date()
  );
  const [pickUpSampleStartTime, setPickUpSampleStartTime] = React.useState("");
  const [pickUpSampleEndTime, setPickUpSampleEndTime] = React.useState("");
  const [selectedVisits, setSelectedVisits] = React.useState([]);
  const [carrier, setCarrier] = React.useState("");
  const [shippingTemperature, setShippingTemperature] = React.useState("");
  const scrollRef = React.useRef();
  const [fieldErrors, setFieldErrors] = React.useState({});
  const [patientSections, setPatientSections] = React.useState([]);
  const initialShipmentData = location.state?.shipmentData || {};
  const [timeError, setTimeError] = React.useState("");

  React.useEffect(() => {
    setHospital(initialShipmentData.hospital || center?.hospital || "");
    setWard(initialShipmentData.ward || center?.ward || "");
    setBuilding(initialShipmentData.building || center?.building || "");
    setStreet(initialShipmentData.street || center?.street || "");
    setFloor(initialShipmentData.floor || center?.floor || "");
    setZipcode(initialShipmentData.zipcode || center?.zipcode || "");
    setPhone(initialShipmentData.phone || center?.contactPhone || "");
    setName(
      initialShipmentData.name ||
        (center?.contactName ? center.contactName.replace(/,\s*/, " ") : "")
    );
    setEmail(initialShipmentData.email || center?.contactEmail || "");
    // eslint-disable-next-line
  }, [center]);

  const patients = ["00029", "00035", "00042"];
  const visits = [
    "C1D1",
    "C1D3",
    "C1D15",
    "Additional C1D14",
    "C1D9",
    "C2D1",
    "C4D1",
  ];
  const analyses = [
    {
      id: 1,
      name: "PK for Irinotecan",
      visitIds: ["C1D1", "C1D3", "C1D15", "Additional C1D14"],
      primary: true,
    },
    {
      id: 2,
      name: "PK for Oxaliplatin",
      visitIds: ["C1D1", "C1D3", "C1D15", "Additional C1D14"],
      primary: false,
    },
    {
      id: 3,
      name: "Plasma",
      visitIds: ["C1D9", "C2D1", "C4D1"],
      primary: true,
    },
    {
      id: 4,
      name: "PBMC",
      visitIds: ["C1D9", "C2D1", "C4D1"],
      primary: true,
    },
    {
      id: 5,
      name: "MRD",
      visitIds: ["C1D9", "C2D1", "C4D1"],
      primary: true,
    },
    {
      id: 6,
      name: "BBMC",
      visitIds: ["C1D9", "C2D1", "C4D1"],
      primary: true,
    },
  ];

  const handleAddPatientClick = () => {
    setPatientSections([
      ...patientSections,
      {
        selectedPatient: "",
        selectedVisits: [],
        totalSamples: {},
        analysisType: {},
      },
    ]);
  };

  const handleRemovePatientClick = (index) => {
    const newPatientSections = [...patientSections];
    newPatientSections.splice(index, 1);
    setPatientSections(newPatientSections);
  };

  const handlePatientChange = (index, event) => {
    const newPatientSections = [...patientSections];
    newPatientSections[index].selectedPatient = event.target.value;
    setPatientSections(newPatientSections);
  };

  const handleVisitChange = (index, event) => {
    const {
      target: { value },
    } = event;
    const newPatientSections = [...patientSections];
    newPatientSections[index].selectedVisits =
      typeof value === "string" ? value.split(",") : value;
    setPatientSections(newPatientSections);
  };

  const handleSampleChange = (index, analysisId, event) => {
    const newPatientSections = [...patientSections];
    newPatientSections[index].totalSamples = {
      ...newPatientSections[index].totalSamples,
      [analysisId]: event.target.value,
    };
    setPatientSections(newPatientSections);
  };

  const handleAnalysisTypeChange = (index, analysisId, event) => {
    const newPatientSections = [...patientSections];
    newPatientSections[index].analysisType = {
      ...newPatientSections[index].analysisType,
      [analysisId]: event.target.value,
    };
    setPatientSections(newPatientSections);
  };

  const handleStartTimeChange = (newValue) => {
    setPickUpSampleStartTime(newValue);
    if (
      pickUpSampleEndTime &&
      newValue &&
      newValue.isAfter(pickUpSampleEndTime.subtract(1, "hour"))
    ) {
      setPickUpSampleEndTime(newValue.add(1, "hour"));
      setTimeError("");
    } else if (
      pickUpSampleEndTime &&
      newValue &&
      newValue.isAfter(pickUpSampleEndTime)
    ) {
      setTimeError(t("End time must be at least 1 hour after start time"));
    } else {
      setTimeError("");
    }
  };

  const handleEndTimeChange = (newValue) => {
    if (
      pickUpSampleStartTime &&
      newValue &&
      newValue.isBefore(pickUpSampleStartTime.add(1, "hour"))
    ) {
      setTimeError(t("End time must be at least 1 hour after start time"));
    } else {
      setPickUpSampleEndTime(newValue);
      setTimeError("");
    }
  };

  const filteredAnalyses = analyses.filter((analysis) =>
    selectedVisits.some((visit) => analysis.visitIds.includes(visit))
  );

  const selectedPatients = patientSections.map(
    (section) => section.selectedPatient
  );

  return (
    <Grid item xs={12} ref={scrollRef}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
          p: 2,
        }}
      >
        <Box sx={{ p: 2 }}>
          <Grid container spacing={2}>
            <TextField
              value={t("samplesPickupAddress").toUpperCase()}
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
              sx={{ mt: 1, ml: 2 }}
            />
            <AddressForm
              centerNumber={centerNumber}
              hospital={hospital}
              setHospital={setHospital}
              ward={ward}
              setWard={setWard}
              building={building}
              setBuilding={setBuilding}
              street={street}
              setStreet={setStreet}
              floor={floor}
              setFloor={setFloor}
              zipcode={zipcode}
              setZipcode={setZipcode}
              phone={phone}
              setPhone={setPhone}
              name={name}
              setName={setName}
              email={email}
              setEmail={setEmail}
              fieldErrors={fieldErrors}
              center={center}
            />
          </Grid>
        </Box>
        <div>
          <section>
            {patientSections.map((section, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: "whitesmoke",
                  padding: "16px",
                  borderRadius: "8px",
                  marginTop: "16px",
                }}
              >
                <FormControl fullWidth>
                  <InputLabel htmlFor={`patientSelect-${index}`}>
                    Select Patient
                  </InputLabel>
                  <Select
                    label="Select Patient"
                    id={`patientSelect-${index}`}
                    value={section.selectedPatient}
                    onChange={(event) => handlePatientChange(index, event)}
                  >
                    {patients
                      .filter(
                        (patient) =>
                          !selectedPatients.includes(patient) ||
                          patient === section.selectedPatient
                      )
                      .map((patient) => (
                        <MenuItem key={patient} value={patient}>
                          {patient}
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth sx={{ mt: 2 }}>
                  <InputLabel htmlFor={`visitSelect-${index}`}>
                    Select Visits
                  </InputLabel>
                  <Select
                    id={`visitSelect-${index}`}
                    multiple
                    label="Select Visits"
                    value={section.selectedVisits}
                    onChange={(event) => handleVisitChange(index, event)}
                    renderValue={(selected) => selected.join(", ")}
                  >
                    {visits.map((visit) => (
                      <MenuItem key={visit} value={visit}>
                        <Checkbox
                          checked={section.selectedVisits.indexOf(visit) > -1}
                        />
                        <ListItemText primary={visit} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {analyses
                  .filter((analysis) =>
                    section.selectedVisits.some((visit) =>
                      analysis.visitIds.includes(visit)
                    )
                  )
                  .map((analysis) => (
                    <Grid
                      container
                      spacing={2}
                      key={analysis.id}
                      alignItems="center"
                      style={{ marginTop: "16px" }}
                    >
                      <Grid item xs={12} sm={4}>
                        <h3>{analysis.name}</h3>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <FormControl component="fieldset">
                          <RadioGroup
                            row
                            aria-label="analysisType"
                            name={`analysisType-${index}-${analysis.id}`}
                            value={
                              section.analysisType[analysis.id] ||
                              (analysis.primary ? "Primary" : "Backup")
                            }
                            onChange={(event) =>
                              handleAnalysisTypeChange(
                                index,
                                analysis.id,
                                event
                              )
                            }
                          >
                            <FormControlLabel
                              value="Primary"
                              control={<Radio />}
                              label="Primary"
                            />
                            <FormControlLabel
                              value="Backup"
                              control={<Radio />}
                              label="Backup"
                            />
                          </RadioGroup>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <TextField
                          label="Total Number of Samples"
                          type="number"
                          value={section.totalSamples[analysis.id] || ""}
                          onChange={(event) =>
                            handleSampleChange(index, analysis.id, event)
                          }
                          fullWidth
                        />
                      </Grid>
                    </Grid>
                  ))}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    marginTop: "16px",
                  }}
                >
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={() => handleRemovePatientClick(index)}
                  >
                    Remove this patient
                  </Button>
                </div>
              </div>
            ))}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: "16px",
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={handleAddPatientClick}
                style={{ padding: "16px 38px" }}
              >
                + Add a patient
              </Button>
            </div>
          </section>

          <TextField
            value={t("transportInformation").toUpperCase()}
            InputProps={{
              readOnly: true,
            }}
            inputProps={{
              style: { textAlign: "center" },
            }}
            fullWidth
            sx={{ mt: 1 }}
          />

          <Grid container spacing={2} style={{ marginTop: "12px" }}>
            <CustomDatePicker
              label={t("expectedShippingDate")}
              name="expectedShippingDate"
              value={expectedShippingDate}
              onChange={setExpectedShippingDate}
            />
            <Grid item xs={4}>
              <FormControl fullWidth>
                <InputLabel>{t("carrier")}</InputLabel>
                <Select
                  label={t("carrier")}
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                  name="carrier"
                >
                  <MenuItem value="GoPak">GoPak</MenuItem>
                  <MenuItem value="QuickSTAT">QuickSTAT</MenuItem>
                  <MenuItem value="Transcourrier">Transcourrier</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={4}>
              <FormControl fullWidth>
                <InputLabel>{t("shippingTemperature")}</InputLabel>
                <Select
                  label={t("shippingTemperature")}
                  value={shippingTemperature}
                  onChange={(e) => setShippingTemperature(e.target.value)}
                  name="shippingTemperature"
                >
                  <MenuItem value="DryIce">Dry Ice</MenuItem>
                  <MenuItem value="4c">+4°C</MenuItem>
                  <MenuItem value="RT">Room Temperature</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Grid
                container
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{ p: 2 }}
              >
                <Grid item>
                  <p>Pick up sample time: between</p>
                </Grid>
                <Grid item>
                  <TimePicker
                    label={t("startTime")}
                    value={pickUpSampleStartTime}
                    ampm={false}
                    onChange={handleStartTimeChange}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        error={!!timeError}
                        helperText={timeError}
                      />
                    )}
                    minutesStep={15}
                    shouldDisableTime={(timeValue, clockType) => {
                      if (clockType === "minutes") {
                        return timeValue % 15 !== 0;
                      }
                      return false;
                    }}
                  />
                </Grid>
                <Grid item>
                  <p>and</p>
                </Grid>
                <Grid item>
                  <TimePicker
                    label={t("endTime")}
                    value={pickUpSampleEndTime}
                    ampm={false}
                    onChange={handleEndTimeChange}
                    minTime={
                      pickUpSampleStartTime
                        ? pickUpSampleStartTime.add(1, "hour")
                        : null
                    }
                    minutesStep={15}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        error={!!timeError}
                        helperText={timeError}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </LocalizationProvider>
          </Grid>

          <UserInfo
            title={t("personRequestingShipment").toUpperCase()}
            user={user}
            date={new Date().toLocaleDateString()}
          />
        </div>
      </Paper>
    </Grid>
  );
};
