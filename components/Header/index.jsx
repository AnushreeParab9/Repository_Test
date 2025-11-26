import React, { useEffect, useRef, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Divider,
  Button,
  MenuItem,
  Popper,
  Grow,
  Paper,
  ClickAwayListener,
  MenuList,
  useMediaQuery,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { useNavigate, useLocation } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useTheme } from "@mui/material/styles";

import logo from "../../assets/climakosh_logo_cropped.png";
import { fetchContentAccessThunk, selectContentAccess } from "../../features/contentAccessSlice";
import { selectUser } from "../../features/auth/authSelectors";
import { postRequest } from "../../utils/http";
import {
  removeAuthTokenFromStorage,
  removeAuthUserFromStorage,
} from "../../utils/common";
import { logout } from "../../features/auth/authSlice";

/* ------------------------------------------------------------------
   Recursively build menu tree from functionalityAccess
------------------------------------------------------------------- */
// const buildMenuTree = (items = []) => {
//   return items
//     .filter((item) => item.permissions?.none === 0) // remove blocked items
//     .map((item) => {
//       // recursively filter children
//       const filteredSubmenu = buildMenuTree(item.submenu || []);

//       return {
//         label: item.name,
//         path: item.path || "",
//         submenu: filteredSubmenu,
//       };
//     })
//     .filter((item) => {
//       // remove parents with empty submenu (IF they have no path)
//       if (item.path) return true;       // a clickable parent stays
//       return item.submenu.length > 0;   // keep only if children exist
//     });
// };

const buildMenuTree = (items) =>
  items
    ?.filter((i) => i.permissions?.none === 0)
    ?.map((i) => ({
      label: i.name,
      path: i.path || "",
      submenu: buildMenuTree(i.submenu || []),
    })) || [];

