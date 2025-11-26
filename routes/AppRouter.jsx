import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router";

import ProtectedRoute from "./ProtectedRoutes";
import NotFound from "../components/NotFound";
import { Box, Skeleton } from "@mui/material";
import AddPowerDataIEX from "../pages/ReportDataById/AddPowerDataIEX";
import InstalledCapacity from "../pages/InstalledCapacity";
import InstalledCapacitySources from "../pages/InstalledCapacity/InstalledCapacitySources";
import AddInstalledCapacity from "../pages/InstalledCapacity/AddInstalledCapacity";
import DataACS from "../pages/DataACS";
import AddDataACS from "../pages/DataACS/AddDataACS";
import EditDataACS from "../pages/DataACS/EditDataACS";
import EditInstalledCapacity from "../pages/InstalledCapacity/EditInstalledCapacity";
import DataEfficiency from "../pages/DataEfficiency";
import AddDataEfficiency from "../pages/DataEfficiency/AddDataEfficiency";
import EditDataEfficiency from "../pages/DataEfficiency/EditDataEfficiency";
import DataATC from "../pages/DataATC";
import AddDataATC from "../pages/DataATC/AddDataATC";
import EditDataATC from "../pages/DataATC/EditDataATC";

const ProtectedLayout = lazy(() => import("../layouts/ProtectedLayout"));

const Login = lazy(() => import("../pages/Login/Login"));
const SourceManagement = lazy(() => import("../pages/SourceManagement"));
const Notification = lazy(() => import("../pages/Notification/index"))
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/ResetPassword"));
const Dashboard = lazy(() => import("../pages/Dashboard/Dashboard"));

const Users = lazy(() => import("../pages/UserRoleManagement/Users"));
const Profile = lazy(() => import("../pages/Profile"));
const ChangePassword = lazy(() => import("../pages/ChangePassword"));
const AddUser = lazy(() => import("../pages/UserRoleManagement/Users/addUser"));
const EditUser = lazy(() => import("../pages/UserRoleManagement/Users/editUser"));

const Banners = lazy(() => import("../pages/BannerManagement"));
const AddBanner = lazy(() => import("../pages/BannerManagement/addBanner"));
const EditBanner = lazy(() => import("../pages/BannerManagement/editBanner"));
const Sectors = lazy(() => import("../pages/SectorManagement"));
const EditSector = lazy(() => import("../pages/SectorManagement/editSector"));
const AddSector = lazy(() => import("../pages/SectorManagement/addSector"));
const TagLineManagement = lazy(() => import("../pages/TagLineManagement"));
const AddTagline = lazy(() => import("../pages/TagLineManagement/addTagline"));
const EditTagline = lazy(() => import("../pages/TagLineManagement/editTagline"));

const Subscribers = lazy(() =>
  import("../pages/UserRoleManagement/Subscribers")
);
const EditSubscriber = lazy(() => import("../pages/UserRoleManagement/Subscribers/editSubscriber"));
const PaymentHistory = lazy(() => import("../pages/UserRoleManagement/Subscribers/paymentHistory"));
const UsersList = lazy(() => import("../pages/UserRoleManagement/Subscribers/usersList"));
const EditClientUser = lazy(() => import("../pages/UserRoleManagement/Subscribers/editUser"));
const AddClientUser = lazy(() => import("../pages/UserRoleManagement/Subscribers/addClientUser"));

const Roles = lazy(() => import("../pages/UserRoleManagement/Roles"));
const AddRole = lazy(() => import("../pages/UserRoleManagement/Roles/addRole"));
const EditRolePermission = lazy(() =>
  import("../pages/UserRoleManagement/Roles/editRolePermission")
);

const NewsSubscription = lazy(() =>
  import("../pages/UserRoleManagement/NewsletterSubscription")
);

const Repositories = lazy(() => import("../pages/Repositories/index"));
const EditRepository = lazy(() =>
  import("../pages/Repositories/editRepository")
);
const AddRepository = lazy(() =>
  import("../pages/Repositories/addRepository")
);
const Events = lazy(() => import("../pages/EventManagement/index"));
const AddEvent = lazy(() => import("../pages/EventManagement/addEvent"));
const EditEvent = lazy(() => import("../pages/EventManagement/editEvent"));

const News = lazy(() => import("../pages/NewsManagement/index"));
const CreateNews = lazy(() => import("../pages/NewsManagement/createNews"));
const EditNews = lazy(() => import("../pages/NewsManagement/editNews"));

