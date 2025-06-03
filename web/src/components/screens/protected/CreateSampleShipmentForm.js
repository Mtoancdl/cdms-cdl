import React from "react";
import { useNavigate } from "react-router-dom";
import { FormControl, InputLabel } from "@mui/material";
import { Checkbox, ListItemText } from "@mui/material";
import { FormControlLabel, Radio, RadioGroup } from "@mui/material";
import { Typography } from "@mui/material";
import { useLocation } from "react-router-dom";
import { Box, Grid, Paper, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import CustomDatePicker from "../../ui/utils/CustomDatePicker";
import { MenuItem, Select } from "@mui/material";
import { store } from "../../../store";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Button } from "@mui/material";
import AddressForm from "../../ui/utils/AddressForm";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import dayjs from "dayjs";
import { getCenterData } from "../../../redux/actions/center";
import { getAnalysesByStudy } from "../../../redux/actions/analysis";
import {
  getPatientByCenter,
  createPatient,
} from "../../../services/patientService";

const roundToNearest30Minutes = (time) => {
  const minutes = time.minute();
  const roundedMinutes = Math.round(minutes / 30) * 30;
  return time.minute(roundedMinutes).second(0);
};

export const ScreenCreateSampleShipmentForm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = useSelector((state) => state.user.user);
  const centerNumber = location.state?.centerNumber;
  const centerId = location.state?.centerId;
  const initialShipment = location.state?.initialShipment;
  console.log("initialShipment", initialShipment);
  const center = useSelector((state) => state.center.center);
  const studyId = location.state?.studyId;
  const analyses = useSelector((state) => state.analysis.analyses);
  const [patientsFromCenter, setPatientsFromCenter] = React.useState([]);
  const [hospital, setHospital] = React.useState("");
  const [ward, setWard] = React.useState("");
  const [building, setBuilding] = React.useState("");
  const [street, setStreet] = React.useState("");
  const [floor, setFloor] = React.useState("");
  const [contactName, setContactName] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [expectedShippingDate, setExpectedShippingDate] = React.useState(
    new Date(new Date().setDate(new Date().getDate() + 3))
  );
  const [pickUpSampleStartTime, setPickUpSampleStartTime] = React.useState(
    roundToNearest30Minutes(dayjs())
  );
  const [pickUpSampleEndTime, setPickUpSampleEndTime] = React.useState(
    roundToNearest30Minutes(dayjs().add(2, "hour"))
  );
  const [city, setCity] = React.useState("");
  const [zipcode, setZipcode] = React.useState("");
  const [country, setCountry] = React.useState("");
  const scrollRef = React.useRef();
  const [fieldErrors, setFieldErrors] = React.useState({});
  const [patients, setPatients] = React.useState([
    {
      selectedPatient: "",
      samples: [
        {
          selectedAnalysis: "",
          selectedVisits: [],
          totalSamples: "",
          sampleType: "",
        },
      ],
    },
  ]);

  const [timeError, setTimeError] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState("");
  const [shippingAddress, setShippingAddress] = React.useState("");