const Header = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const anchorRefs = useRef({});
  const userMenuAnchorRef = useRef(null);

  const user = useSelector(selectUser);
  const contentAccessList = useSelector(selectContentAccess);

  const [navItems, setNavItems] = useState([]);
  const [openMenus, setOpenMenus] = useState({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);


  /* ------------------------------------------------------------------
     Fetch Menu from Thunk
  ------------------------------------------------------------------- */
  useEffect(() => {
    dispatch(fetchContentAccessThunk());
  }, []);
  useEffect(() => {
    if (!contentAccessList) return;

    const finalMenu = buildMenuTree(
      contentAccessList.functionalityAccess || []
    );

    setNavItems(finalMenu);

  }, [contentAccessList]);

  /* ------------------------------------------------------------------
     Navigation + Menu Controls
  ------------------------------------------------------------------- */
  const handleNavigate = (path) => {
    navigate(path);
    setDrawerOpen(false);
    setUserMenuOpen(false);
  };

  const handleMenuToggle = (label) => {
    setOpenMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleMenuClose = (label) => {
    setOpenMenus((prev) => ({ ...prev, [label]: false }));
  };

  const handleUserMenuToggle = () => setUserMenuOpen((prev) => !prev);
  const handleUserMenuClose = () => setUserMenuOpen(false);

  const isMenuActive = (item) => {
    if (item.path && location.pathname === item.path) return true;
    return item.submenu?.some((s) => isMenuActive(s));
  };

  /* ------------------------------------------------------------------
     LOGOUT
  ------------------------------------------------------------------- */
  const handleLogout = async () => {
    try {
      const response = await postRequest("logout");
      if (response.status === 200) {
        removeAuthUserFromStorage();
        removeAuthTokenFromStorage();
        dispatch(logout());
        navigate("/login");
      }
    } catch (err) { }
  };

  /* ------------------------------------------------------------------
      Render Recursive Desktop Dropdown
  ------------------------------------------------------------------- */
  const renderDesktopMenu = (item) => {
    const active = isMenuActive(item);

    if (item.submenu.length > 0) {
      if (!anchorRefs.current[item.label]) {
        anchorRefs.current[item.label] = React.createRef();
      }

      return (
        <Box key={item.label} sx={{ flex: 1 }}>
          <Button
            ref={anchorRefs.current[item.label]}
            color="inherit"
            disableRipple
            onClick={() => handleMenuToggle(item.label)}
            sx={{
              fontWeight: 700,
              width: "100%",
              minHeight: 64,
              px: 3,
              borderRadius: 0,
              color: active ? "#fff" : "#16698A",
              background: active ? "#16698A" : "#fff",
              "&:hover": { background: "#16698A", color: "#fff" },
            }}
          >
            {item.label}
          </Button>

          {/* Dropdown */}
          <Popper
            open={openMenus[item.label] || false}
            anchorEl={anchorRefs.current[item.label].current}
            placement="bottom-start"
            transition
            disablePortal
            style={{ zIndex: 1302 }}
          >
            {({ TransitionProps }) => (
              <Grow {...TransitionProps} style={{ transformOrigin: "left top" }}>
                <Paper>
                  <ClickAwayListener onClickAway={() => handleMenuClose(item.label)}>
                    {renderNestedMenu(item.submenu, item.label)}
                  </ClickAwayListener>
                </Paper>
              </Grow>
            )}
          </Popper>
        </Box>
      );
    }

    // No submenu
    return (
      <Box key={item.label} sx={{ flex: 1 }}>
        <Button
          color="inherit"
          disableRipple
          onClick={() => {
            handleNavigate(item.path)
          }}
          sx={{
            fontWeight: 700,
            width: "100%",
            minHeight: 64,
            px: 3,
            color: active ? "#fff" : "#16698A",
            background: active ? "#16698A" : "#fff",
            "&:hover": { background: "#16698A", color: "#fff" },
          }}
        >
          {item.label}
        </Button>
      </Box>
    );
  };

  const renderNestedMenu = (submenu, parentLabel) => {
    return (
      <MenuList sx={{ py: 1 }}>
        {submenu.map((item) => {
          const hasChildren = item.submenu && item.submenu.length > 0;

          return (
            <Box
              key={item.label}
              sx={{ position: "relative" }}
              onMouseEnter={() => hasChildren && setHoveredMenu(item.label)}
              onMouseLeave={() => hasChildren && setHoveredMenu(null)}
            >
              {/* Parent item (clickable even if submenu exists) */}
              <MenuItem
                onClick={() => handleNavigate(item.path)}
                sx={{
                  color: "#16698A",
                  px: 3,
                  py: 1.5,
                  display: "flex",
                  justifyContent: "space-between",
                  "&:hover": { background: "#16698A", color: "#fff" },
                }}
              >
                {item.label}
                {hasChildren && (
                  <ArrowDropDownIcon
                    sx={{
                      transform: "rotate(-90deg)",
                      fontSize: 20,
                    }}
                  />
                )}
              </MenuItem>

              {/* RIGHT SIDE SUBMENU (Fly-out Popper) */}
              {hasChildren && hoveredMenu === item.label && (
                <Paper
                  elevation={3}
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: "100%",
                    ml: 0.5,
                    zIndex: 2000,
                    borderRadius: 0,
                  }}
                >
                  {renderNestedMenu(item.submenu, item.label)}
                </Paper>
              )}
            </Box>
          );
        })}
      </MenuList>
    );
  };


  /* ------------------------------------------------------------------
      Mobile Drawer Recursive List
  ------------------------------------------------------------------- */
  const renderMobileMenu = (items, level = 0, indent = 2) =>
    items.map((item) => {
      const isParentLevel = level === 0; // <-- top-level parent item

      return (
        <React.Fragment key={item.label}>
          <ListItem
            button
            onClick={() => item.path && handleNavigate(item.path)}
            sx={{
              pl: indent,
              bgcolor: isParentLevel ? "#16698A" : "transparent",
              color: isParentLevel ? "#fff" : "#000",
              fontWeight: isParentLevel ? 700 : 400,
              "&:hover": {
                bgcolor: isParentLevel ? "#125572" : "#f0f0f0",
              },
            }}
          >
            <ListItemText primary={item.label} />
          </ListItem>

          {item.submenu?.length > 0 &&
            renderMobileMenu(item.submenu, level + 1, indent + 3)}
        </React.Fragment>
      );
    });


  /* ------------------------------------------------------------------
      MAIN UI
  ------------------------------------------------------------------- */
  const userMenuItems = [
    { label: "Profile", path: "/profile" },
    { label: "Change Password", path: "/change-password" },
    { label: "Logout", action: handleLogout },
  ];

  return (
    <Box sx={{ position: "relative", }}>
      <AppBar position="fixed" color="inherit" elevation={1} sx={{ height: 64 }}>
        <Toolbar sx={{ minHeight: 64 }}>
          {/* Mobile Menu Button */}
          {isMobile && (
            <IconButton color="inherit" onClick={() => setDrawerOpen(true)}>
              <MenuIcon />
            </IconButton>
          )}

          {/* Logo */}
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <img
              src={logo}
              alt="Logo"
              style={{ height: 60, width: "auto", cursor: "pointer" }}
              onClick={() => navigate("/")}
            />
          </Box>

          {/* Desktop Menu */}
          {!isMobile && (
            <Box sx={{ flex: 1, display: "flex", gap: 1 }}>
              {navItems.map((item) => renderDesktopMenu(item))}
              <Box sx={{ flex: 0.3, display: "flex", alignItems: "center" }}>
                <NotificationsIcon
                  sx={{ color: "#16698A", cursor: "pointer" }}
                  onClick={() => navigate("/notifications")}
                />
              </Box>
            </Box>
          )}

          {/* Right User Menu */}
          <Box sx={{ ml: "auto" }}>
            <Button
              ref={userMenuAnchorRef}
              endIcon={<ArrowDropDownIcon />}
              onClick={handleUserMenuToggle}
              sx={{ textTransform: "none", fontWeight: 700, color: "#000" }}
            >
              Welcome {user?.name}
            </Button>

            <Popper
              open={userMenuOpen}
              anchorEl={userMenuAnchorRef.current}
              placement="bottom-end"
              transition
            >
              {({ TransitionProps }) => (
                <Grow {...TransitionProps}>
                  <Paper>
                    <ClickAwayListener onClickAway={handleUserMenuClose}>
                      <MenuList sx={{ py: 1 }}>
                        {userMenuItems.map((opt) => (
                          <MenuItem
                            key={opt.label}
                            onClick={() => (opt.action ? opt.action() : handleNavigate(opt.path))}
                          >
                            {opt.label}
                          </MenuItem>
                        ))}
                      </MenuList>
                    </ClickAwayListener>
                  </Paper>
                </Grow>
              )}
            </Popper>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 260 }}>
          <List>
            <ListItem>
              <Box sx={{ display: "flex", justifyContent: "center", }}>
                <img
                  src={logo}
                  alt="Logo"
                  style={{ height: 50, width: "auto", cursor: "pointer" }}
                  onClick={() => navigate("/")}
                />
              </Box>
            </ListItem>
            <Divider />
            {renderMobileMenu(navItems)}
          </List>
        </Box>
      </Drawer>

      {/* Padding to avoid overlap */}
      <Box sx={{ height: 64 }} />
    </Box>
  );
};

export default Header;
