import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import FormHelperText from "@mui/material/FormHelperText";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useSelector } from "react-redux";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import OutlinedInput from "@mui/material/OutlinedInput";
import Grid from "@mui/material/Grid";
import * as React from "react";
import { createCenter } from "../../redux/actions/center";
import { store } from "../../store";
import Swal from "sweetalert2";
import countries from "i18n-iso-countries";

countries.registerLocale(require("i18n-iso-countries/langs/en.json"));

const countryList = countries.getNames("en", { select: "official" });

export const ModalCenter = ({ visible, onClose, studyId, studyCode }) => {
  const [centerNumber, setCenterNumber] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [city, setCity] = React.useState("");
  const [country, setCountry] = React.useState("");
  const [status, setStatus] = React.useState("active");
  const [contactName, setContactName] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("");
  const [officePhone, setOfficePhone] = React.useState("");
  const isLoading = useSelector((state) => state.center.isLoadingCenter);
  const created = useSelector((state) => state.center.createdCenter);
  const [errors, setErrors] = React.useState({});

  const handleSubmit = (event) => {
    event.preventDefault();
    
    const newErrors = {};

    if (!centerNumber.trim())
      newErrors.centerNumber = "Center number is required";
    if (!address.trim()) newErrors.address = "Address is required";
    if (!city.trim()) newErrors.city = "City is required";
    if (!country.trim()) newErrors.country = "Country is required";
    if (!contactName.trim()) newErrors.contactName = "Contact name is required";
    if (!contactEmail.trim())
      newErrors.contactEmail = "Contact email is required";
    if (!contactPhone.trim())
      newErrors.contactPhone = "Contact phone is required";

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      store.dispatch(
        createCenter({
          centerNumber: centerNumber,
          address: address,
          city: city,
          country: country,
          status: status,
          contactName: contactName,
          contactEmail: contactEmail,
          contactPhone: contactPhone,
          officePhone: officePhone,
          studyId: studyId,
        })
        );onClose(true);
    }
  };

  React.useEffect(() => {
    if (created) {
      Swal.fire({
        title: "Success!",
        text: "The center was successfully created",
        icon: "success",
        timer: 2000,
        timerProgressBar: true,
        confirmButtonColor: "#1e3179",
      });

       // Reset form fields
    setCenterNumber("");
    setAddress("");
    setCity("");
    setCountry("");
    setStatus("active");
    setContactName("");
    setContactEmail("");
    setContactPhone("");
    setOfficePhone("");
    setErrors({});
    }
  }, [created]);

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
                  error={!!errors.centerNumber}
                  helperText={errors.centerNumber}
                />
              </FormControl>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                id="input-address"
                label="Address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                error={!!errors.address}
                helperText={errors.address}
              />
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
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                id="input-office-phone"
                label="Office Phone"
                value={officePhone}
                onChange={(event) => setOfficePhone(event.target.value)}
                error={!!errors.officePhone}
                helperText={errors.officePhone}
              />
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                id="input-contact-name"
                label="Investigator Name"
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
                error={!!errors.contactName}
                helperText={errors.contactName}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                id="input-contact-email"
                label="Investigator Email"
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
                label="Investigator Phone"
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
                <MenuItem value="frozen">Frozen</MenuItem>
                <MenuItem value="closed">Closed</MenuItem>
              </Select>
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
              sx={{ mt: 3, mb: 2 }}
            >
              Create
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
};