React.useEffect(() => {
  if (initialShipment) {
    // Set patients
    setPatients(initialShipment.patients || []);

    // Set address details from initialShipment
    const address = initialShipment.address || {};
    setHospital(address.hospital || "");
    setWard(address.ward || "");
    setBuilding(address.building || "");
    setStreet(address.street || "");
    setFloor(address.floor || "");
    setCity(address.city || "");
    setZipcode(address.zipcode || "");
    setCountry(address.country || "");
    setContactName(address.contactName || "");
    setContactPhone(address.contactPhone || "");
    setContactEmail(address.contactEmail || "");

    // Set shipment details
    setExpectedShippingDate(new Date(initialShipment.expectedShippingDate));
    setPickUpSampleStartTime(dayjs(initialShipment.pickUpSampleStartTime, "HH:mm"));
    setPickUpSampleEndTime(dayjs(initialShipment.pickUpSampleEndTime, "HH:mm"));
  } else if (center) {
    // Fallback to center data if initialShipment is not available
    setHospital(center?.sampleHospital || "");
    setWard(center?.sampleWard || "");
    setBuilding(center?.sampleBuilding || "");
    setStreet(center?.sampleStreet || "");
    setCity(center?.city || "");
    setFloor(center?.sampleFloor || "");
    setZipcode(center?.zipcode || "");
    setCountry(center?.country || "");
    setContactPhone(center?.contactPhone || "");
    setContactName(
      center?.contactName ? center.contactName.replace(/,\s*/, " ") : ""
    );
    setContactEmail(center?.contactEmail || "");
  }
}, [initialShipment, center]);

  React.useEffect(() => {
    if (centerId) {
      store.dispatch(getCenterData(centerId));
      store.dispatch(getAnalysesByStudy(studyId));
      const fetchPatients = async () => {
        try {
          const patients = await getPatientByCenter(centerId);
          setPatientsFromCenter(patients);
        } catch (error) {
          console.error("Error fetching patients from center:", error);
        }
      };
      fetchPatients();
    }
  }, [centerId]);

  const handleSaveClick = async () => {
    let isValid = true;
    let errorMessage = "";

    if (patients.length === 0) {
      isValid = false;
      errorMessage = "At least one patient is required.";
    } else {
      for (const section of patients) {
        if (!section.selectedPatient || section.selectedPatient.trim() === "") {
          isValid = false;
          errorMessage = "Each patient must have a valid ID.";
          break;
        }

        if (!section.samples || section.samples.length === 0) {
          isValid = false;
          errorMessage = `Patient ID ${
            section.selectedPatient || "N/A"
          } must have at least one sample.`;
          break;
        }

        for (const sample of section.samples) {
          if (!sample.selectedVisits || sample.selectedVisits.length === 0) {
            isValid = false;
            errorMessage = `Sample for patient ID ${
              section.selectedPatient || "N/A"
            } must have visits selected.`;
            break;
          }
          if (!sample.totalSamples || sample.totalSamples === "") {
            isValid = false;
            errorMessage = `All samples for patient ID ${
              section.selectedPatient || "N/A"
            } must have the total number of samples specified.`;
            break;
          }
        }
      }
    }

    if (!isValid) {
      setErrorMessage(errorMessage);
      return;
    }

    const updatedPatients = [...patients];
    for (const section of updatedPatients) {
      if (section.isNew) {
        try {
          const newPatient = await createPatient({
            number: section.selectedPatient,
            centerId,
          });
          section.patientId = newPatient.id;
          section.isNew = false;
        } catch (error) {
          console.error("Error creating new patient:", error);
          setErrorMessage("Failed to create new patient. Please try again.");
          return;
        }
      }
    }

    // Prepare shipment data
    const shipmentData = {
      shipmentNumber: "001", // ADD SHIPMENT NUMBER GENERATION IN THE BACKEND LATER
      patients: updatedPatients,
      expectedShippingDate,
      pickUpSampleStartTime: dayjs(pickUpSampleStartTime).format("HH:mm"),
      pickUpSampleEndTime: dayjs(pickUpSampleEndTime).format("HH:mm"),
      centerNumber,
      user,
      address: {
        centerNumber,
        street,
        hospital,
        ward,
        building,
        floor,
        city,
        zipcode,
        country,
        contactName,
        contactPhone,
        contactEmail,
      },
    };
    console.log("shipmentData", shipmentData);

    navigate("/sample-shipments/confirm", {
      state: { shipmentData, centerId, centerNumber, studyId },
    });
  };

  const handleAddPatientClick = () => {
    setPatients([
      ...patients,
      {
        selectedPatient: "",
        samples: [
          {
            selectedAnalysis: "",
            selectedVisits: [],
            totalSamples: "",
            sampleType: "",
          },
        ],
      },
    ]);
  };

  const handleAnalysisChange = (patientIndex, sampleIndex, event) => {
    const newPatientSections = [...patients];
    newPatientSections[patientIndex].samples[sampleIndex].selectedAnalysis =
      event.target.value;
    newPatientSections[patientIndex].samples[sampleIndex].selectedVisits = [];
    setPatients(newPatientSections);
  };

  const handleRemovePatientClick = (index) => {
    const newPatientSections = [...patients];
    newPatientSections.splice(index, 1);
    setPatients(newPatientSections);
  };

  const handlePatientChange = (index, event) => {
    const newPatientSections = [...patients];
    const enteredPatientNumber = event.target.value.trim();

    const existingPatient = patientsFromCenter.find(
      (patient) => patient.number === enteredPatientNumber
    );

    if (existingPatient) {
      newPatientSections[index].selectedPatient = existingPatient.number;
      newPatientSections[index].patientId = existingPatient.id;
      newPatientSections[index].isNew = false;
    } else {
      newPatientSections[index].selectedPatient = enteredPatientNumber;
      newPatientSections[index].patientId = null;
      newPatientSections[index].isNew = true;
    }

    setPatients(newPatientSections);
  };

  const handleVisitChange = (patientIndex, sampleIndex, event) => {
    const {
      target: { value },
    } = event;

    const newPatientSections = [...patients];
    const selectedVisitIds =
      typeof value === "string" ? value.split(",") : value;

    const currentSample = newPatientSections[patientIndex].samples[sampleIndex];

    // Get visits already selected for the same sample and the same radio choice
    const sameChoiceVisitIds = newPatientSections[patientIndex].samples
      .filter(
        (sample, index) =>
          index !== sampleIndex &&
          sample.selectedAnalysis === currentSample.selectedAnalysis &&
          sample.sampleType === currentSample.sampleType
      )
      .flatMap((sample) => sample.selectedVisits);

    // Filter out visits already selected for the same sample and the same radio choice
    currentSample.selectedVisits = selectedVisitIds.filter(
      (visitId) => !sameChoiceVisitIds.includes(visitId)
    );

    setPatients(newPatientSections);
  };

  const handleSampleChange = (patientIndex, sampleIndex, event) => {
    const value = Math.max(0, event.target.value); // min value 0
    const newPatientSections = [...patients];
    newPatientSections[patientIndex].samples[sampleIndex].totalSamples = value;
    setPatients(newPatientSections);
  };

  const checkForConflicts = () => {
    const conflicts = [];

    patients.forEach((patient, patientIndex) => {
      const visitMap = {};

      patient.samples.forEach((sample, sampleIndex) => {
        if (sample.selectedAnalysis && sample.selectedVisits.length > 0) {
          sample.selectedVisits.forEach((visit) => {
            const key = `${sample.selectedAnalysis}-${visit}`;
            if (!visitMap[key]) {
              visitMap[key] = [];
            }
            visitMap[key].push({
              type: sample.sampleType,
              patientIndex,
              sampleIndex,
            });
          });
        }
      });

      Object.entries(visitMap).forEach(([key, entries]) => {
        const hasPrimary = entries.some((entry) => entry.type === "Primary");
        const hasBackup = entries.some((entry) => entry.type === "Backup");

        if (hasPrimary && hasBackup) {
          conflicts.push({
            analysis: key.split("-")[0],
            visit: key.split("-")[1],
            patientIndex: entries[0].patientIndex,
            sampleIndex: entries[0].sampleIndex,
          });
        }
      });
    });

    return conflicts;
  };

  const handleAddAnalysisClick = (patientIndex) => {
    const newPatientSections = [...patients];
    newPatientSections[patientIndex].samples =
      newPatientSections[patientIndex].samples || [];
    newPatientSections[patientIndex].samples.push({
      selectedAnalysis: "",
      selectedVisits: [],
      totalSamples: "",
      sampleType: "",
    });
    setPatients(newPatientSections);
  };

  const handleSampleTypeChange = (patientIndex, sampleIndex, event) => {
    const newPatientSections = [...patients];
    newPatientSections[patientIndex].samples[sampleIndex].sampleType =
      event.target.value;
    setPatients(newPatientSections);
  };

  const handleRemoveAnalysisClick = (patientIndex, sampleIndex) => {
    const newPatientSections = [...patients];
    newPatientSections[patientIndex].samples.splice(sampleIndex, 1);
    setPatients(newPatientSections);
  };

  const handleStartTimeChange = (newValue) => {
    setPickUpSampleStartTime(newValue);
    if (newValue) {
      setPickUpSampleEndTime(dayjs(newValue).add(3, "hour"));
    }
    setTimeError("");
  };

  const handleEndTimeChange = (newValue) => {
    if (
      pickUpSampleStartTime &&
      newValue &&
      dayjs(newValue).isBefore(dayjs(pickUpSampleStartTime).add(1, "hour"))
    ) {
      setTimeError(t("endTimeAfterStart"));
    } else {
      setPickUpSampleEndTime(newValue);
      setTimeError("");
    }
  };

  const conflicts = checkForConflicts();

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
              value={t("instructions").toUpperCase()}
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
              sx={{ mt: 1, ml: 2 }}
            />
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "100%",
              }}
            >
              <Typography variant="body1" align="center">
                {t("formCompletionNotice")}
              </Typography>
              <Typography variant="body1" align="center" sx={{ mb: 2 }}>
                <strong>{t("requestEffectiveNotice")}</strong>
              </Typography>
            </Box>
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
              phone={contactPhone}
              setPhone={setContactPhone}
              name={contactName}
              setName={setContactName}
              email={contactEmail}
              setEmail={setContactEmail}
              fieldErrors={fieldErrors}
              center={center}
            />
          </Grid>
        </Box>
        <div>
          <section>
            {patients.map((section, patientIndex) => (
              <div
                key={patientIndex}
                style={{
                  backgroundColor: "whitesmoke",
                  padding: "16px",
                  borderRadius: "8px",
                  marginTop: "16px",
                }}
              >
                <FormControl fullWidth>
                  <Grid container alignItems="center" spacing={2}>
                    {/* Patient ID Input */}
                    <Grid item xs={6}>
                      <TextField
                        label="Patient ID"
                        type="text"
                        value={section.selectedPatient}
                        onChange={(event) =>
                          handlePatientChange(patientIndex, event)
                        }
                        variant="outlined"
                        margin="normal"
                        fullWidth
                        sx={{ backgroundColor: "white" }}
                      />
                    </Grid>

                    {/* Note (New or Existing Patient) */}
                    <Grid item xs={6}>
                      {section.selectedPatient && (
                        <div
                          style={{
                            padding: "8px",
                            borderRadius: "4px",
                            backgroundColor: section.isNew
                              ? "#d1ecf1"
                              : "#cce5ff",
                            color: section.isNew ? "#0c5460" : "#004085",
                            border: section.isNew
                              ? "1px solid #bee5eb"
                              : "1px solid #b8daff",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <span
                            style={{
                              marginRight: "8px",
                              fontSize: "16px",
                              fontWeight: "bold",
                            }}
                          >
                            ℹ️
                          </span>
                          {section.isNew ? "New patient" : "Existing patient"}
                        </div>
                      )}
                    </Grid>
                  </Grid>
                </FormControl>
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Analysis</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Visits</TableCell>
                        <TableCell>Shipping Temperature</TableCell>
                        <TableCell>Total Number of Samples</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {section.samples &&
                        section.samples.map((sample, sampleIndex) => {
                          const conflict = conflicts.find(
                            (c) =>
                              c.patientIndex === patientIndex &&
                              c.sampleIndex === sampleIndex
                          );

                          return (
                            <React.Fragment key={sampleIndex}>
                              <TableRow>
                                <TableCell>
                                  <FormControl fullWidth>
                                    <InputLabel
                                      // analysis or sample
                                      htmlFor={`analysisSelect-${patientIndex}-${sampleIndex}`}
                                    >
                                      Select Analysis
                                    </InputLabel>
                                    <Select
                                      id={`analysisSelect-${patientIndex}-${sampleIndex}`}
                                      label="Select Analysis"
                                      value={sample.selectedAnalysis || ""}
                                      onChange={(event) =>
                                        handleAnalysisChange(
                                          patientIndex,
                                          sampleIndex,
                                          event
                                        )
                                      }
                                      sx={{ minWidth: 200 }}
                                    >
                                      {analyses.map((analysis) => (
                                        <MenuItem
                                          key={analysis.id}
                                          value={analysis.id}
                                        >
                                          {analysis.name}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  </FormControl>
                                  {sample.selectedAnalysis && (
                                    <p>
                                      {
                                        analyses.find(
                                          (a) =>
                                            a.id === sample.selectedAnalysis
                                        ).description
                                      }
                                    </p>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {sample.selectedAnalysis && (
                                    <FormControl component="fieldset" fullWidth>
                                      <RadioGroup
                                        row
                                        aria-label="analysisType"
                                        name={`analysisType-${patientIndex}-${sampleIndex}`}
                                        value={sample.sampleType || ""}
                                        onChange={(event) =>
                                          handleSampleTypeChange(
                                            patientIndex,
                                            sampleIndex,
                                            event
                                          )
                                        }
                                      >
                                        {/* Check if the selected analysis is_primary */}
                                        {analyses.find(
                                          (a) =>
                                            a.id === sample.selectedAnalysis
                                        )?.isPrimary ? (
                                          // If is_primary is true, only show "Primary" option and preselect it
                                          <FormControlLabel
                                            value="Primary"
                                            control={<Radio />}
                                            label="Primary"
                                            checked={
                                              sample.sampleType === "Primary"
                                            }
                                            onChange={() =>
                                              handleSampleTypeChange(
                                                patientIndex,
                                                sampleIndex,
                                                {
                                                  target: { value: "Primary" },
                                                }
                                              )
                                            }
                                          />
                                        ) : (
                                          // If is_primary is false, show both "Primary" and "Backup" options
                                          <>
                                            <FormControlLabel
                                              value="Primary"
                                              control={<Radio />}
                                              label="Primary"
                                              checked={
                                                sample.sampleType === "Primary"
                                              }
                                              onChange={() =>
                                                handleSampleTypeChange(
                                                  patientIndex,
                                                  sampleIndex,
                                                  {
                                                    target: {
                                                      value: "Primary",
                                                    },
                                                  }
                                                )
                                              }
                                            />
                                            <FormControlLabel
                                              value="Backup"
                                              control={<Radio />}
                                              label="Backup"
                                              checked={
                                                sample.sampleType === "Backup"
                                              }
                                              onChange={() =>
                                                handleSampleTypeChange(
                                                  patientIndex,
                                                  sampleIndex,
                                                  {
                                                    target: { value: "Backup" },
                                                  }
                                                )
                                              }
                                            />
                                          </>
                                        )}
                                      </RadioGroup>
                                    </FormControl>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {sample.selectedAnalysis && (
                                    <FormControl fullWidth>
                                      <InputLabel
                                        htmlFor={`visitSelect-${patientIndex}-${sampleIndex}`}
                                      >
                                        Select Visits
                                      </InputLabel>
                                      <Select
                                        id={`visitSelect-${patientIndex}-${sampleIndex}`}
                                        multiple
                                        label="Select Visits"
                                        value={sample.selectedVisits || []}
                                        onChange={(event) =>
                                          handleVisitChange(
                                            patientIndex,
                                            sampleIndex,
                                            event
                                          )
                                        }
                                        renderValue={(selected) =>
                                          selected
                                            .map(
                                              (visitId) =>
                                                analyses
                                                  .find(
                                                    (a) =>
                                                      a.id ===
                                                      sample.selectedAnalysis
                                                  )
                                                  ?.visits.find(
                                                    (visit) =>
                                                      visit.id === visitId
                                                  )?.name
                                            )
                                            .join(", ")
                                        }
                                        sx={{ minWidth: 200 }}
                                      >
                                        {analyses
                                          .find(
                                            (a) =>
                                              a.id === sample.selectedAnalysis
                                          )
                                          ?.visits?.filter((visit) => {
                                            const sameChoiceVisitIds = patients[
                                              patientIndex
                                            ].samples
                                              .filter(
                                                (otherSample, otherIndex) =>
                                                  otherIndex !== sampleIndex &&
                                                  otherSample.selectedAnalysis ===
                                                    sample.selectedAnalysis &&
                                                  otherSample.sampleType ===
                                                    sample.sampleType
                                              )
                                              .flatMap(
                                                (otherSample) =>
                                                  otherSample.selectedVisits
                                              );
                                            return !sameChoiceVisitIds.includes(
                                              visit.id
                                            );
                                          })
                                          .map(
                                            (visit, index, filteredVisits) => {
                                              if (
                                                filteredVisits.length === 1 &&
                                                sample.selectedVisits.length ===
                                                  0
                                              ) {
                                                handleVisitChange(
                                                  patientIndex,
                                                  sampleIndex,
                                                  {
                                                    target: {
                                                      value: [visit.id],
                                                    },
                                                  }
                                                );
                                              }
                                              return (
                                                <MenuItem
                                                  key={visit.id}
                                                  value={visit.id}
                                                >
                                                  <Checkbox
                                                    checked={
                                                      sample.selectedVisits.indexOf(
                                                        visit.id
                                                      ) > -1
                                                    }
                                                  />
                                                  <ListItemText
                                                    primary={visit.name}
                                                  />
                                                </MenuItem>
                                              );
                                            }
                                          )}
                                      </Select>
                                    </FormControl>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {sample.selectedAnalysis && (
                                    <p>
                                      {
                                        analyses.find(
                                          (a) =>
                                            a.id === sample.selectedAnalysis
                                        )?.Temperature?.name
                                      }
                                    </p>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {sample.selectedAnalysis && (
                                    <TextField
                                      label="Total Number"
                                      type="number"
                                      value={sample.totalSamples || ""}
                                      onChange={(event) =>
                                        checkForConflicts() &&
                                        handleSampleChange(
                                          patientIndex,
                                          sampleIndex,
                                          event
                                        )
                                      }
                                      fullWidth
                                    />
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Button
                                    variant="contained"
                                    color="secondary"
                                    onClick={() =>
                                      handleRemoveAnalysisClick(
                                        patientIndex,
                                        sampleIndex
                                      )
                                    }
                                  >
                                    x
                                  </Button>
                                </TableCell>
                              </TableRow>
                              {conflict && (
                                <TableRow>
                                  <TableCell colSpan={7}>
                                    <Typography
                                      sx={{
                                        color: "#dc3545",
                                        backgroundColor: "#f8d7da",
                                        border: "1px solid #f5c6cb",
                                        borderRadius: "4px",
                                        padding: "8px 12px",
                                        fontSize: "0.875rem",
                                      }}
                                    >
                                      {t("conflictWarningMessage")}
                                    </Typography>
                                  </TableCell>
                                </TableRow>
                              )}
                            </React.Fragment>
                          );
                        })}
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          <Button
                            variant="contained"
                            color="primary"
                            onClick={() => handleAddAnalysisClick(patientIndex)}
                          >
                            Add an analysis +
                          </Button>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "right",
                    marginTop: "16px",
                  }}
                >
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={() => handleRemovePatientClick(patientIndex)}
                  >
                    Remove Patient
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
                Add a patient +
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
          <Grid
            container
            justifyContent="center"
            alignItems="center"
            spacing={2}
            style={{ marginTop: "12px" }}
          >
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Grid
                container
                direction="row"
                alignItems="center"
                justifyContent="center"
                spacing={2}
                sx={{ p: 2 }}
              >
                <CustomDatePicker
                  label={t("expectedShippingDate")}
                  name="expectedShippingDate"
                  value={expectedShippingDate}
                  onChange={setExpectedShippingDate}
                  minDate={new Date()}
                  fullWidth
                />
                <Grid item xs={2}>
                  <Typography align="center" sx={{ fontWeight: "bold" }}>
                    {t("pickUpSampleTimeBetween")}
                  </Typography>
                </Grid>
                <Grid item xs={2}>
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
                  />
                </Grid>
                <Grid item xs={1}>
                  <Typography align="center" sx={{ fontWeight: "bold" }}>
                    {t("and")}
                  </Typography>
                </Grid>
                <Grid item xs={2}>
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
            <Grid container justifyContent="center" alignItems="center">
              {errorMessage && (
                <Typography color="error" variant="body1">
                  {errorMessage}
                </Typography>
              )}
              <Button
                variant="contained"
                color="primary"
                onClick={handleSaveClick}
                style={{ padding: "16px 38px" }}
              >
                Save
              </Button>
            </Grid>
          </Grid>
        </div>
      </Paper>
    </Grid>
  );
};
