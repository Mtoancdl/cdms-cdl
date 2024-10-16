import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { useSelector } from "react-redux";
import { NoRowOverlay } from "../../table/NoRowOverlay";
import * as React from "react";
import { DataGrid } from "@mui/x-data-grid";
import Fab from "@mui/material/Fab";
import LinearProgress from "@mui/material/LinearProgress";
import AddIcon from "@mui/icons-material/Add";
import {
  getUsers,
  updateUser,
  editUser,
  deactivateUser,
} from "../../../redux/actions/user";
import { store } from "../../../store";
import { ModalUser } from "../../modals/User";
import { getStudies, getStudiesBySponsor } from "../../../redux/actions/study";
import { getCenters } from "../../../redux/actions/center";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import FormLabel from "@mui/material/FormLabel";
import { showSuccessAlert, showWarningAlert } from "../../ui/utils/AlertUtils";
import TextField from "@mui/material/TextField";
import DialogContent from "@mui/material/DialogContent";
import getUniqueOptions from "../../table/getUniqueOptions";
import CustomFilter from "../../table/CustomFilter";

const SPACING = 50;

export const ScreenUsers = (props) => {
  const users = useSelector((state) => state.user.users);
  const isLoading = useSelector((state) => state.user.isLoadingUsers);
  const [visibleCreateEdit, setVisibleCreateEdit] = React.useState(false);
  const [visibleEditDialog, setVisibleEditDialog] = React.useState(false);
  const [visibleDialog, setVisibleDialog] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState(null);
  const studies = useSelector((state) => state.study.studies);
  const centers = useSelector((state) => state.center.centers);
  const [selectedStudies, setSelectedStudies] = React.useState([]);
  const [selectedCenters, setSelectedCenters] = React.useState([]);
  const [name, setName] = React.useState("");
  const [firstname, setFirstname] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [userUpdated, setUserUpdated] = React.useState(false);
  const [selectedRows, setSelectedRows] = React.useState([]);
    const [organizationOptions, setOrganizationOptions] = React.useState([]);
  const [roleOptions, setRoleOptions] = React.useState([]);

    React.useEffect(() => {
    if (users.length > 0) {
      setOrganizationOptions(getUniqueOptions(users, 'organization'));
      setRoleOptions(getUniqueOptions(users, 'role'));
    }
  }, [users]);

  const columns = [
    {
      field: "name",
      headerName: "Name",
      flex: 1,
      renderCell: (params) => params.value.toUpperCase(),
    },
    { field: "firstname", headerName: "First name", flex: 1 },
    {
      field: "organization",
      headerName: "Organization",
      flex: 1,
      filterable: true,
      renderCell: (params) => params.value,
      filterOperators: [
        {
          label: 'Organization',
          value: 'organization',
          getApplyFilterFn: (filterItem) => {
            if (!filterItem.value) {
              return null;
            }
            return ({ value }) => value === filterItem.value;
          },
          InputComponent: (props) => (
            <CustomFilter
              {...props}
              options={organizationOptions}
            />
          ),
        },
      ],
    },
    {
      field: "role",
      headerName: "Role",
      flex: 1,
      renderCell: (params) =>
        params.value.charAt(0).toUpperCase() +
        params.value.slice(1).toLowerCase(),
      filterable: true,
      filterOperators: [
        {
          label: 'Role',
          value: 'role',
          getApplyFilterFn: (filterItem) => {
            if (!filterItem.value) {
              return null;
            }
            return ({ value }) => value === filterItem.value;
          },
          InputComponent: (props) => (
            <CustomFilter
              {...props}
              options={roleOptions}
            />
          ),
        },
      ],
    },
    { field: "email", headerName: "Mail", flex: 1.4 },
    { field: "phoneNumber", headerName: "Phone", flex: 0.8 },
    {
      field: "status",
      headerName: "Account",
      flex: 0.8,
      renderCell: (params) => {
        return params.value === "inactive" ? "deactivated" : params.value;
      },
    },
  ];

  const handleDeactivateUser = () => {
    if (selectedRows.length > 0) {
      const selectedUserNames = selectedRows
        .map((id) => {
          const user = users.find((user) => user.id === id);
          return `${user.firstname} ${user.name}`;
        })
        .join(", ");

      const alertMessage = `You are about to deactivate the account${
        selectedRows.length > 1 ? "s" : ""
      } of ${selectedUserNames}. Do you really want to proceed?`;

      showWarningAlert(alertMessage).then((result) => {
        if (result.isConfirmed) {
          const deactivationPromises = selectedRows.map((id) =>
            store.dispatch(deactivateUser(id))
          );
          Promise.all(deactivationPromises).then(() => {
            showSuccessAlert("Account deactivated successfully");
            setUserUpdated(true);
          });
        }
      });
    }
  };

  const handleCellDoubleClick = (params, event) => {
    if (params.field === "name") {
      setVisibleEditDialog(true);
      setSelectedUser(params.row);
      setName(params.row.name);
      setFirstname(params.row.firstname);
      setPhone(params.row.phoneNumber);
      setEmail(params.row.email);
    }
  };

  const onClose = () => {
    setVisibleEditDialog(false);
  };

  const handleSave = async () => {
    await store.dispatch(
      editUser(selectedUser.id, { name, firstname, phoneNumber: phone, email })
    );
    setVisibleEditDialog(false);
    setUserUpdated(true);
    showSuccessAlert("User updated successfully");
  };

  const handleStudyChange = (event, studyId) => {
    if (event.target.checked) {
      setSelectedStudies((prev) => [...prev, studyId]);
    } else {
      setSelectedStudies((prev) => prev.filter((id) => id !== studyId));
    }
  };

  const handleCenterChange = (event, centerId) => {
    if (event.target.checked) {
      setSelectedCenters((prev) => [...prev, centerId]);
    } else {
      setSelectedCenters((prev) => prev.filter((id) => id !== centerId));
    }
  };

  const handleConfirm = () => {
    let updates = {};

    if (selectedUser.role === "manager") {
      updates = { sponsorStudies: selectedStudies };
    } else if (selectedUser.role === "monitor") {
      updates = { centerMonitors: selectedCenters };
    } else if (selectedUser.organization === "CDL") {
      updates = { employeeStudies: selectedStudies };
    }

    store.dispatch(
      updateUser({
        id: selectedUser.id,
        updates,
      })
    );

    setVisibleDialog(false);
    showSuccessAlert("User updated successfully");
  };

  // Set selected studies when user is selected
  React.useEffect(() => {
    if (
      selectedUser?.organization === "Sponsor" &&
      selectedUser?.sponsorStudies
    ) {
      setSelectedStudies(selectedUser.sponsorStudies.map((study) => study.id));
    }
    if (selectedUser?.organization === "CDL" && selectedUser?.employeeStudies) {
      setSelectedStudies(selectedUser.employeeStudies.map((study) => study.id));
    }
  }, [selectedUser]);

  // Set selected centers when user is selected
  React.useEffect(() => {
    if (selectedUser?.centerMonitors) {
      setSelectedCenters(
        selectedUser.centerMonitors.map((center) => center.id)
      );
    }
  }, [selectedUser]);

  // Fetch users
  React.useEffect(() => {
    store.dispatch(getUsers());
  }, []);

  React.useEffect(() => {
    if (userUpdated) {
      store.dispatch(getUsers());
      setUserUpdated(false);
    }
  }, [userUpdated]);

  // Fetch studies and centers when dialog is opened
  React.useEffect(() => {
    if (selectedUser?.role === "manager") {
      store.dispatch(getStudiesBySponsor(selectedUser.sponsorId));
    } else if (
      selectedUser?.role === "monitor" &&
      selectedUser.centerMonitors.length > 0
    ) {
      const studyId = selectedUser.centerMonitors[0].studyId; // retrieve studyId from center
      store.dispatch(getCenters(studyId));
    } else if (
      selectedUser?.role === "employee" &&
      selectedUser.organization === "CDL"
    ) {
      store.dispatch(getStudies());
    }
  }, [visibleDialog, selectedUser]);

  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "100%", height: "90vh" }}>
          <DataGrid
            slots={{
              noRowsOverlay: NoRowOverlay,
              loadingOverlay: LinearProgress,
            }}
            rows={users}
            columns={columns}
            loading={isLoading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 50 },
              },
            }}
            rowHeight={30}
            pageSizeOptions={[50, 100]}
            checkboxSelection
            onRowSelectionModelChange={(newSelection) => {
              setSelectedRows(newSelection);
            }}
            onCellDoubleClick={(params, event) => {
              if (
                params.field === "organization" &&
                (params.value === "Sponsor" ||
                  (params.value === "CDL" && params.row.role === "employee"))
              ) {
                setVisibleDialog(true);
                setSelectedUser(params.row);
              } else if (params.field === "name") {
                handleCellDoubleClick(params, event);
              }
            }}
          />
          {selectedRows.length > 0 && (
            <Button
              variant="contained"
              color="secondary"
              size="large"
              style={{ padding: "16px 28px", margin: "16px" }}
              onClick={handleDeactivateUser}
            >
              Deactivate Accounts
            </Button>
          )}
        </div>
        <Dialog
          open={visibleEditDialog}
          onClose={onClose}
          PaperProps={{
            style: { padding: "20px" },
          }}
        >
          <DialogTitle>Edit User</DialogTitle>
          <DialogContent>
            <TextField
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="First Name"
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose} color="primary" variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleSave} color="primary" variant="contained">
              Save
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={visibleDialog}
          onClose={() => setVisibleDialog(false)}
          PaperProps={{
            style: { padding: "20px" },
          }}
        >
          <DialogTitle>
            {selectedUser?.role === "monitor"
              ? "Select centers"
              : "Select studies"}{" "}
            to assign to {selectedUser?.firstname} {selectedUser?.name}{" "}
          </DialogTitle>
          {selectedUser?.role === "manager" ||
          selectedUser?.organization === "CDL" ? (
            // Form to add studies
            <FormControl component="fieldset" fullWidth>
              <FormLabel component="legend">Studies</FormLabel>
              <FormGroup>
                {studies.map((study) => (
                  <FormControlLabel
                    key={study.id}
                    control={
                      <Checkbox
                        checked={selectedStudies.includes(study.id)}
                        onChange={(e) => handleStudyChange(e, study.id)}
                        name={study.cdlStudyCode}
                      />
                    }
                    label={study.cdlStudyCode}
                  />
                ))}
              </FormGroup>
            </FormControl>
          ) : selectedUser?.role === "monitor" ? (
            // Form to add centers
            <FormControl component="fieldset" fullWidth>
              <FormLabel component="legend">Centers</FormLabel>
              <FormGroup>
                {centers.map((center) => (
                  <FormControlLabel
                    key={center.id}
                    control={
                      <Checkbox
                        checked={selectedCenters.includes(center.id)}
                        onChange={(e) => handleCenterChange(e, center.id)}
                        name={center.centerNumber}
                      />
                    }
                    label={center.centerNumber}
                  />
                ))}
              </FormGroup>
            </FormControl>
          ) : null}
          <DialogActions>
            <Button
              onClick={() => setVisibleDialog(false)}
              color="primary"
              variant="outlined"
            >
              Cancel
            </Button>
            <Button onClick={handleConfirm} color="primary" variant="contained">
              Confirm
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
      <Fab
        color="primary"
        aria-label="add"
        onClick={() => setVisibleCreateEdit(true)}
        style={{ position: "absolute", right: SPACING, bottom: SPACING }}
      >
        <AddIcon />
      </Fab>
      <ModalUser
        visible={visibleCreateEdit}
        onClose={(refresh) => {
          setVisibleCreateEdit(false);
          if (refresh) {
            store.dispatch(getUsers());
          }
        }}
      ></ModalUser>
    </Grid>
  );
};
