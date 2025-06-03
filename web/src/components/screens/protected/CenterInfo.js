import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import { getCenterUsers } from "../../../redux/actions/user";
import Paper from "@mui/material/Paper";
import { useSelector } from "react-redux";
import * as React from "react";
import {
  getCenter,
  updateCenter,
  deleteCenter,
} from "../../../redux/actions/center";
import { Checkbox, FormControlLabel } from "@mui/material";
import { store } from "../../../store";
import { useLocation, useNavigate } from "react-router-dom";
import { TextField, Button } from "@mui/material";
import { Box } from "@mui/system";
import { DataGrid } from "@mui/x-data-grid";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@material-ui/core/Typography";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { getProductionsByCenter } from "../../../redux/actions/production";
import {
  showErrorAlert,
  showSuccessAlert,
  showWarningAlert,
} from "../../ui/utils/AlertUtils";
import { useTranslation } from "react-i18next";
import UpdateCenterAddressDialog from "../../ui/dialogs/UpdateCenterAddressDialog";

export const ScreenCenterInfo = (props) => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const centerId = location.state?.centerId;
  // eslint-disable-next-line
  const studyId = location.state?.studyId;
  const center = useSelector((state) => state.center.center);
  const employees = useSelector((state) => state.user?.employees);
  const monitors = useSelector((state) => state.user?.monitors);
  const isLoading = useSelector((state) => state.user.isLoadingUsers);
  const protocols = center?.Protocols;
  const [centerStock, setCenterStock] = React.useState([]);
  const [status, setStatus] = React.useState(center?.status || "");
  const [officePhone, setOfficePhone] = React.useState("");
  const [phoneError, setPhoneError] = React.useState(false);
  const [contactName, setContactName] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const firstName = contactName.split(",")[1] || "";
  const lastName = contactName.split(",")[0] || "";
  const [changesMade, setChangesMade] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [hospital, setHospital] = React.useState("");
  const [street, setStreet] = React.useState("");
  const [ward, setWard] = React.useState("");
  const [building, setBuilding] = React.useState("");
  const [zipcode, setZipcode] = React.useState("");
  const [floor, setFloor] = React.useState("");
  const [city, setCity] = React.useState("");
  const [country, setCountry] = React.useState("");
  const [sampleHospital, setSampleHospital] = React.useState("");
  const [sampleWard, setSampleWard] = React.useState("");
  const [sampleBuilding, setSampleBuilding] = React.useState("");
  const [sampleStreet, setSampleStreet] = React.useState("");
  const [sampleFloor, setSampleFloor] = React.useState("");
  const [sameAsKitAddress, setSameAsKitAddress] = React.useState(false);

  const columns = [
    { field: "name", headerName: t("name"), flex: 1 },
    { field: "firstname", headerName: t("firstname"), flex: 1 },
    { field: "email", headerName: t("email"), flex: 1 },
    { field: "phoneNumber", headerName: t("phone"), flex: 1 },
  ];

  React.useEffect(() => {
    setHospital(center?.hospital || "");
    setWard(center?.ward || "");
    setBuilding(center?.building || "");
    setStreet(center?.street || "");
    setFloor(center?.floor || "");
    setZipcode(center?.zipcode || "");
    setCity(center?.city || "");
    setCountry(center?.country || "");
    setSampleHospital(center?.sampleHospital || "");
    setSampleWard(center?.sampleWard || "");
    setSampleBuilding(center?.sampleBuilding || "");
    setSampleStreet(center?.sampleStreet || "");
  }, [center]);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSaveAddress = async () => {
    const updatedCenter = {
      hospital: hospital,
      ward: ward,
      building: building,
      street: street,
      floor: floor,
      zipcode: zipcode,
      city: city,
      country: country,
      sampleHospital: sampleHospital,
      sampleWard: sampleWard,
      sampleBuilding: sampleBuilding,
      sampleStreet: sampleStreet,
      sampleFloor: sampleFloor,
    };
    await store.dispatch(updateCenter(centerId, updatedCenter));

    setOpen(false);
    showSuccessAlert(t("changesSaved"));
  };

  const formatAddress = (center) => {
    if (!center) return "";

    return [
      center.hospital,
      center.ward,
      center.building,
      center.street,
      center.floor,
      center.zipcode,
      center.city,
      center.country,
    ]
      .filter(Boolean)
      .join(", ");
  };

  const handleOfficePhoneChange = (e) => {
    const phoneRegex = /^(\+|00)?\d{1,3}[- ]?(\d{1,14}|\d{1,14}( \d{1,14})*)$/;
    const isValidPhone = phoneRegex.test(e.target.value);

    setOfficePhone(e.target.value);
    setPhoneError(!isValidPhone);

    if (isValidPhone) {
      setChangesMade(true);
    }
  };

  const saveChanges = () => {
    const updatedCenter = {
      ...center,
      officePhone: officePhone,
      status: status,
      contactName: contactName,
      contactPhone: contactPhone,
      contactEmail: contactEmail,
    };
    store.dispatch(updateCenter(centerId, updatedCenter));
    setChangesMade(false);
    showSuccessAlert(t("changesSaved"));
  };

  const clearChanges = () => {
    // Reset the state variables to their initial values
    setStatus(center?.status || "");
    setOfficePhone(center?.officePhone || "");
    setContactName(center?.contactName || "");
    setContactPhone(center?.contactPhone || "");
    setContactEmail(center?.contactEmail || "");
    setChangesMade(false);
  };

  const handleDeleteCenter = async () => {
    try {
      const result = await showWarningAlert(
        "Do you really want to delete this center? This action is irreversible."
      );
      if (result.isConfirmed) {
        await store.dispatch(deleteCenter(centerId));
        showSuccessAlert("Center deleted successfully");
        navigate("/centers");
      }
    } catch (error) {
      console.error(error);
      showErrorAlert("Failed to delete center");
    }
  };

  // get productions (if stock is empty center can be deleted)
  React.useEffect(() => {
    const fetchProductions = async () => {
      const productions = await store.dispatch(
        getProductionsByCenter(centerId)
      );
      setCenterStock(productions);
    };

    fetchProductions();
  }, [centerId]);

  React.useEffect(() => {
    store.dispatch(getCenter(centerId));
    store.dispatch(getCenterUsers(centerId));
  }, [centerId]);

  React.useEffect(() => {
    setStatus(center?.status || "");
    setOfficePhone(center?.officePhone || "");
    setContactName(center?.contactName || "");
    setContactPhone(center?.contactPhone || "");
    setContactEmail(center?.contactEmail || "");
  }, [center]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "auto",
        }}
      >
        <div style={{ width: "100%" }}>
          <Box m={4}>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField
                  label={t("centerNumber")}
                  value={center?.centerNumber || ""}
                  InputProps={{
                    readOnly: true,
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth>
                  <InputLabel id="status-label">{t("status")}</InputLabel>
                  <Select
                    labelId="status-label"
                    label="Status"
                    value={status}
                    onChange={(event) => {
                      setStatus(event.target.value);
                      setChangesMade(true);
                    }}
                  >
                    <MenuItem value={"active"}>{t("active")}</MenuItem>
                    <MenuItem value={"closed"}>{t("closed")}</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label={t("officePhone")}
                  value={officePhone}
                  onChange={handleOfficePhoneChange}
                  error={phoneError}
                  helperText={phoneError ? t("invalidPhoneNumber") : ""}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
            </Grid>
          </Box>
          {(!center?.hospital || !center?.street || !center?.zipcode) && (
            <Box
              m={4}
              style={{
                backgroundColor: "#fcf8e3",
                padding: "15px",
                borderRadius: "4px",
              }}
            >
              <Typography
                variant="body1"
                align="center"
                style={{ color: "#8a6d3b" }}
              >
                {t("fullAddressMissing")}
              </Typography>
            </Box>
          )}
          <Box m={4}>
            <TextField
              label={t("kitOrderAddress")}
              value={formatAddress(center)}
              onDoubleClick={handleClickOpen}
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />
            <UpdateCenterAddressDialog
              open={open}
              handleClose={handleClose}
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
              city={city}
              setCity={setCity}
              country={country}
              setCountry={setCountry}
              handleSaveAddress={handleSaveAddress}
            />
          </Box>

          <Box m={4}>
            <Grid container spacing={2}>
              <Grid item xs={3}>
                <TextField
                  label={t("contactFirstName")}
                  value={firstName}
                  onChange={(e) => {
                    setContactName(`${lastName}, ${e.target.value.trim()}`);
                    setChangesMade(true);
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label={t("contactLastName")}
                  value={lastName}
                  onChange={(e) => {
                    setContactName(
                      `${e.target.value.toUpperCase()},${firstName}`
                    );
                    setChangesMade(true);
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label={t("contactPhone")}
                  value={contactPhone}
                  onChange={(e) => {
                    setContactPhone(e.target.value);
                    setChangesMade(true);
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label={t("contactEmail")}
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    setChangesMade(true);
                  }}
                  inputProps={{
                    style: { textAlign: "center" },
                  }}
                  fullWidth
                />
              </Grid>
            </Grid>
          </Box>

          <Box m={4}>
            <FormControl>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={sameAsKitAddress}
                    onChange={async (e) => {
                      const isChecked = e.target.checked;
                      setSameAsKitAddress(isChecked);

                      if (isChecked) {
                        // Copy kit order address to sample address
                        setSampleHospital(hospital);
                        setSampleWard(ward);
                        setSampleBuilding(building);
                        setSampleStreet(street);
                        setSampleFloor(floor);

                        // Trigger backend update
                        const updatedCenter = {
                          ...center,
                          sampleHospital: hospital,
                          sampleWard: ward,
                          sampleBuilding: building,
                          sampleStreet: street,
                          sampleFloor: floor,
                        };

                        try {
                          await store.dispatch(
                            updateCenter(centerId, updatedCenter)
                          );
                          showSuccessAlert(t("changesSaved"));
                        } catch (error) {
                          console.error(error);
                          showErrorAlert(t("failedToUpdateSampleAddress"));
                        }
                      } else {
                      }
                    }}
                  />
                }
                label={t("sameAsKitOrderAddress")}
              />
            </FormControl>
            <TextField
              label={t("sampleAddress")}
              value={formatAddress({
                hospital: sampleHospital,
                ward: sampleWard,
                building: sampleBuilding,
                street: sampleStreet,
                floor: sampleFloor,
                zipcode: zipcode,
                city: city,
                country: country,
              })}
              onDoubleClick={() => {
                if (!sameAsKitAddress) {
                  handleClickOpen();
                }
              }}
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />
            <UpdateCenterAddressDialog
              open={open}
              handleClose={handleClose}
              hospital={sameAsKitAddress ? hospital : sampleHospital}
              setHospital={setSampleHospital}
              ward={sameAsKitAddress ? ward : sampleWard}
              setWard={setSampleWard}
              building={sameAsKitAddress ? building : sampleBuilding}
              setBuilding={setSampleBuilding}
              street={sameAsKitAddress ? street : sampleStreet}
              setStreet={setSampleStreet}
              floor={sameAsKitAddress ? floor : sampleFloor}
              setFloor={setSampleFloor}
              zipcode={zipcode}
              setZipcode={setZipcode}
              city={city}
              setCity={setCity}
              country={country}
              setCountry={setCountry}
              handleSaveAddress={handleSaveAddress}
            />
          </Box>

          {changesMade && (
            <Box m={4}>
              <div style={{ display: "flex", justifyContent: "space-around" }}>
                <Button
                  variant="contained"
                  color="primary"
                  style={{ padding: "16px 8px", flex: 0.3, margin: "4px " }}
                  onClick={clearChanges}
                >
                  {t("cancelChanges")}
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  style={{ padding: "16px 8px", flex: 0.3, margin: "4px" }}
                  onClick={saveChanges}
                >
                  {t("updateStatus")}
                </Button>
              </div>
            </Box>
          )}
          <Box mx={4} mt={8}>
            <TextField
              value={t("centerEmployees").toUpperCase()}
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />
            {employees && employees?.length > 0 ? (
              <DataGrid
                disableRowSelectionOnClick
                slots={{
                  noRowsOverlay: NoRowOverlay,
                  loadingOverlay: LinearProgress,
                }}
                rows={employees}
                columns={columns}
                loading={isLoading}
                initialState={{
                  pagination: {
                    paginationModel: { page: 0, pageSize: 10 },
                  },
                }}
                pageSizeOptions={[10, 20]}
                checkboxSelection
                hideFooter
                rowHeight={40}
              />
            ) : (
              <div style={{ display: "flex", justifyContent: "center" }}>
                {t("noEmployees")}
              </div>
            )}
          </Box>

          <Box m={4}>
            <TextField
              value={t("monitors").toUpperCase()}
              InputProps={{
                readOnly: true,
              }}
              inputProps={{
                style: { textAlign: "center" },
              }}
              fullWidth
            />
            {monitors && monitors?.length > 0 ? (
              <DataGrid
                disableRowSelectionOnClick
                slots={{
                  noRowsOverlay: NoRowOverlay,
                  loadingOverlay: LinearProgress,
                }}
                rows={monitors}
                columns={columns}
                loading={isLoading}
                initialState={{
                  pagination: {
                    paginationModel: { page: 0, pageSize: 10 },
                  },
                }}
                pageSizeOptions={[10, 20]}
                checkboxSelection
                hideFooter
                rowHeight={40}
              />
            ) : (
              <div style={{ display: "flex", justifyContent: "center" }}>
                {t("noMonitors")}
              </div>
            )}
          </Box>
          <Box m={4}>
            {protocols && protocols?.length > 0 ? (
              <DataGrid
                disableRowSelectionOnClick
                slots={{
                  noRowsOverlay: NoRowOverlay,
                  loadingOverlay: LinearProgress,
                }}
                rows={protocols}
                columns={[
                  {
                    field: "reference",
                    headerName: t("currentProtocols").toUpperCase(),
                    flex: 1,
                    headerAlign: "center",
                    align: "center",
                    sortable: false,
                    disableColumnMenu: true,
                  },
                ]}
                rowHeight={40}
                loading={isLoading}
                pageSizeOptions={[10, 20]}
                hideFooter
              />
            ) : (
              <div style={{ display: "flex", justifyContent: "center" }}>
                {t("initialProtocolMessage")}
              </div>
            )}
          </Box>
        </div>
        {employees?.length === 0 && centerStock?.length === 0 ? (
          <Button
            variant="contained"
            color="secondary"
            style={{ padding: "16px", margin: "16px" }}
            onClick={handleDeleteCenter}
          >
            {t("deleteCenter")}
          </Button>
        ) : null}
      </Paper>
    </Grid>
  );
};