const ConfigMgmt = lazy(() => import("../pages/ConfigManagement/index"));
const ReportDataById = lazy(() => import("../pages/ReportDataById/index"));
const AddPowerDataVidyut = lazy(() => import("../pages/ReportDataById/AddPowerDataVidyut"));

// You can create a custom loading component if needed
const Loading = () =>
  <Box sx={{ width: 'screen', }} >
    <Box sx={{
      p: 2, display: 'flex', justifyContent: 'space-around', height: '8dvh', gap: 10,
    }}>
      <Skeleton variant="rounded" sx={{ width: '100%', height: '100%' }} />
      <Skeleton variant="rounded" sx={{ width: '100%', height: '100%' }} />
      <Skeleton variant="rounded" sx={{ width: '100%', height: '100%' }} />
      <Skeleton variant="rounded" sx={{ width: '100%', height: '100%' }} />
    </Box>
    <Box sx={{ p: 2, backgroundColor: '#f5f5f5ff', height: '92dvh', marginY: 'auto' }}>
      <Box sx={{ borderRadius: 2, bgcolor: 'white', height: '95%', p: 2 }}>
        Loading ... Please wait
      </Box>
    </Box>
  </Box>;

const AppRouter = () => (
  <Suspense fallback={<Loading />}>
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:id" element={<ResetPassword />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<Users />} />
          <Route path="/users/create" element={<AddUser />} />
          <Route path="/users/:id" element={<EditUser />} />
          <Route path="/subscribers" element={<Subscribers />} />
          <Route path="/subscribers/:id" element={<EditSubscriber />} />
          <Route path="/payment-history/:id" element={<PaymentHistory />} />
          <Route path="/users-list/:id" element={<UsersList />} />
          <Route path="/editClientUser/:id" element={<EditClientUser />} />
          <Route path="/addClientUser/:id" element={<AddClientUser />} />
          <Route path="/roles" element={<Roles />} />
          <Route path="/roles/create" element={<AddRole />} />
          <Route path="/roles/:id" element={<EditRolePermission />} />
          <Route path="/newsSubs" element={<NewsSubscription />} />
          <Route path="/repositories" element={<Repositories />} />
          <Route path="/repositories/:id" element={<EditRepository />} />
          <Route path="/repositories/create" element={<AddRepository />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/banners" element={<Banners />} />
          <Route path="/banners/create" element={<AddBanner />} />
          <Route path="/banners/:id" element={<EditBanner />} />
          <Route path="/sectors" element={<Sectors />} />
          <Route path="/sectors/create" element={<AddSector />} />
          <Route path="/sectors/:id" element={<EditSector />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/create" element={<AddEvent />} />
          <Route path="/events/:id" element={<EditEvent />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/create" element={<CreateNews />} />
          <Route path="/news/:id" element={<EditNews />} />
          <Route path="/taglines" element={<TagLineManagement />} />
          <Route path="/taglines/create" element={<AddTagline />} />
          <Route path="/taglines/:id" element={<EditTagline />} />
          <Route path="/configMgmt" element={<ConfigMgmt />} />
          <Route path="/crawlrptr/:name" element={<ReportDataById />} />
          <Route path="/powerData/vidyut/create" element={<AddPowerDataVidyut />} />
          <Route path="/powerData/iex/create" element={<AddPowerDataIEX />} />
          <Route path="/masters/sources" element={<SourceManagement />} />
          <Route path="/notifications" element={<Notification />} />
          <Route path="/installed-capacity" element={<InstalledCapacity />} />
          <Route path="/masters/installed-sources" element={<InstalledCapacitySources />} />
          <Route path="/installed-capacity/create" element={<AddInstalledCapacity />} />
          <Route path="/installed-capacity/edit/:id" element={<EditInstalledCapacity />} />
          <Route path="/distribution-acs" element={<DataACS />} />
          <Route path="/distribution-acs/create" element={<AddDataACS />} />
          <Route path="/distribution-acs/edit/:id" element={<EditDataACS />} />
          <Route path="/distribution-efficiency" element={<DataEfficiency />} />
          <Route path="/distribution-efficiency/create" element={<AddDataEfficiency />} />
          <Route path="/distribution-efficiency/edit/:id" element={<EditDataEfficiency />} />
          <Route path="/distribution-atc" element={<DataATC />} />
          <Route path="/distribution-atc/create" element={<AddDataATC />} />
          <Route path="/distribution-atc/edit/:id" element={<EditDataATC />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);

export default AppRouter;



