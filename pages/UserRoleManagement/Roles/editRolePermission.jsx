import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  FormControlLabel,
  Checkbox,
  Paper,
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { getRequest, postRequest } from "../../../utils/http";
import AlertMessage from "../../../components/AlertMessage";
import { ALERT_DEFULT } from "../../../utils/constants";
import { useDispatch } from "react-redux";
import { fetchContentAccessThunk } from "../../../features/contentAccessSlice";

const EditRolePermission = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const dispatch = useDispatch();

  const [role, setRole] = useState({});
  const [permissions, setPermissions] = useState([]);
  const [originalPermissions, setOriginalPermissions] = useState([]);
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });

  /* -----------------------------------------------------------
     FETCH ROLE + PERMISSIONS
  ----------------------------------------------------------- */
  const fetchRole = async () => {
    try {
      const response = await getRequest(`get-role-by-id/${id}`);
      const data = response?.data?.data || {};

      setRole(data);
      setPermissions(data.functionalityAccess || []);
      setOriginalPermissions(data.functionalityAccess || []);
    } catch (error) {
      console.error("Error fetching role:", error);
    }
  };

  useEffect(() => {
    fetchRole();
  }, []);

  /* -----------------------------------------------------------
     FLATTEN MENU FOR TABLE DISPLAY (with indentation)
  ----------------------------------------------------------- */
  const flattenPermissions = (items, level = 0) => {
    let result = [];

    items.forEach((item) => {
      result.push({ ...item, level });

      if (item.submenu?.length > 0) {
        result = result.concat(flattenPermissions(item.submenu, level + 1));
      }
    });

    return result;
  };

  /* -----------------------------------------------------------
     HANDLE CHECKBOX CHANGE RECURSIVELY
  ----------------------------------------------------------- */
  const updatePermissionsRecursive = (items, key, entitlement) => {
    return items.map((item) => {
      if (item.key === key) {
        let newPerms = { ...item.permissions };

        if (entitlement === "none") {
          newPerms = { none: 1, view: 0, add: 0, delete: 0 };
        } 
        // else if (entitlement === "delete") {
        //   newPerms = { none: 0, view: 1, add: 1, delete: 1 };
        // } 
        else {
          newPerms = {
            ...newPerms,
            [entitlement]: newPerms[entitlement] ? 0 : 1,
            none: 0,
          };
        }

        return { ...item, permissions: newPerms };
      }

      if (item.submenu?.length > 0) {
        return {
          ...item,
          submenu: updatePermissionsRecursive(item.submenu, key, entitlement),
        };
      }

      return item;
    });
  };

  const handlePermissionChange = (key, entitlement) => {
    setPermissions((prev) => updatePermissionsRecursive(prev, key, entitlement));
  };

  /* -----------------------------------------------------------
     FIND CHANGES BETWEEN ORIGINAL VS NEW PERMISSIONS
  ----------------------------------------------------------- */
  const findChangedPermissions = (original, updated, changes = []) => {
    updated.forEach((u) => {
      const o = original.find((x) => x.key === u.key);
      if (!o) return;

      const op = o.permissions;
      const up = u.permissions;

      const isChanged =
        op.none !== up.none ||
        op.view !== up.view ||
        op.add !== up.add ||
        op.delete !== up.delete;

      if (isChanged) {
        changes.push({
          key: u.key,
          ...(u.path ? { path: u.path } : {}),   // include ONLY if path exists
          permissions: {
            none: up.none,
            add: up.add,
            view: up.view,
            delete: up.delete,
          }
        });
      }

      if (u.submenu?.length > 0) {
        findChangedPermissions(o.submenu, u.submenu, changes);
      }
    });

    return changes;
  };



  /* -----------------------------------------------------------
     SAVE UPDATED PERMISSIONS (ONLY CHANGED)
  ----------------------------------------------------------- */
  const savePermissions = async () => {
    const changed = findChangedPermissions(originalPermissions, permissions);

    const payload = {
      roleId: id,
      functionalityAccess: changed
    };

    try {
      const response = await postRequest(`update-role-access/${id}`, payload);
      await dispatch(fetchContentAccessThunk()).unwrap();

      if (response.status === 200) {
        setAlertMessage({
          message: "Permissions saved successfully!",
          type: "success",
        });

        resetAlertMessage("/roles");
      }
    } catch (error) {
      console.error("Error saving permissions:", error);
    }
  };



  /* -----------------------------------------------------------
     RESET ALERT
  ----------------------------------------------------------- */
  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  };

  /* -----------------------------------------------------------
     UI
  ----------------------------------------------------------- */
  return (
    <Box sx={{}}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 600, textDecoration: "underline" }}>
          Edit Role Permissions
        </Typography>

        <AlertMessage message={alertMessage.message} type={alertMessage.type} />

        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={savePermissions}
          sx={{
            background: "#16698A",
            color: "#fff",
            fontWeight: 700,
            borderRadius: 2,
            px: 3,
            py: 1,
            textTransform: "none",
            "&:hover": { background: "#125a72" },
          }}
        >
          Save
        </Button>
      </Box>

      {/* Role Name */}
      <Box
        sx={{
          mb: 3,
          display: "flex",
          gap: 2,
          alignItems: "center",
          maxWidth: 400,
        }}
      >
        <Typography sx={{ fontWeight: 700 }}>Name:</Typography>
        <TextField
          size="small"
          disabled
          fullWidth
          value={role.roleName || ""}
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "#fff",
            },
          }}
        />
      </Box>

      {/* Permissions Table */}
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 2,
        }}
      >
        <Table stickyHeader>         {/* 👈 Keep header fixed */}
          <TableHead>
            <TableRow>
              <TableCell
                sx={{ background: "#16698A", color: "#fff", fontWeight: 700 }}
              >
                Functionality
              </TableCell>

              <TableCell
                sx={{
                  background: "#16698A",
                  color: "#fff",
                  // textAlign: "center",
                  fontWeight: 700,
                }}
              >
                Entitlements
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {(() => {
              let parentIndex = 0; // counts only top-level parents
              return flattenPermissions(permissions).map((perm) => {
                const isParentLevel = perm.level === 0;
                if (isParentLevel) parentIndex += 1;

                return (
                  <TableRow
                    key={perm.key}
                    sx={{
                      background: isParentLevel ? "#afd9ebff" : "white",
                      // "&:hover": { background: "#e6f4fa" },
                    }}
                  >
                    {/* NUMBERING ONLY FOR PARENT - LABEL WITH INDENTATION */}
                    <TableCell
                      sx={{
                        pl: perm.level * 3 + 1,
                        fontWeight: isParentLevel ? 700 : 500,
                      }}
                    >
                      {isParentLevel ? `${parentIndex}.` : ""} {perm.name}
                    </TableCell>

                    {/* CHECKBOXES — ALSO INDENTED SAME AS LABEL */}
                    <TableCell>
                      <Box
                        sx={{
                          display: "flex",
                          gap: 2,
                        }}
                      >
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={perm.permissions.none === 1}
                              onChange={() => handlePermissionChange(perm.key, "none")}
                            />
                          }
                          label="None"
                        />

                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={perm.permissions.view === 1}
                              onChange={() => handlePermissionChange(perm.key, "view")}
                            />
                          }
                          label="View"
                        />

                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={perm.permissions.add === 1}
                              onChange={() => handlePermissionChange(perm.key, "add")}
                            />
                          }
                          label="Add"
                        />

                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={perm.permissions.delete === 1}
                              onChange={() => handlePermissionChange(perm.key, "delete")}
                            />
                          }
                          label="Delete"
                        />
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              });
            })()}
          </TableBody>

        </Table>
      </TableContainer>

    </Box>
  );
};

export default EditRolePermission;
