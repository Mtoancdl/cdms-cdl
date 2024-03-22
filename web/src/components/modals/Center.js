import {
  FormControl,
  TextField,
  FormHelperText,
  Button,
  Modal,
  Box,
  IconButton,
  Typography,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Grid,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import { useSelector } from "react-redux";
import * as React from "react";
import { createCenter } from "../../redux/actions/center";
import { store } from "../../store";
import countries from "i18n-iso-countries";
import { showSuccessAlert } from "../ui/AlertUtils";
import { getProtocols } from "../../services/protocolService";

countries.registerLocale(require("i18n-iso-countries/langs/en.json"));
const countryList = countries.getNames("en", { select: "official" });

export const ModalCenter = ({ visible, onClose, studyId, studyCode }) => {
  const [centerNumber, setCenterNumber] = React.useState("");
  const [city, setCity] = React.useState("");
  const [country, setCountry] = React.useState("");
  const [status, setStatus] = React.useState("active");
  const [contactFirstName, setContactFirstName] = React.useState("");
  const [contactLastName, setContactLastName] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("");
  const isLoading = useSelector((state) => state.center.isLoadingCenter);
  const created = useSelector((state) => state.center.createdCenter);
  const [errors, setErrors] = React.useState({});
  const [protocols, setProtocols] = React.useState([]);
  const [selectedProtocolId, setSelectedProtocolId] = React.useState("");

  const handleProtocolChange = (event) => {
    setSelectedProtocolId(event.target.value);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const newErrors = {};

    if (!centerNumber.trim())
      newErrors.centerNumber = "Center number is required";
    if (!city.trim()) newErrors.city = "City is required";
    if (!country.trim()) newErrors.country = "Country is required";
    if (!contactFirstName.trim())
      newErrors.contactFirstName = "Contact first name is required";
    if (!contactLastName.trim())
      newErrors.contactLastName = "Contact last name is required";
    if (!contactEmail.trim())
      newErrors.contactEmail = "Contact email is required";
    if (!contactPhone.trim())
      newErrors.contactPhone = "Contact phone is required";
    if (!selectedProtocolId)
      newErrors.selectedProtocolId = "Current applicable protocol is required";

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      store.dispatch(
        createCenter({
          centerNumber: centerNumber,
          city: city,
          country: country,
          status: status,
          contactName: `${contactFirstName} ${contactLastName}`,
          contactEmail: contactEmail,
          contactPhone: contactPhone,
          studyId: studyId,
          protocolId: selectedProtocolId,
        })
      );
    }
  };

  React.useEffect(() => {
    if (created) {
      showSuccessAlert("The center was successfully created");
      // Reset form fields
      setCenterNumber("");
      setCity("");
      setCountry("");
      setStatus("active");
      setContactFirstName("");
      setContactLastName("");
      setContactEmail("");
      setContactPhone("");
      setErrors({});
      setSelectedProtocolId("");
      onClose(true);
    }
  }, [created, onClose]);

  React.useEffect(() => {
    const fetchProtocols = async () => {
      const protocols = await getProtocols(studyId);
      console.log(protocols);
      setProtocols(protocols);
    };

    fetchProtocols();
  }, [studyId]);

  return (
    <Modal open={visible}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 4,
        }}
        component="form"
        noValidate
        onSubmit={handleSubmit}
      >
        <IconButton
          style={{
            position: "absolute",
            top: 10,
            right: 10,
          }}
          onClick={() => {
            onClose(false);
          }}
        >
          <CloseIcon></CloseIcon>
        </IconButton>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="h6" component="h2">
              Create a center
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body1" gutterBottom>
              Please indicate the following fields to create a center
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <FormControl fullWidth>
                <TextField
                  required
                  name="centerNumber"
                  value={centerNumber}
                  onChange={(event) => {
                    setCenterNumber(event.target.value);
                  }}
                  id="input-centerNumber"
                  label="Center Number"
                  type="text"
                  error={!!errors.centerNumber}
                  helperText={errors.centerNumber}
                  onKeyPress={(event) => {
                    if (!/[0-9]/.test(event.key)) {
                      event.preventDefault();
                    }
                  }}
                />
              </FormControl>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                id="input-city"
                label="City"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                error={!!errors.city}
                helperText={errors.city}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth error={!!errors.country}>
              <InputLabel id="select-country">Country</InputLabel>
              <Select
                labelId="select-country"
                id="select-country"
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                name="select-country"
                label="Country"
              >
                {Object.entries(countryList).map(([code, name]) => (
                  <MenuItem key={code} value={name}>
                    {name}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{errors.country}</FormHelperText>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                id="input-contact-first-name"
                label="Contact First Name"
                value={contactFirstName}
                onChange={(event) => setContactFirstName(event.target.value)}
                error={!!errors.contactFirstName}
                helperText={errors.contactFirstName}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                id="input-contact-last-name"
                label="Contact Last Name"
                value={contactLastName}
                onChange={(event) => setContactLastName(event.target.value)}
                error={!!errors.contactLastName}
                helperText={errors.contactLastName}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                id="input-contact-email"
                label="Contact Email"
                value={contactEmail}
                onChange={(event) => setContactEmail(event.target.value)}
                error={!!errors.contactEmail}
                helperText={errors.contactEmail}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                id="input-contact-phone"
                label="Contact Phone"
                value={contactPhone}
                onChange={(event) => setContactPhone(event.target.value)}
                error={!!errors.contactPhone}
                helperText={errors.contactPhone}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel id="select-status">Status</InputLabel>
              <Select
                labelId="select-status"
                id="select-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                name="select-status"
                label="Status"
              >
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="closed">Closed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth error={!!errors.selectedProtocolId}>
              <InputLabel id="select-protocol">Protocol</InputLabel>
              <Select
                labelId="select-protocol"
                id="select-protocol"
                value={selectedProtocolId}
                onChange={handleProtocolChange}
                name="select-protocol"
                label="Protocol"
              >
                {protocols.map((protocol) => (
                  <MenuItem key={protocol.id} value={protocol.id}>
                    {protocol.reference}
                  </MenuItem>
                ))}
              </Select>
              {errors.selectedProtocolId && (
                <FormHelperText>{errors.selectedProtocolId}</FormHelperText>
              )}
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel id="study-label">Study</InputLabel>
              <Select
                labelId="study-label"
                id="study-select"
                value={studyCode}
                input={<OutlinedInput label="Study" />}
                disabled
              >
                <MenuItem value={studyCode}>{studyCode}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isLoading}
              sx={{ mt: 3, mb: 2, padding: 2 }}
            >
              Create
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
};
