import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import FormGroup from "@mui/material/FormGroup";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import TextField from "@mui/material/TextField";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import Button from "@mui/material/Button";
import dayjs from "dayjs";
import CloseIcon from "@mui/icons-material/Close";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";

import * as React from "react";

export const CreateEditProduction = ({ visible, openClose }) => {
  const [age, setAge] = React.useState("");
  const [value, setValue] = React.useState(null);
  const handleChange = (event) => {
    setAge(event.target.value);
  };
  const handleSubmit = (event) => {
    console.log("handle Submit");
    event.preventDefault();
    //navigate("/protected/dashboard");
    const data = new FormData(event.currentTarget);
    console.log(data.get("datefield"));
    console.log(data.get("timefield"));
    console.log(data.get("textfield"));
    console.log(data.get("radiofield"));
    console.log(data.get("checkboxfield"));
    console.log(data.get("selectfield"));
  };
  return (
    <Modal
      open={visible}
      onClose={() => {
        openClose(false);
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 400,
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
            openClose(false);
          }}
        >
          <CloseIcon></CloseIcon>
        </IconButton>

        <Typography id="modal-modal-title" variant="h6" component="h2">
          Title Modal
        </Typography>

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker label="Date" name="datefield" />
          <TimePicker
            value={value}
            name="timefield"
            label="Time"
            onChange={setValue}
            referenceDate={dayjs("2022-04-17")}
          />
        </LocalizationProvider>

        <TextField
          required
          name="textfield"
          id="outlined-required"
          label="Name"
        />
        <RadioGroup
          row
          aria-labelledby="demo-row-radio-buttons-group-label"
          name="radiofield"
        >
          <FormControlLabel value="female" control={<Radio />} label="Female" />
          <FormControlLabel value="male" control={<Radio />} label="Male" />
          <FormControlLabel value="other" control={<Radio />} label="Other" />
        </RadioGroup>
        <FormGroup>
          <FormControlLabel
            required
            name="checkboxfield"
            control={<Checkbox />}
            label="Required"
          />
        </FormGroup>
        <FormControl fullWidth>
          <InputLabel id="demo-simple-select-label">Age</InputLabel>
          <Select
            labelId="demo-simple-select-label"
            id="demo-simple-select"
            value={age}
            name="selectfield"
            label="Age"
            onChange={handleChange}
          >
            <MenuItem value={10}>Ten</MenuItem>
            <MenuItem value={20}>Twenty</MenuItem>
            <MenuItem value={30}>Thirty</MenuItem>
          </Select>
        </FormControl>
        <Button
          type="submit"
          fullWidth
          variant="contained"
          sx={{ mt: 3, mb: 2 }}
        >
          Sign In
        </Button>
      </Box>
    </Modal>
  );
};
