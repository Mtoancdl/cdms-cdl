import React from "react";
import {
  Modal,
  Box,
  Grid,
  FormControl,
  TextField,
  Button,
  IconButton,
} from "@mui/material";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import FormHelperText from "@mui/material/FormHelperText";
import CloseIcon from "@mui/icons-material/Close";
import Typography from "@mui/material/Typography";
import { useSelector } from "react-redux";
import { store } from "../../store";
import { showSuccessAlert } from "../ui/AlertUtils";
import { createUser } from "../../redux/actions/user";
import { getStudies } from "../../redux/actions/study";
import { getCenters } from "../../redux/actions/center";
import { getSponsors } from "../../redux/actions/sponsor";

export const ModalUser = ({ visible, onClose }) => {
  const [name, setName] = React.useState("");
  const [firstname, setFirstname] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState("");
  const [organization, setOrganization] = React.useState("");
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const studies = useSelector((state) => state.study.studies);
  const centers = useSelector((state) => state.center.centers);
  const sponsors = useSelector((state) => state.sponsor.sponsors);
  const [centerId, setCenterId] = React.useState("");
  const [studyId, setStudyId] = React.useState("");
  const [sponsorId, setSponsorId] = React.useState("");
  const [errors, setErrors] = React.useState({});
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [confirmPasswordTouched, setConfirmPasswordTouched] = React.useState(false);
  const isLoading = useSelector((state) => state.user.isLoadingUser);

  const handleSubmit = async (event) => {
    event.preventDefault();
    console.log('button clicked');
    const newErrors = {};

    if (!name.trim()) newErrors.name = "Name is required";
    if (!firstname.trim()) newErrors.firstname = "First name is required";
    if (!email.trim()) newErrors.email = "Email is required";
    if (!password.trim()) newErrors.password = "Password is required";
    if (!role.trim()) newErrors.role = "Role is required";
    if (!organization.trim())
      newErrors.organization = "Organization is required";
    if (!phoneNumber.trim()) newErrors.phoneNumber = "Phone number is required";
    // if (!centerNumber.trim()) newErrors.centerId = "Center Number is required";
    // if (!sponsorId.trim()) newErrors.sponsorId = "Sponsor ID is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      const created = await store.dispatch(
        createUser({
          name: name,
          firstname: firstname,
          email: email,
          password: password,
          role: role,
          organization: organization,
          phoneNumber: phoneNumber,
          centerId: centerId === '' ? null : centerId,
          sponsorId: sponsorId === '' ? null : sponsorId,
        })
      );
      if (created) {
        showSuccessAlert("The user was successfully created");
        // Reset form fields
        setName("");
        setFirstname("");
        setEmail("");
        setPassword("");
        setRole("");
        setOrganization("");
        setPhoneNumber("");
        setSponsorId("");
      }
      onClose(true);
    }
  };

  // Fetch all studies
  React.useEffect(() => {
    store.dispatch(getStudies());
  }, []);

  React.useEffect(() => {
    if (studyId) {
      store.dispatch(getCenters(studyId));
    } 
  } , [studyId]);

  React.useEffect(() => {
    if (organization === 'Sponsor') {
      store.dispatch(getSponsors());
    }
  }, []);

  return (
    <Modal open={visible}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 800,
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
              Create a new user
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                required
                name="input-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
                id="input-name"
                label="Name"
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                required
                name="input-firstname"
                value={firstname}
                onChange={(event) => {
                  setFirstname(event.target.value);
                }}
                id="input-firstname"
                label="First Name"
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                required
                name="input-email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
                id="input-email"
                label="Email"
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                required
                name="input-phoneNumber"
                value={phoneNumber}
                onChange={(event) => {
                  setPhoneNumber(event.target.value);
                }}
                id="input-phoneNumber"
                label="Phone Number"
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                autoComplete="new-password"
                required
                name="input-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
                id="input-password"
                label="Password"
                type="password"
              />
            </FormControl>
          </Grid>

          <Grid item xs={6}>
            <FormControl fullWidth error={password !== confirmPassword && confirmPasswordTouched}>
              <TextField
                required
                name="confirm-password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                }}
                onBlur={() => {
                  setConfirmPasswordTouched(true);
                }}
                id="confirm-password"
                label="Confirm Password"
                type="password"
              />
              {password !== confirmPassword && confirmPasswordTouched && (
                <FormHelperText style={{ color: 'red' }}>
                  Passwords do not match
                </FormHelperText>
              )}
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel id="organization-select-label">Organization</InputLabel>
              <Select
                required
                name="input-organization"
                value={organization}
                onChange={(event) => {
                  setOrganization(event.target.value);
                  setRole('');
                  setCenterId('');
                  setSponsorId('');
                }}
                id="input-organization"
                label="Organization"
              >
                <MenuItem value="CDL">CDL</MenuItem>
                <MenuItem value="Sponsor">Sponsor</MenuItem>
                <MenuItem value="Center">Center</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
          <FormControl fullWidth>
            <InputLabel id="role-select-label">Role</InputLabel>
            <Select
              required
              name="input-role"
              value={role}
              onChange={(event) => {
                setRole(event.target.value);
              }}
              id="input-role"
              label="Role"
            >
              {organization === 'CDL' ? [
                <MenuItem key="admin" value="admin">Admin</MenuItem>,
                <MenuItem key="technician" value="technician">Technician</MenuItem>
              ] : organization === 'Center' ? [
                <MenuItem key="manager" value="manager">Manager</MenuItem>,
                <MenuItem key="employee" value="employee">Employee</MenuItem>
              ] : [
                <MenuItem key="manager" value="manager">Manager</MenuItem>,
                <MenuItem key="monitor" value="monitor">Monitor</MenuItem>
              ]}
            </Select>
          </FormControl>
          </Grid>
          {organization === 'Center' && (
            <>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel id="study-select-label">Study</InputLabel>
                <Select
                  required
                  name="input-studyId"
                  value={studyId}
                  onChange={(event) => {
                    const selectedStudy = studies.find(study => study.id === event.target.value);
                    setStudyId(selectedStudy.id);
                    setCenterId('');
                  }}
                  id="input-studyId"
                  label="Study"
                >
                  {studies.map((study) => (
                    <MenuItem key={study.id} value={study.id}>
                      {study.cdlStudyCode}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel id="center-select-label">Center Number</InputLabel>
                  <Select
                    required
                    name="input-centerId"
                    value={centerId}
                    onChange={(event) => {
                      const selectedCenter = centers.find(center => center.id === event.target.value);
                      setCenterId(selectedCenter.id);
                    }}
                    id="input-centerId"
                    label="Center Number"
                  >
                    {centers.map((center) => (
                      <MenuItem key={center.id} value={center.id}>
                        {center.centerNumber}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
            </Grid>
            </>
          )}
          {organization === 'Sponsor' && (
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel id="sponsor-select-label">Sponsor</InputLabel>
                <Select
                  required
                  name="input-sponsorId"
                  value={sponsorId}
                  onChange={(event) => {
                    setSponsorId(event.target.value);
                  }}
                  id="input-sponsorId"
                  label="Sponsor"
                >
                  {sponsors.map((sponsor) => (
                    <MenuItem key={sponsor.id} value={sponsor.id}>
                      {sponsor.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}
          <Grid item xs={12}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleSubmit}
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
