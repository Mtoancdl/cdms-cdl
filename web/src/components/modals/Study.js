import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useSelector } from "react-redux";
import { createStudy } from "../../redux/actions/study";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import { store } from "../../store";
import { toast } from "react-toastify";
import Grid from "@mui/material/Grid";
import Checkbox from "@mui/material/Checkbox";
import OutlinedInput from "@mui/material/OutlinedInput";
import ListItemText from "@mui/material/ListItemText";

import * as React from "react";

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};
export const ModalStudy = ({ visible, onClose }) => {
  const [errorName, setErrorName] = React.useState(false);
  const [name, setName] = React.useState("");
  const isLoading = useSelector((state) => state.study.isLoadingStudy);
  const created = useSelector((state) => state.study.createdStudy);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name) setErrorName(true);
    else setErrorName(false);
    if (name) {
      setName("");
      onClose(true);
      store.dispatch(
        createStudy({
          name: name,
        })
      );
    }
  };

  React.useEffect(() => {
    if (created) {
      toast.success("Successfully added study", {
        position: "bottom-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "colored",
      });
    }
  }, [created]);

  return (
    <Modal open={visible}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          flexGrow: 1,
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
              Create a study
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body1" gutterBottom>
              Please indicate following field to create a study
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                required
                error={errorName}
                name="input-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
                id="outlined-required"
                label="Name"
                helperText="Name field is mandatory"
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                required
                name="input-ref-sponsor"
                id="outlined-required"
                label="Ref. sponsor"
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                required
                name="input-ref-cdl"
                id="outlined-required"
                label="Ref. CDL"
              />
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="select-kit">Status of the study</InputLabel>
              <Select
                labelId="select-kit"
                id="select-kit"
                value={0}
                name="selectfield"
                label="Status of the study"
                onChange={(item) => {
                  console.log(item.target.value);
                  console.log("changed");
                }}
              >
                <MenuItem value={0}>Frozen</MenuItem>
                <MenuItem value={1}>On going</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="select-sponsor">Sponsor</InputLabel>
              <Select
                labelId="select-sponsor"
                id="select-sponsor"
                value={null}
                name="select-sponsor"
                label="Sponsor"
                onChange={(item) => {
                  console.log(item.target.value);
                  console.log("changed");
                }}
              >
                <MenuItem value={0}>Select sponsor</MenuItem>
                <MenuItem value={1}>Servier</MenuItem>
                <MenuItem value={2}>IRIS</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="demo-multiple-checkbox-label">Centers</InputLabel>
              <Select
                labelId="demo-multiple-checkbox-label"
                id="demo-multiple-checkbox"
                multiple
                value={[]}
                input={<OutlinedInput label="Center(s)" />}
                MenuProps={MenuProps}
              >
                {["Center 1", "Center 2", "Center 3"].map((center, index) => (
                  <MenuItem key={index} value={center}>
                    <Checkbox />
                    <ListItemText primary={center} />
                  </MenuItem>
                ))}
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
