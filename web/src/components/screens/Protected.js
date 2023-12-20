import * as React from "react";
import { styled } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import MuiDrawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import { useNavigate } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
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
import NotificationsIcon from "@mui/icons-material/Notifications";
import Badge from "@mui/material/Badge";
import { useLocation, Outlet } from "react-router-dom";
import Avatar from "@mui/material/Avatar";
import { deepPurple } from "@mui/material/colors";
import Stack from "@mui/material/Stack";
import { SearchInput } from "../Search";
import { useSelector } from "react-redux";
import CircularProgress from "@mui/material/CircularProgress";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const drawerWidth = 240;

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

// TODO: Move this to a separate file
const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  "& .MuiDrawer-paper": {
    position: "relative",
    whiteSpace: "nowrap",
    width: drawerWidth,
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
    boxSizing: "border-box",
    ...(!open && {
      overflowX: "hidden",
      transition: theme.transitions.create("width", {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
      }),
      width: theme.spacing(7),
      [theme.breakpoints.up("sm")]: {
        width: theme.spacing(9),
      },
    }),
  },
}));

export const Protected = ({ children }) => {
  const [studySelected, setStudySelected] = React.useState(false);
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const [open, setOpen] = React.useState(true);
  const location = useLocation();
  const studyName = location.state?.studyName;
  const studyId = location.state?.studyId;
  console.log('studyName:', studyName);
  console.log('studyId:', studyId);
  
  const toggleDrawer = () => {
    setOpen(!open);
  };
  // Title of the page
  const showTitle = () => {
    switch (location.pathname) {
      case "/":
        return "Studies";
      case "/centers":
        return "Centers";
      case "/users":
        return "Users";
      case "/studies":
        return "Studies";
      case "/materials":
        return "Materials";
      case "/orders":
        return "Orders";
      case "/productions":
        return "Productions";
        case "/sponsors":
        return "Sponsors";
      default:
        return null;
    }
  };

  // React.useEffect(() => {
  //   if (user) console.log(user);
  // }, [user]);
  if (!user) <CircularProgress />;
  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar position="absolute" open={open}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="open drawer"
            onClick={toggleDrawer}
            sx={{
              marginRight: "36px",
              ...(open && { display: "none" }),
            }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            component="h1"
            variant="h6"
            color="inherit"
            noWrap
            sx={{ flexGrow: 1 }}
          >
            {showTitle()}
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <SearchInput></SearchInput>
          <Box sx={{ flexGrow: 1 }} />
          <Stack direction="row" spacing={2}>
            <IconButton
              size="large"
              aria-label="show 2 new notifications"
              color="inherit"
            >
              <Badge badgeContent={2} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
            {user && (
              <Avatar sx={{ bgcolor: deepPurple[500] }}>
                {user.surname.charAt(0).toUpperCase() +
                  user.name.charAt(0).toUpperCase()}
              </Avatar>
            )}
          </Stack>
        </Toolbar>
      </AppBar>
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
          <Divider />
          <List>

            {/* LIST OF STUDIES */}
            {/* IF A STUDY IS SELECTED, STUDY NAME IS DISPLAYED AND ARROW TO GO BACK INSTEAD*/}
          {studyName ? (
   <ListItemButton
   onClick={() => {
     navigate('/studies');
     setStudySelected(false);
   }}
 >
   <Box sx={{ p: 2, display: 'flex', alignItems: 'center' }}>
     <IconButton
       edge="start"
       color="inherit"
       aria-label="go back"
     >
       <ArrowBackIcon />
     </IconButton>
     <Typography variant="h6">{studyName}</Typography>
   </Box>
 </ListItemButton>
) : (
  user.organization === 'admin'||[3, 2].includes(user.id) && (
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
<Divider />
            {/* CENTERS, MATERIALS AND PRODUCTIONS */}
            {/* WILL ONLY BE DISPLAYED WHEN INSIDE A STUDY */}
            {/* VIEW FOR CDL AND SPONSORS ONLY*/}
            {studyName && [3, 2].includes(user.id) && (
              <ListItemButton
              selected={location.pathname === "/centers"}
              onClick={() => {
                navigate(`/centers/`, { state: { studyId, studyName }});
              }}
              >
                <ListItemIcon>
                  <CentersIcon />
                </ListItemIcon>
                <ListItemText primary="Centers" />
              </ListItemButton>
            )}
            {(user.organization === 'center' || (studyName && user.organization === 'admin')) || (studyName && [3, 2].includes(user.id)) && (
              <ListItemButton
              selected={location.pathname === "/materials"}
              onClick={() => {
                navigate("/materials", { state: { studyId, studyName }});
              }}
              >
                <ListItemIcon>
                  <KitsIcon />
                </ListItemIcon>
                <ListItemText primary="Materials" />
              </ListItemButton>
            )}
            {studyName && [3, 2].includes(user.id) && (
              <ListItemButton
              selected={location.pathname === "/productions"}
              onClick={() => {
                navigate("/productions", { state: { studyId, studyName }});
              }}
              >
                <ListItemIcon>
                  <ProductionsIcon />
                </ListItemIcon>
                <ListItemText primary="Productions" />
              </ListItemButton>
            )}
            <Divider />
            {user.id === 3 && (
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
            )}
            <Divider />
            {user.id === 3 && (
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
            )}
            <Divider />
            {[3, 1].includes(user.id) && (
              <ListItemButton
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
