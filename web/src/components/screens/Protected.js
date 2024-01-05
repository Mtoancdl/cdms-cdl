import * as React from "react";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import LogoutIcon from "@mui/icons-material/Logout";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import UsersIcon from "@mui/icons-material/People";
import ProductionsIcon from "@mui/icons-material/Biotech";
import StudiesIcon from "@mui/icons-material/QueryStats";
import KitsIcon from "@mui/icons-material/Science";
import OrdersIcon from "@mui/icons-material/Euro";
import CentersIcon from "@mui/icons-material/Store";
import SponsorsIcon from "@mui/icons-material/Apartment";
import { Copyright } from "../Copyright";
import { store } from "../../store";
import { logoutAction } from "../../redux/actions/root";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useLocation, Outlet, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import CircularProgress from "@mui/material/CircularProgress";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Drawer } from "../ui/Drawer";
import AppBarComponent from "../ui/AppBar";
import renderTitle from "./Title";
import { getCenterData } from "../../redux/actions/center";

export const Protected = ({ children }) => {
  const [, setStudySelected] = React.useState(false);
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const adminUser = user.role === "admin" ;
  const cdlUser = user.organization === "CDL";
  const sponsorUser = user.organization === "Sponsor";
  const centerUser = user.organization === "Center";
  const center = useSelector((state) => state.center.center);
  const [open, setOpen] = React.useState(true);
  const location = useLocation();
  const studyName = centerUser ? center?.Study?.sponsorStudyCode : location.state?.studyName;
  const studyId = location.state?.studyId;
  const centerNumber = centerUser ? center?.centerNumber : location.state?.centerNumber;
  const centerId = centerUser ? user.centerId : location.state?.centerId;
  console.log("center", center);

  const showTitle = renderTitle(location, studyName, centerNumber, centerUser, centerId);

  React.useEffect(() => {
    if (centerUser) {
      store.dispatch(getCenterData(user.centerId));
    }
  }, [centerUser, user.centerId]);

  const toggleDrawer = () => {
    setOpen(!open);
  };

  if (!user) <CircularProgress />;
  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBarComponent
        open={open}
        toggleDrawer={toggleDrawer}
        showTitle={showTitle}
        user={user}
      />
      {!user ? (
        <CircularProgress></CircularProgress>
      ) : (
        <Drawer variant="permanent" open={open}>
          <Toolbar
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              px: [1],
            }}
          >
            <IconButton onClick={toggleDrawer}>
              <ChevronLeftIcon />
            </IconButton>
          </Toolbar>
          <List>
            {/* LIST OF STUDIES */}
            {/* IF A STUDY IS SELECTED, STUDY NAME IS DISPLAYED AND ARROW TO GO BACK INSTEAD*/}
            {(studyName && !centerUser) ? (
              <ListItemButton
                selected={location.pathname === "/studies"}
                onClick={() => {
                  navigate("/studies");
                  setStudySelected(false);
                }}
              >
                <Box sx={{ p: 2, display: "flex", alignItems: "center" }}>
                  <IconButton
                    edge="start"
                    color="inherit"
                    aria-label="go back"
                    sx={{
                      backgroundColor: "darkblue",
                      color: "white",
                      borderRadius: "50%",
                      mr: 2,
                      "&:hover": {
                        backgroundColor: "dodgerblue",
                      },
                    }}
                  >
                    <ArrowBackIcon />
                  </IconButton>

                  <Typography variant="h6"> {studyName} </Typography>
                </Box>
              </ListItemButton>
            ) : (
              (cdlUser || sponsorUser) && (
                <ListItemButton
                  selected={location.pathname === "/"}
                  onClick={() => {
                    navigate("/studies");
                    setStudySelected(true);
                  }}
                >
                  <ListItemIcon>
                    <StudiesIcon />
                  </ListItemIcon>
                  <ListItemText primary="Studies" />
                </ListItemButton>
              )
            )}
            {/* CENTERS TAB OR IF CENTER SELECTED, CENTER NUMBER AND GO BACK ARROW */}
            {(centerNumber && !centerUser) ? (
              <ListItemButton
                onClick={() => {
                  navigate(`/centers`, { state: { studyId, studyName } });
                }}
              >
                <Box sx={{ p: 2, display: "flex", alignItems: "center" }}>
                  <IconButton
                    edge="start"
                    color="inherit"
                    aria-label="go back"
                    sx={{
                      backgroundColor: "darkblue",
                      color: "white",
                      borderRadius: "50%",
                      mr: 2,
                      "&:hover": {
                        backgroundColor: "dodgerblue",
                      },
                    }}
                  >
                    <ArrowBackIcon />
                  </IconButton>

                  <Typography variant="h6"> Center {centerNumber} </Typography>
                </Box>
              </ListItemButton>
            ) : null}

            {studyName && !centerNumber && (adminUser || sponsorUser) && (
              <ListItemButton
                selected={location.pathname === "/centers"}
                onClick={() => {
                  navigate(`/centers`, { state: { studyId, studyName } });
                }}
                sx={{ paddingLeft: 4 }}
              >
                <ListItemIcon>
                  <CentersIcon />
                </ListItemIcon>
                <ListItemText primary="Centers" />
              </ListItemButton>
            )}
            <Divider />
            {(studyName || centerUser) && (
              <>
                <ListItemButton
                  selected={location.pathname === "/materials"}
                  onClick={() => {
                    navigate("/materials", {
                      state: { studyId, studyName, centerNumber, centerId },
                    });
                  }}
                  sx={{ paddingLeft: 4 }}
                >
                  <ListItemIcon>
                    <KitsIcon />
                  </ListItemIcon>
                  <ListItemText primary="Material List" />
                </ListItemButton>
                <Divider />
              </>
            )}

            {(studyName || centerUser) && (
              <>
                <ListItemButton
                  selected={location.pathname === "/productions"}
                  onClick={() => {
                    navigate("/productions", {
                      state: { studyId, studyName, centerNumber, centerId },
                    });
                  }}
                  sx={{ paddingLeft: 4 }}
                >
                  <ListItemIcon>
                    <ProductionsIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={(centerUser || location.state?.centerId ) ? "Stock" : "Productions"}
                  />
                </ListItemButton>

                <Divider />

                <ListItemButton
                  selected={location.pathname === "/orders/"}
                  onClick={() => {
                    navigate("/orders/", {
                      state: { centerNumber, studyName, studyId, centerId },
                    });
                  }}
                  sx={{ paddingLeft: 4 }}
                >
                  <ListItemIcon>
                    <OrdersIcon />
                  </ListItemIcon>
                  <ListItemText primary="Orders" />
                </ListItemButton>

                {adminUser && centerNumber && (
                  <>
                    <Divider />
                    <ListItemButton
                      // TODO: create a center profile page
                      selected={location.pathname === "/profile"}
                      onClick={() => {
                        navigate(`/profile`, {
                          state: { centerNumber, studyName, studyId, centerId },
                        });
                      }}
                      sx={{ paddingLeft: 4 }}
                    >
                      <ListItemIcon>
                        <CentersIcon />
                      </ListItemIcon>
                      <ListItemText primary="Profile" />
                    </ListItemButton>
                  </>
                )}
                <Divider />
              </>
            )}

            {adminUser && (
              <>
                <ListItemButton
                  selected={location.pathname === "/sponsors"}
                  onClick={() => {
                    navigate("/sponsors");
                    setStudySelected(false);
                  }}
                >
                  <ListItemIcon>
                    <SponsorsIcon />
                  </ListItemIcon>
                  <ListItemText primary="Sponsors" />
                </ListItemButton>
                <Divider />
                <ListItemButton
                  selected={location.pathname === "/users"}
                  onClick={() => {
                    navigate("/users");
                    setStudySelected(false);
                  }}
                >
                  <ListItemIcon>
                    <UsersIcon />
                  </ListItemIcon>
                  <ListItemText primary="Users" />
                </ListItemButton>
                <Divider />
              </>
            )}
            {adminUser && (
              <ListItemButton
                selected={location.pathname === "/orders"}
                onClick={() => {
                  navigate("/orders");
                }}
              >
                <ListItemIcon>
                  <OrdersIcon />
                </ListItemIcon>
                <ListItemText primary="Orders" />
              </ListItemButton>
            )}
            <Divider />
            <ListItemButton
              onClick={() => {
                navigate("/");
                store.dispatch(logoutAction());
              }}
            >
              <ListItemIcon>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </List>
        </Drawer>
      )}
      <Box
        component="main"
        sx={{
          backgroundColor: (theme) =>
            theme.palette.mode === "light"
              ? theme.palette.grey[100]
              : theme.palette.grey[900],
          flexGrow: 1,
          height: "100vh",
          overflow: "auto",
        }}
      >
        <Toolbar />
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
          <Grid container spacing={3}>
            <Outlet />
          </Grid>
          <Copyright sx={{ pt: 4 }} />
        </Container>
      </Box>
      <ToastContainer />
    </Box>
  );
};
