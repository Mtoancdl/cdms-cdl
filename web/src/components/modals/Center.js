import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import OutlinedInput from "@mui/material/OutlinedInput";
import ListItemText from "@mui/material/ListItemText";
import Grid from "@mui/material/Grid";
import Checkbox from "@mui/material/Checkbox";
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

export const ModalCenter = ({ visible, onClose }) => {
  const [errorName, setErrorName] = React.useState(false);
  const [name, setName] = React.useState("");
  const isLoading = useSelector((state) => state.center.isLoadingCenter);
  const created = useSelector((state) => state.center.createdCenter);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name) setErrorName(true);
    else setErrorName(false);
    if (name) {
      setName("");
      onClose(true);
      /*store.dispatch(
        createCenter({
          name: name,
        })
      );*/
    }
  };

  React.useEffect(() => {
    if (created) {
      toast.success("Successfully added center", {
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
              Please indicate following field to create a center
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                required
                error={errorName}
                name="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
                id="input-name"
                label="Name"
                helperText="Name field is mandatory"
              />
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="select-country">Country</InputLabel>
              <Select
                labelId="select-country"
                id="select-country"
                value={0}
                name="select-country"
                label="Country"
              >
                <MenuItem value={0}>Nothing selected</MenuItem>
                <MenuItem value={1}>France</MenuItem>
                <MenuItem value={2}>Spain</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                name="city"
                value={name}
                id="input-city"
                label="City"
              />
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="select-status">Status</InputLabel>
              <Select
                labelId="select-status"
                id="select-status"
                value={0}
                name="select-status"
                label="Status"
              >
                <MenuItem value={0}>Open</MenuItem>
                <MenuItem value={1}>Frozen</MenuItem>
                <MenuItem value={2}>Closed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="demo-multiple-checkbox-label">Studies</InputLabel>
              <Select
                labelId="demo-multiple-checkbox-label"
                id="demo-multiple-checkbox"
                multiple
                value={[]}
                input={<OutlinedInput label="Sponsor(s)" />}
                MenuProps={MenuProps}
              >
                {["2020-06", "2018-26", "2021-07", "2018-22"].map(
                  (sponsor, index) => (
                    <MenuItem key={index} value={sponsor}>
                      <Checkbox />
                      <ListItemText primary={sponsor} />
                    </MenuItem>
                  )
                )}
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
