import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  FaUserShield,
  FaUserMd,
  FaUserNurse,
  FaUsers,
  FaChild,
  FaCalendarCheck,
  FaShoppingCart,
  FaUserCheck,
  FaUserTimes,
  FaClock,
  FaExclamationCircle,
  FaDatabase,
  FaTags,
  FaBoxOpen,
  FaRobot,
  FaCreditCard,
  FaFileInvoice,
  FaBookOpen,
  FaComments,
  FaHeart,
  FaBuilding,
  FaStore,
  FaCommentsDollar,
  FaBell,
  FaPercent,
  FaBullhorn,
  FaChartLine,
  FaFileAlt,
  FaLifeRing,
  FaHistory,
  FaUserCog,
  FaKey,
  FaCog,
  FaPlus,
  FaArrowRight,
  FaSyncAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaMoneyBillWave,
  FaBrain,
  FaClipboardCheck,
  FaTimesCircle,
  FaExchangeAlt,
  FaShieldAlt,
  FaSearch,
  FaChartBar,
  FaChartPie,
  FaNewspaper,
  FaVideo,
  FaGraduationCap,
  FaCalendarAlt,
  FaLanguage,
  FaQuestionCircle,
  FaMapMarkerAlt,
  FaGift,
  FaEye,
  FaEnvelope,
  FaPhone,
  FaTimes,
} from "react-icons/fa";

import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUrl";

import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";

import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Parent Management inside Admin Dashboard
  const [parents, setParents] = useState([]);
  const [parentsLoading, setParentsLoading] = useState(false);
  const [parentSearch, setParentSearch] = useState("");
  const [parentStatusFilter, setParentStatusFilter] = useState("all");
  const [selectedParentModal, setSelectedParentModal] = useState(null);
  const [parentModalLoading, setParentModalLoading] = useState(false);
  const [parentActionLoading, setParentActionLoading] = useState(false);

  // =====================================================
  // LOAD ADMIN DASHBOARD
  // =====================================================

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const token = localStorage.getItem("ccb_token");

        const storedUser = localStorage.getItem("ccb_user");

        // -----------------------------------------------
        // CHECK LOGIN
        // -----------------------------------------------

        if (!token || !storedUser) {
          navigate("/login");
          return;
        }

        const user = JSON.parse(storedUser);

        // -----------------------------------------------
        // CHECK ADMIN ROLE
        // -----------------------------------------------

        if (user.role !== "admin") {
          setError(
            "You do not have permission to access the Admin Dashboard."
          );
          return;
        }

        // -----------------------------------------------
        // ADMIN API
        // -----------------------------------------------

        const response = await api.get("/admin/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.data.success) {
          setError(
            response.data.message ||
            "Unable to load admin dashboard."
          );
          return;
        }

        setDashboard(response.data.data);

        // Load parents directly for dashboard
        try {
          setParentsLoading(true);
          const parentsRes = await api.get("/admin/parents", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (parentsRes.data?.success && Array.isArray(parentsRes.data.parents)) {
            setParents(parentsRes.data.parents);
          }
        } catch (parentErr) {
          console.error("Failed to load parents for dashboard:", parentErr);
        } finally {
          setParentsLoading(false);
        }
      } catch (error) {
        console.error(
          "ADMIN DASHBOARD ERROR:",
          error
        );

        if (error.response?.status === 401) {
          localStorage.removeItem("ccb_token");

          localStorage.removeItem("ccb_user");

          navigate("/login");
          return;
        }

        if (error.response?.status === 403) {
          setError("Admin access required.");
          return;
        }

        setError(
          error.response?.data?.message ||
          "Unable to connect to the admin server."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  // =====================================================
  // REFRESH DASHBOARD
  // =====================================================

  const handleRefresh = async () => {
    try {
      setRefreshing(true);

      const token = localStorage.getItem("ccb_token");

      if (!token) {
        navigate("/login");
        return;
      }

      const [dashRes, parentRes] = await Promise.allSettled([
        api.get("/admin/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        api.get("/admin/parents", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      if (dashRes.status === "fulfilled" && dashRes.value.data.success) {
        setDashboard(dashRes.value.data.data);
      }

      if (parentRes.status === "fulfilled" && parentRes.value.data.success && Array.isArray(parentRes.value.data.parents)) {
        setParents(parentRes.value.data.parents);
      }
    } catch (error) {
      console.error(
        "ADMIN DASHBOARD REFRESH ERROR:",
        error
      );
    } finally {
      setRefreshing(false);
    }
  };

  // =====================================================
  // PARENT MODAL & ACTION HANDLERS
  // =====================================================

  const handleOpenParentModal = async (parentId) => {
    try {
      setParentModalLoading(true);
      const token = localStorage.getItem("ccb_token");
      const res = await api.get(`/admin/parents/${parentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success && res.data.parent) {
        setSelectedParentModal(res.data);
      } else {
        const fallback = parents.find((p) => (p._id || p.id) === parentId);
        setSelectedParentModal({ parent: fallback, children: [] });
      }
    } catch {
      const fallback = parents.find((p) => (p._id || p.id) === parentId);
      setSelectedParentModal({ parent: fallback, children: [] });
    } finally {
      setParentModalLoading(false);
    }
  };

  const handleToggleParentStatus = async (parent) => {
    const parentId = parent._id || parent.id;
    const newStatus = parent.isActive !== false ? "inactive" : "active";
    try {
      setParentActionLoading(true);
      const token = localStorage.getItem("ccb_token");
      await api.patch(
        `/admin/parents/${parentId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setParents((prev) =>
        prev.map((p) =>
          (p._id || p.id) === parentId ? { ...p, isActive: newStatus === "active" } : p
        )
      );
      if (
        selectedParentModal?.parent &&
        (selectedParentModal.parent._id || selectedParentModal.parent.id) === parentId
      ) {
        setSelectedParentModal((prev) => ({
          ...prev,
          parent: { ...prev.parent, isActive: newStatus === "active" },
        }));
      }
    } catch (err) {
      console.error("Failed to toggle parent status:", err);
    } finally {
      setParentActionLoading(false);
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("ccb_token");

    localStorage.removeItem("ccb_user");

    navigate("/login");
  };

  // =====================================================
  // SAFE DASHBOARD VALUES
  // =====================================================

  const users = dashboard?.users || {};
  const children = dashboard?.children || {};
  const appointments = dashboard?.appointments || {};
  const orders = dashboard?.orders || {};
  const verification = dashboard?.verification || {};
  const products = dashboard?.products || {};
  const revenue = dashboard?.revenue || {};
  const donations = dashboard?.donations || {};
  const community = dashboard?.community || {};
  const ai = dashboard?.ai || {};
  const content = dashboard?.content || {};
  const support = dashboard?.support || {};
  const inventory = dashboard?.inventory || {};

  // =====================================================
  // CALCULATED VALUES
  // =====================================================

  const totalUsers = Number(users.total || 0);

  const totalProfessionals =
    Number(users.therapists || 0) +
    Number(users.doctors || 0);

  const totalOrders = Number(orders.total || 0);

  const totalAppointments = Number(
    appointments.total || 0
  );

  const publishedProducts = Number(
    products.published || 0
  );

  const pendingProducts = Number(
    products.pending ||
    products.pendingApproval ||
    0
  );

  const lowStockProducts = Number(
    products.lowStock ||
    inventory.lowStock ||
    0
  );

  const pendingVerifications = Number(
    verification.pending || 0
  );

  const totalRevenue = Number(
    revenue.total ||
    revenue.monthly ||
    0
  );

  const totalDonations = Number(
    donations.total || 0
  );

  // =====================================================
  // ANALYTICS DATA
  // =====================================================

  const analyticsData = useMemo(
    () => ({
      users: Number(
        dashboard?.analytics?.users ||
        users.total ||
        0
      ),

      revenue: Number(
        dashboard?.analytics?.revenue ||
        revenue.total ||
        0
      ),

      products: Number(
        dashboard?.analytics?.products ||
        products.total ||
        0
      ),

      appointments: Number(
        dashboard?.analytics?.appointments ||
        appointments.total ||
        0
      ),

      therapists: Number(
        dashboard?.analytics?.therapists ||
        users.therapists ||
        0
      ),

      doctors: Number(
        dashboard?.analytics?.doctors ||
        users.doctors ||
        0
      ),
    }),
    [dashboard, users, revenue, products, appointments]
  );

  const analyticsMaximum = Math.max(
    analyticsData.users,
    analyticsData.products,
    analyticsData.appointments,
    analyticsData.therapists,
    analyticsData.doctors,
    1
  );

  const filteredParents = useMemo(() => {
    return parents.filter((p) => {
      const q = parentSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.email && p.email.toLowerCase().includes(q)) ||
        (p.phone && p.phone.toLowerCase().includes(q)) ||
        (p._id && String(p._id).toLowerCase().includes(q));

      const matchesStatus =
        parentStatusFilter === "all" ||
        (parentStatusFilter === "active" && p.isActive !== false) ||
        (parentStatusFilter === "suspended" && p.isActive === false);

      return matchesSearch && matchesStatus;
    });
  }, [parents, parentSearch, parentStatusFilter]);

  // =====================================================
  // ADMIN MODULES
  // =====================================================

  const adminModules = [
    {
      title: "User Management",
      description:
        "Manage parents, professionals and admin accounts.",
      icon: <FaUsers />,
      path: "/admin/users",
    },
    {
      title: "Parent Management",
      description:
        "View parent accounts, children, orders and activities.",
      icon: <FaUsers />,
      path: "/admin/parents",
    },
    {
      title: "Child Profiles",
      description:
        "Manage child profiles and development information.",
      icon: <FaChild />,
      path: "/admin/children",
    },
    {
      title: "Professionals",
      description:
        "Manage therapists and doctors.",
      icon: <FaUserMd />,
      path: "/admin/professionals",
    },
    {
      title: "Verification",
      description:
        "Review professional verification applications.",
      icon: <FaUserCheck />,
      path: "/admin/verification",
    },
    {
      title: "Categories",
      description:
        "Manage therapy and product categories.",
      icon: <FaTags />,
      path: "/admin/categories",
    },
    {
      title: "Products",
      description:
        "Manage products, pricing, stock and publishing.",
      icon: <FaBoxOpen />,
      path: "/admin/products",
    },
    {
      title: "AI Product Import",
      description:
        "Find and review AI-suggested products.",
      icon: <FaRobot />,
      path: "/admin/ai-products",
    },
    {
      title: "Inventory",
      description:
        "Monitor product stock and inventory.",
      icon: <FaDatabase />,
      path: "/admin/inventory",
    },
    {
      title: "Orders",
      description:
        "Manage marketplace orders and fulfillment.",
      icon: <FaShoppingCart />,
      path: "/admin/orders",
    },
    {
      title: "Payments",
      description:
        "Monitor payment records and payment status.",
      icon: <FaCreditCard />,
      path: "/admin/payments",
    },
    {
      title: "Invoices",
      description:
        "View and manage customer invoices.",
      icon: <FaFileInvoice />,
      path: "/admin/invoices",
    },
    {
      title: "Appointments",
      description:
        "Manage all therapist and doctor appointments.",
      icon: <FaCalendarCheck />,
      path: "/admin/appointments",
    },
    {
      title: "Learning Center",
      description:
        "Manage articles, videos, guides and webinars.",
      icon: <FaBookOpen />,
      path: "/admin/learning",
    },
    {
      title: "Community",
      description:
        "Moderate posts, comments and reports.",
      icon: <FaComments />,
      path: "/admin/community",
    },
    {
      title: "Donations",
      description:
        "Manage donations and support campaigns.",
      icon: <FaHeart />,
      path: "/admin/donations",
    },
    {
      title: "NGOs",
      description:
        "Manage NGO registrations and verification.",
      icon: <FaBuilding />,
      path: "/admin/ngos",
    },
    {
      title: "Used Marketplace",
      description:
        "Manage used, rental and donated products.",
      icon: <FaStore />,
      path: "/admin/used-marketplace",
    },
    {
      title: "Reviews",
      description:
        "Moderate product and professional reviews.",
      icon: <FaCommentsDollar />,
      path: "/admin/reviews",
    },
    {
      title: "Notifications",
      description:
        "Manage in-app, email and push notifications.",
      icon: <FaBell />,
      path: "/admin/notifications",
    },
    {
      title: "Coupons & Offers",
      description:
        "Create discounts, coupons and promotional offers.",
      icon: <FaPercent />,
      path: "/admin/coupons",
    },
    {
      title: "Banners",
      description:
        "Manage homepage banners and promotions.",
      icon: <FaBullhorn />,
      path: "/admin/banners",
    },
    {
      title: "Analytics",
      description:
        "View complete CareBridge platform analytics.",
      icon: <FaChartLine />,
      path: "/admin/analytics",
    },
    {
      title: "Reports",
      description:
        "Generate and export platform reports.",
      icon: <FaFileAlt />,
      path: "/admin/reports",
    },
    {
      title: "Support",
      description:
        "Manage complaints and support tickets.",
      icon: <FaLifeRing />,
      path: "/admin/support",
    },
    {
      title: "Audit Logs",
      description:
        "Track important administrative activities.",
      icon: <FaHistory />,
      path: "/admin/audit-logs",
    },
    {
      title: "Admin Users",
      description:
        "Manage administrators and access roles.",
      icon: <FaUserCog />,
      path: "/admin/admin-users",
    },
    {
      title: "Permissions",
      description:
        "Control administrator module permissions.",
      icon: <FaKey />,
      path: "/admin/permissions",
    },
    {
      title: "Settings",
      description:
        "Configure CareBridge platform settings.",
      icon: <FaCog />,
      path: "/admin/settings",
    },
  ];

  // =====================================================
  // QUICK ACTIONS
  // =====================================================

  const quickActions = [
    {
      title: "Add Product",
      icon: <FaPlus />,
      path: "/admin/products/add",
    },
    {
      title: "Review AI Products",
      icon: <FaRobot />,
      path: "/admin/ai-products",
    },
    {
      title: "Verify Therapist",
      icon: <FaUserCheck />,
      path: "/admin/verification",
    },
    {
      title: "Verify Doctor",
      icon: <FaUserMd />,
      path: "/admin/verification",
    },
    {
      title: "View Orders",
      icon: <FaShoppingCart />,
      path: "/admin/orders",
    },
    {
      title: "View Reports",
      icon: <FaFileAlt />,
      path: "/admin/reports",
    },
    {
      title: "Manage Content",
      icon: <FaBookOpen />,
      path: "/admin/learning",
    },
    {
      title: "View Analytics",
      icon: <FaChartBar />,
      path: "/admin/analytics",
    },
  ];

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="admin-loading-page">
        <div className="admin-loader"></div>

        <h2>
          Loading Admin Dashboard...
        </h2>

        <p>
          Please wait while we load your
          admin information.
        </p>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="admin-error-page">
        <div className="admin-error-card">
          <FaExclamationCircle />

          <h2>
            Access Error
          </h2>

          <p>
            {error}
          </p>

          <button
            onClick={() =>
              navigate("/login")
            }
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  // =====================================================
  // DASHBOARD
  // =====================================================

  return (
    <div className="admin-dashboard">

      {/* ===============================================
          SIDEBAR
      ================================================ */}

      {/* ===============================================
    SIDEBAR
================================================ */}

      <AdminSidebar />

      {/* ===============================================
          MAIN CONTENT
      ================================================ */}

      <main className="admin-main">

        {/* HEADER */}

        <header className="admin-header">

          <div>

            <h1>
              Admin Dashboard
            </h1>

            <p>
              Welcome to the CareBridge AI
              administration panel.
            </p>

          </div>

          <div className="admin-header-right">

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="admin-refresh-btn"
              title="Refresh dashboard"
            >
              <FaSyncAlt
                className={
                  refreshing
                    ? "admin-refresh-icon spinning"
                    : "admin-refresh-icon"
                }
              />

              <span>
                {refreshing
                  ? "Refreshing..."
                  : "Refresh"}
              </span>
            </button>

            <div className="admin-profile">

              <div className="admin-profile-icon">
                <FaUserShield />
              </div>

              <div>

                <strong>
                  Administrator
                </strong>

                <span>
                  Admin
                </span>

              </div>

            </div>

          </div>

        </header>

        {/* ===============================================
            QUICK ACTIONS
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                Quick Actions
              </h2>

              <p>
                Frequently used administration actions
              </p>

            </div>

          </div>

          <div className="admin-stat-grid">

            {quickActions.map(
              (action) => (
                <Link
                  key={action.title}
                  to={action.path}
                  className="admin-stat-card admin-quick-action"
                >

                  <div className="stat-icon">
                    {action.icon}
                  </div>

                  <div className="stat-content">

                    <span>
                      Quick Action
                    </span>

                    <strong>
                      {action.title}
                    </strong>

                  </div>

                  <FaArrowRight />

                </Link>
              )
            )}

          </div>

        </section>

        {/* ===============================================
            USER STATISTICS
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                User Overview
              </h2>

              <p>
                Registered users on CareBridge AI
              </p>

            </div>

          </div>

          <div className="admin-stat-grid">

            {/* TOTAL USERS */}

            <div
              className="admin-stat-card"
              onClick={() => navigate("/admin/users")}
              style={{ cursor: "pointer" }}
              title="Click to view User Management"
            >

              <div className="stat-icon users">
                <FaUsers />
              </div>

              <div className="stat-content">

                <span>
                  Total Users
                </span>

                <strong>
                  {dashboard?.users?.total ?? 0}
                </strong>

              </div>

            </div>

            {/* PARENTS */}

            <div
              className="admin-stat-card clickable-card"
              onClick={() => {
                const el = document.getElementById("admin-parents-section");
                if (el) {
                  el.scrollIntoView({ behavior: "smooth" });
                }
              }}
              style={{ cursor: "pointer" }}
              title="Click to view Parent Management below"
            >

              <div className="stat-icon parents">
                <FaUsers />
              </div>

              <div className="stat-content">

                <span>
                  Parents
                </span>

                <strong>
                  {dashboard?.users?.parents ?? 0}
                </strong>

              </div>

            </div>

            {/* THERAPISTS */}

            <div
              className="admin-stat-card"
              onClick={() => navigate("/admin/professionals")}
              style={{ cursor: "pointer" }}
              title="Click to view Therapists"
            >

              <div className="stat-icon therapists">
                <FaUserNurse />
              </div>

              <div className="stat-content">

                <span>
                  Therapists
                </span>

                <strong>
                  {dashboard?.users?.therapists ?? 0}
                </strong>

              </div>

            </div>

            {/* DOCTORS */}

            <div
              className="admin-stat-card"
              onClick={() => navigate("/admin/professionals")}
              style={{ cursor: "pointer" }}
              title="Click to view Doctors"
            >

              <div className="stat-icon doctors">
                <FaUserMd />
              </div>

              <div className="stat-content">

                <span>
                  Doctors
                </span>

                <strong>
                  {dashboard?.users?.doctors ?? 0}
                </strong>

              </div>

            </div>

            {/* ACTIVE USERS */}

            <div className="admin-stat-card">

              <div className="stat-icon active">
                <FaUserCheck />
              </div>

              <div className="stat-content">

                <span>
                  Active Users
                </span>

                <strong>
                  {dashboard?.users?.active ?? 0}
                </strong>

              </div>

            </div>

            {/* BLOCKED USERS */}

            <div className="admin-stat-card">

              <div className="stat-icon blocked">
                <FaUserTimes />
              </div>

              <div className="stat-content">

                <span>
                  Blocked Users
                </span>

                <strong>
                  {dashboard?.users?.blocked ?? 0}
                </strong>

              </div>

            </div>

            {/* NEW USERS */}

            <div className="admin-stat-card">

              <div className="stat-icon new-users">
                <FaUserCheck />
              </div>

              <div className="stat-content">

                <span>
                  New Users
                </span>

                <strong>
                  {dashboard?.users?.newUsers ??
                    dashboard?.users?.new ??
                    0}
                </strong>

              </div>

            </div>

            {/* ADMIN USERS */}

            <div className="admin-stat-card">

              <div className="stat-icon admins">
                <FaUserShield />
              </div>

              <div className="stat-content">

                <span>
                  Admins
                </span>

                <strong>
                  {dashboard?.users?.admins ?? 0}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ===============================================
            PLATFORM STATISTICS
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                Platform Overview
              </h2>

              <p>
                Overall CareBridge activity
              </p>

            </div>

          </div>

          <div className="admin-stat-grid">

            {/* CHILDREN */}

            <div
              className="admin-stat-card"
              onClick={() => navigate("/admin/children")}
              style={{ cursor: "pointer" }}
              title="Click to view Children profiles"
            >

              <div className="stat-icon children">
                <FaChild />
              </div>

              <div className="stat-content">

                <span>
                  Children
                </span>

                <strong>
                  {dashboard?.children?.total ?? 0}
                </strong>

              </div>

            </div>

            {/* APPOINTMENTS */}

            <div
              className="admin-stat-card"
              onClick={() => navigate("/admin/appointments")}
              style={{ cursor: "pointer" }}
              title="Click to view Appointments"
            >

              <div className="stat-icon appointments">
                <FaCalendarCheck />
              </div>

              <div className="stat-content">

                <span>
                  Appointments
                </span>

                <strong>
                  {dashboard?.appointments?.total ?? 0}
                </strong>

              </div>

            </div>

            {/* ORDERS */}

            <div className="admin-stat-card">

              <div className="stat-icon orders">
                <FaShoppingCart />
              </div>

              <div className="stat-content">

                <span>
                  Orders
                </span>

                <strong>
                  {dashboard?.orders?.total ?? 0}
                </strong>

              </div>

            </div>

            {/* ACTIVE USERS */}

            <div className="admin-stat-card">

              <div className="stat-icon active">
                <FaUserCheck />
              </div>

              <div className="stat-content">

                <span>
                  Active Users
                </span>

                <strong>
                  {dashboard?.users?.active ?? 0}
                </strong>

              </div>

            </div>

            {/* PRODUCTS */}

            <div className="admin-stat-card">

              <div className="stat-icon products">
                <FaBoxOpen />
              </div>

              <div className="stat-content">

                <span>
                  Total Products
                </span>

                <strong>
                  {products.total ?? 0}
                </strong>

              </div>

            </div>

            {/* PUBLISHED PRODUCTS */}

            <div className="admin-stat-card">

              <div className="stat-icon published">
                <FaCheckCircle />
              </div>

              <div className="stat-content">

                <span>
                  Published Products
                </span>

                <strong>
                  {publishedProducts}
                </strong>

              </div>

            </div>

            {/* PENDING PRODUCTS */}

            <div className="admin-stat-card">

              <div className="stat-icon pending-products">
                <FaClock />
              </div>

              <div className="stat-content">

                <span>
                  Pending Products
                </span>

                <strong>
                  {pendingProducts}
                </strong>

              </div>

            </div>

            {/* LOW STOCK */}

            <div className="admin-stat-card">

              <div className="stat-icon low-stock">
                <FaExclamationTriangle />
              </div>

              <div className="stat-content">

                <span>
                  Low Stock
                </span>

                <strong>
                  {lowStockProducts}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ===============================================
            BUSINESS STATISTICS
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                Business Overview
              </h2>

              <p>
                Revenue, donations and platform activity
              </p>

            </div>

          </div>

          <div className="admin-stat-grid">

            {/* REVENUE */}

            <div className="admin-stat-card">

              <div className="stat-icon revenue">
                <FaMoneyBillWave />
              </div>

              <div className="stat-content">

                <span>
                  Revenue
                </span>

                <strong>
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </strong>

              </div>

            </div>

            {/* DONATIONS */}

            <div className="admin-stat-card">

              <div className="stat-icon donations">
                <FaHeart />
              </div>

              <div className="stat-content">

                <span>
                  Donations
                </span>

                <strong>
                  ₹{totalDonations.toLocaleString("en-IN")}
                </strong>

              </div>

            </div>

            {/* COMMUNITY POSTS */}

            <div className="admin-stat-card">

              <div className="stat-icon community">
                <FaComments />
              </div>

              <div className="stat-content">

                <span>
                  Community Posts
                </span>

                <strong>
                  {community.posts ?? 0}
                </strong>

              </div>

            </div>

            {/* AI RECOMMENDATIONS */}

            <div className="admin-stat-card">

              <div className="stat-icon ai">
                <FaBrain />
              </div>

              <div className="stat-content">

                <span>
                  AI Recommendations
                </span>

                <strong>
                  {ai.recommendations ?? 0}
                </strong>

              </div>

            </div>

            {/* AI SCREENINGS */}

            <div className="admin-stat-card">

              <div className="stat-icon screening">
                <FaBrain />
              </div>

              <div className="stat-content">

                <span>
                  AI Screenings
                </span>

                <strong>
                  {ai.screenings ?? 0}
                </strong>

              </div>

            </div>

            {/* LEARNING CONTENT */}

            <div className="admin-stat-card">

              <div className="stat-icon learning">
                <FaBookOpen />
              </div>

              <div className="stat-content">

                <span>
                  Learning Content
                </span>

                <strong>
                  {content.total ?? 0}
                </strong>

              </div>

            </div>

            {/* SUPPORT TICKETS */}

            <div className="admin-stat-card">

              <div className="stat-icon support">
                <FaLifeRing />
              </div>

              <div className="stat-content">

                <span>
                  Support Tickets
                </span>

                <strong>
                  {support.total ?? 0}
                </strong>

              </div>

            </div>

            {/* REPORTS */}

            <div className="admin-stat-card">

              <div className="stat-icon reports">
                <FaFileAlt />
              </div>

              <div className="stat-content">

                <span>
                  Reports
                </span>

                <strong>
                  {dashboard?.reports?.total ?? 0}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ===============================================
            VERIFICATION
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                Professional Verification
              </h2>

              <p>
                Doctor and therapist verification
                status
              </p>

            </div>

            <Link
              to="/admin/verification"
              className="admin-section-link"
            >
              Manage Verification
              <FaArrowRight />
            </Link>

          </div>

          <div className="verification-grid">

            <div className="verification-card pending">

              <FaClock />

              <div>

                <span>
                  Pending
                </span>

                <strong>
                  {dashboard?.verification?.pending ??
                    0}
                </strong>

              </div>

            </div>

            <div className="verification-card verified">

              <FaUserCheck />

              <div>

                <span>
                  Verified
                </span>

                <strong>
                  {dashboard?.verification?.verified ??
                    0}
                </strong>

              </div>

            </div>

            <div className="verification-card rejected">

              <FaUserTimes />

              <div>

                <span>
                  Rejected
                </span>

                <strong>
                  {dashboard?.verification?.rejected ??
                    0}
                </strong>

              </div>

            </div>

          </div>

          {/* INDIVIDUAL PROFESSIONAL STATUS */}

          <div className="admin-two-column">

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Therapist Verification
                  </h2>

                  <p>
                    Therapist account verification
                  </p>

                </div>

                <FaUserNurse />

              </div>

              <div className="panel-stat-row">

                <span>
                  Pending
                </span>

                <strong>
                  {verification.therapistsPending ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Verified
                </span>

                <strong>
                  {verification.therapistsVerified ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Rejected
                </span>

                <strong>
                  {verification.therapistsRejected ??
                    0}
                </strong>

              </div>

              <Link
                to="/admin/professionals"
                className="admin-panel-action"
              >
                Manage Therapists
                <FaArrowRight />
              </Link>

            </div>

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Doctor Verification
                  </h2>

                  <p>
                    Doctor account verification
                  </p>

                </div>

                <FaUserMd />

              </div>

              <div className="panel-stat-row">

                <span>
                  Pending
                </span>

                <strong>
                  {verification.doctorsPending ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Verified
                </span>

                <strong>
                  {verification.doctorsVerified ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Rejected
                </span>

                <strong>
                  {verification.doctorsRejected ??
                    0}
                </strong>

              </div>

              <Link
                to="/admin/professionals"
                className="admin-panel-action"
              >
                Manage Doctors
                <FaArrowRight />
              </Link>

            </div>

          </div>

        </section>

        {/* ===============================================
            PARENT MANAGEMENT & FAMILY CARE
        ================================================ */}

        <section id="admin-parents-section" className="admin-section">

          <div className="section-title">
            <div>
              <h2>Parent & Family Care Management</h2>
              <p>Supervise registered parent accounts, children development profiles, and appointments</p>
            </div>
            <div className="parent-section-badge">
              <FaUsers />
              <span>{filteredParents.length} Parents Registered</span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="admin-stat-grid">
            <div className="admin-stat-card">
              <div className="stat-icon parents">
                <FaUsers />
              </div>
              <div className="stat-content">
                <span>Total Parents</span>
                <strong>{dashboard?.users?.parents ?? parents.length}</strong>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="stat-icon active">
                <FaUserCheck />
              </div>
              <div className="stat-content">
                <span>Active Parents</span>
                <strong>{parents.filter((p) => p.isActive !== false).length}</strong>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="stat-icon children">
                <FaChild />
              </div>
              <div className="stat-content">
                <span>Children Supervised</span>
                <strong>{dashboard?.children?.total ?? 0}</strong>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="stat-icon appointments">
                <FaCalendarCheck />
              </div>
              <div className="stat-content">
                <span>Family Appointments</span>
                <strong>{dashboard?.appointments?.total ?? 0}</strong>
              </div>
            </div>
          </div>

          {/* Parent Table & Filters */}
          <div className="admin-parent-dashboard-card">
            <div className="parent-table-toolbar">
              <div className="parent-search-box">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Search parent by name, email, phone..."
                  value={parentSearch}
                  onChange={(e) => setParentSearch(e.target.value)}
                />
              </div>

              <div className="parent-toolbar-actions">
                <select
                  value={parentStatusFilter}
                  onChange={(e) => setParentStatusFilter(e.target.value)}
                  className="parent-filter-select"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="suspended">Suspended Only</option>
                </select>

                <button
                  type="button"
                  className="parent-refresh-btn"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  title="Refresh parents"
                >
                  <FaSyncAlt className={refreshing ? "fa-spin" : ""} />
                </button>
              </div>
            </div>

            {/* Parents Table */}
            <div className="parent-table-wrapper">
              <table className="parent-dashboard-table">
                <thead>
                  <tr>
                    <th>Parent Account</th>
                    <th>Contact Details</th>
                    <th>Language</th>
                    <th>Linked Children</th>
                    <th>Orders & Consultations</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredParents.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="parent-table-empty">
                        <FaUsers />
                        <p>{parentsLoading ? "Loading parent records..." : "No parent records match your search."}</p>
                      </td>
                    </tr>
                  ) : (
                    filteredParents.map((parent) => {
                      const parentId = parent._id || parent.id;
                      const childCount = parent.statistics?.children ?? parent.children?.length ?? 0;
                      const orderCount = parent.statistics?.orders ?? 0;
                      const apptCount = parent.statistics?.appointments ?? 0;
                      const isActive = parent.isActive !== false;

                      return (
                        <tr key={parentId}>
                          <td>
                            <div className="parent-account-cell">
                              <div className="parent-dash-avatar">
                                {parent.profileImage ? (
                                  <img
                                    src={getImageUrl(parent.profileImage)}
                                    alt={parent.name || "Parent"}
                                    onError={(e) => {
                                      e.target.style.display = "none";
                                    }}
                                  />
                                ) : (
                                  (parent.name?.charAt(0) || "P").toUpperCase()
                                )}
                              </div>
                              <div className="parent-dash-info">
                                <strong>{parent.name || "Unnamed Parent"}</strong>
                                <small>ID: {String(parentId).slice(-6).toUpperCase()}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="parent-contact-cell">
                              <div>
                                <FaEnvelope /> {parent.email || "No email"}
                              </div>
                              <div>
                                <FaPhone /> {parent.phone || "No phone"}
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="parent-lang-tag">
                              <FaLanguage /> {parent.language || "English"}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="parent-child-count-pill"
                              onClick={() => handleOpenParentModal(parentId)}
                              title="Click to view children"
                            >
                              <FaChild /> {childCount} Child{childCount !== 1 ? "ren" : ""}
                            </button>
                          </td>
                          <td>
                            <div className="parent-usage-cell">
                              <span>
                                <FaShoppingCart /> {orderCount} Orders
                              </span>
                              <span>
                                <FaCalendarCheck /> {apptCount} Bookings
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`parent-dash-status ${isActive ? "active" : "suspended"}`}>
                              {isActive ? <FaCheckCircle /> : <FaTimesCircle />}
                              {isActive ? "Active" : "Suspended"}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div className="parent-table-actions">
                              <button
                                type="button"
                                className="action-view-btn"
                                onClick={() => handleOpenParentModal(parentId)}
                                title="View full parent & children profile"
                              >
                                <FaEye /> View
                              </button>
                              <button
                                type="button"
                                className={`action-toggle-btn ${isActive ? "suspend" : "activate"}`}
                                onClick={() => handleToggleParentStatus(parent)}
                                disabled={parentActionLoading}
                                title={isActive ? "Suspend parent account" : "Activate parent account"}
                              >
                                {isActive ? "Suspend" : "Activate"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </section>

        {/* ===============================================
            APPOINTMENTS + ORDERS
        ================================================ */}

        <section className="admin-section">

          <div className="admin-two-column">

            {/* APPOINTMENTS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Appointments
                  </h2>

                  <p>
                    Appointment statistics
                  </p>

                </div>

                <FaCalendarCheck />

              </div>

              <div className="panel-stat-row">

                <span>
                  Scheduled
                </span>

                <strong>
                  {dashboard?.appointments?.scheduled ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Completed
                </span>

                <strong>
                  {dashboard?.appointments?.completed ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Cancelled
                </span>

                <strong>
                  {dashboard?.appointments?.cancelled ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Rescheduled
                </span>

                <strong>
                  {dashboard?.appointments?.rescheduled ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  No Show
                </span>

                <strong>
                  {dashboard?.appointments?.noShow ??
                    0}
                </strong>

              </div>

            </div>

            {/* ORDERS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Orders
                  </h2>

                  <p>
                    Marketplace order statistics
                  </p>

                </div>

                <FaShoppingCart />

              </div>

              <div className="panel-stat-row">

                <span>
                  Pending
                </span>

                <strong>
                  {dashboard?.orders?.pending ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Processing
                </span>

                <strong>
                  {dashboard?.orders?.processing ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Shipped
                </span>

                <strong>
                  {dashboard?.orders?.shipped ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Delivered
                </span>

                <strong>
                  {dashboard?.orders?.delivered ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Cancelled
                </span>

                <strong>
                  {dashboard?.orders?.cancelled ?? 0}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ===============================================
            PAYMENT + INVENTORY
        ================================================ */}

        <section className="admin-section">

          <div className="admin-two-column">

            {/* PAYMENTS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Payment Overview
                  </h2>

                  <p>
                    Marketplace payment activity
                  </p>

                </div>

                <FaCreditCard />

              </div>

              <div className="panel-stat-row">

                <span>
                  Total Payments
                </span>

                <strong>
                  {dashboard?.payments?.total ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Successful
                </span>

                <strong>
                  {dashboard?.payments?.successful ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Pending
                </span>

                <strong>
                  {dashboard?.payments?.pending ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Failed
                </span>

                <strong>
                  {dashboard?.payments?.failed ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Refunded
                </span>

                <strong>
                  {dashboard?.payments?.refunded ?? 0}
                </strong>

              </div>

            </div>

            {/* INVENTORY */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Inventory Overview
                  </h2>

                  <p>
                    Product stock monitoring
                  </p>

                </div>

                <FaDatabase />

              </div>

              <div className="panel-stat-row">

                <span>
                  Total Products
                </span>

                <strong>
                  {products.total ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  In Stock
                </span>

                <strong>
                  {inventory.inStock ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Low Stock
                </span>

                <strong>
                  {lowStockProducts}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Out of Stock
                </span>

                <strong>
                  {inventory.outOfStock ??
                    products.outOfStock ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Unpublished
                </span>

                <strong>
                  {products.unpublished ?? 0}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ===============================================
            AI CENTER
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                AI Center
              </h2>

              <p>
                CareBridge AI monitoring and recommendation
                activity
              </p>

            </div>

            <Link
              to="/admin/ai-products"
              className="admin-section-link"
            >
              Open AI Center
              <FaArrowRight />
            </Link>

          </div>

          <div className="admin-stat-grid">

            <div className="admin-stat-card">

              <div className="stat-icon ai">
                <FaRobot />
              </div>

              <div className="stat-content">

                <span>
                  AI Recommendations
                </span>

                <strong>
                  {ai.recommendations ?? 0}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon ai-screenings">
                <FaBrain />
              </div>

              <div className="stat-content">

                <span>
                  AI Screenings
                </span>

                <strong>
                  {ai.screenings ?? 0}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon ai-products">
                <FaBoxOpen />
              </div>

              <div className="stat-content">

                <span>
                  AI Product Suggestions
                </span>

                <strong>
                  {ai.products ??
                    ai.productSuggestions ??
                    0}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon ai-pending">
                <FaClipboardCheck />
              </div>

              <div className="stat-content">

                <span>
                  AI Products Pending
                </span>

                <strong>
                  {ai.pendingProducts ??
                    pendingProducts}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon ai-approved">
                <FaCheckCircle />
              </div>

              <div className="stat-content">

                <span>
                  AI Products Approved
                </span>

                <strong>
                  {ai.approvedProducts ?? 0}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon ai-rejected">
                <FaTimesCircle />
              </div>

              <div className="stat-content">

                <span>
                  AI Products Rejected
                </span>

                <strong>
                  {ai.rejectedProducts ?? 0}
                </strong>

              </div>

            </div>

          </div>

          <div className="admin-two-column">

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    AI Recommendation Activity
                  </h2>

                  <p>
                    Platform-level AI usage
                  </p>

                </div>

                <FaBrain />

              </div>

              <div className="panel-stat-row">

                <span>
                  Product Recommendations
                </span>

                <strong>
                  {ai.productRecommendations ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Therapist Recommendations
                </span>

                <strong>
                  {ai.therapistRecommendations ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Doctor Recommendations
                </span>

                <strong>
                  {ai.doctorRecommendations ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  AI Questions
                </span>

                <strong>
                  {ai.questions ?? 0}
                </strong>

              </div>

            </div>

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    AI Product Workflow
                  </h2>

                  <p>
                    AI suggestion to publication process
                  </p>

                </div>

                <FaExchangeAlt />

              </div>

              <div className="panel-stat-row">

                <span>
                  AI Suggested
                </span>

                <strong>
                  {ai.suggestedProducts ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Under Review
                </span>

                <strong>
                  {ai.pendingProducts ??
                    pendingProducts}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Approved
                </span>

                <strong>
                  {ai.approvedProducts ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Rejected
                </span>

                <strong>
                  {ai.rejectedProducts ??
                    0}
                </strong>

              </div>

              <Link
                to="/admin/ai-products"
                className="admin-panel-action"
              >
                Review AI Products
                <FaArrowRight />
              </Link>

            </div>

          </div>

          <div className="admin-panel ai-disclaimer-panel">

            <div className="panel-header">

              <div>

                <h2>
                  AI Safety Control
                </h2>

                <p>
                  AI recommendations require administrative
                  review before consequential publication.
                </p>

              </div>

              <FaShieldAlt />

            </div>

            <div className="panel-stat-row">

              <span>
                AI Product Auto-Publishing
              </span>

              <strong>
                Disabled
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Human Review Required
              </span>

              <strong>
                Yes
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Screening Purpose
              </span>

              <strong>
                Educational
              </strong>

            </div>

          </div>

        </section>

        {/* ===============================================
            ANALYTICS
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                Platform Analytics
              </h2>

              <p>
                High-level activity across CareBridge AI
              </p>

            </div>

            <Link
              to="/admin/analytics"
              className="admin-section-link"
            >
              Full Analytics
              <FaArrowRight />
            </Link>

          </div>

          <div className="admin-two-column">

            {/* USER ANALYTICS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Platform Activity
                  </h2>

                  <p>
                    Relative activity overview
                  </p>

                </div>

                <FaChartBar />

              </div>

              <div className="analytics-bar-row">

                <div className="analytics-bar-label">
                  <span>
                    Users
                  </span>

                  <strong>
                    {analyticsData.users}
                  </strong>
                </div>

                <div className="analytics-bar-track">

                  <div
                    className="analytics-bar-fill"
                    style={{
                      width: `${(analyticsData.users /
                        analyticsMaximum) *
                        100
                        }%`,
                    }}
                  ></div>

                </div>

              </div>

              <div className="analytics-bar-row">

                <div className="analytics-bar-label">

                  <span>
                    Products
                  </span>

                  <strong>
                    {analyticsData.products}
                  </strong>

                </div>

                <div className="analytics-bar-track">

                  <div
                    className="analytics-bar-fill"
                    style={{
                      width: `${(analyticsData.products /
                        analyticsMaximum) *
                        100
                        }%`,
                    }}
                  ></div>

                </div>

              </div>

              <div className="analytics-bar-row">

                <div className="analytics-bar-label">

                  <span>
                    Appointments
                  </span>

                  <strong>
                    {analyticsData.appointments}
                  </strong>

                </div>

                <div className="analytics-bar-track">

                  <div
                    className="analytics-bar-fill"
                    style={{
                      width: `${(analyticsData.appointments /
                        analyticsMaximum) *
                        100
                        }%`,
                    }}
                  ></div>

                </div>

              </div>

              <div className="analytics-bar-row">

                <div className="analytics-bar-label">

                  <span>
                    Therapists
                  </span>

                  <strong>
                    {analyticsData.therapists}
                  </strong>

                </div>

                <div className="analytics-bar-track">

                  <div
                    className="analytics-bar-fill"
                    style={{
                      width: `${(analyticsData.therapists /
                        analyticsMaximum) *
                        100
                        }%`,
                    }}
                  ></div>

                </div>

              </div>

              <div className="analytics-bar-row">

                <div className="analytics-bar-label">

                  <span>
                    Doctors
                  </span>

                  <strong>
                    {analyticsData.doctors}
                  </strong>

                </div>

                <div className="analytics-bar-track">

                  <div
                    className="analytics-bar-fill"
                    style={{
                      width: `${(analyticsData.doctors /
                        analyticsMaximum) *
                        100
                        }%`,
                    }}
                  ></div>

                </div>

              </div>

            </div>

            {/* BUSINESS ANALYTICS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Business Analytics
                  </h2>

                  <p>
                    Commerce and appointment metrics
                  </p>

                </div>

                <FaChartPie />

              </div>

              <div className="panel-stat-row">

                <span>
                  Total Orders
                </span>

                <strong>
                  {totalOrders}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Total Revenue
                </span>

                <strong>
                  ₹{totalRevenue.toLocaleString(
                    "en-IN"
                  )}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Total Appointments
                </span>

                <strong>
                  {totalAppointments}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Professionals
                </span>

                <strong>
                  {totalProfessionals}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Published Products
                </span>

                <strong>
                  {publishedProducts}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Donations
                </span>

                <strong>
                  ₹{totalDonations.toLocaleString(
                    "en-IN"
                  )}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ===============================================
            SEARCH ANALYTICS
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                Search Analytics
              </h2>

              <p>
                Understand what parents and users are
                looking for
              </p>

            </div>

            <FaSearch />

          </div>

          <div className="admin-panel">

            <div className="panel-header">

              <div>

                <h2>
                  Most Searched Concerns
                </h2>

                <p>
                  Platform search activity
                </p>

              </div>

              <FaSearch />

            </div>

            {(
              dashboard?.searchAnalytics?.concerns ||
              []
            ).length > 0 ? (
              dashboard.searchAnalytics.concerns.map(
                (item, index) => (
                  <div
                    className="panel-stat-row"
                    key={`${item.name}-${index}`}
                  >

                    <span>
                      {item.name ||
                        item.concern ||
                        "Unknown"}
                    </span>

                    <strong>
                      {item.count ?? 0}
                    </strong>

                  </div>
                )
              )
            ) : (
              <>
                <div className="panel-stat-row">

                  <span>
                    Speech Delay
                  </span>

                  <strong>
                    {dashboard?.searchAnalytics
                      ?.speechDelay ?? 0}
                  </strong>

                </div>

                <div className="panel-stat-row">

                  <span>
                    Sensory
                  </span>

                  <strong>
                    {dashboard?.searchAnalytics
                      ?.sensory ?? 0}
                  </strong>

                </div>

                <div className="panel-stat-row">

                  <span>
                    Fine Motor
                  </span>

                  <strong>
                    {dashboard?.searchAnalytics
                      ?.fineMotor ?? 0}
                  </strong>

                </div>

                <div className="panel-stat-row">

                  <span>
                    Learning
                  </span>

                  <strong>
                    {dashboard?.searchAnalytics
                      ?.learning ?? 0}
                  </strong>

                </div>

                <div className="panel-stat-row">

                  <span>
                    ADHD Support
                  </span>

                  <strong>
                    {dashboard?.searchAnalytics
                      ?.adhd ?? 0}
                  </strong>

                </div>

              </>
            )}

          </div>

        </section>

        {/* ===============================================
            LEARNING CENTER
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                Learning Center
              </h2>

              <p>
                Manage educational content for parents
              </p>

            </div>

            <Link
              to="/admin/learning"
              className="admin-section-link"
            >
              Manage Learning
              <FaArrowRight />
            </Link>

          </div>

          <div className="admin-stat-grid">

            <div className="admin-stat-card">

              <div className="stat-icon learning">
                <FaNewspaper />
              </div>

              <div className="stat-content">

                <span>
                  Articles
                </span>

                <strong>
                  {content.articles ?? 0}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon videos">
                <FaVideo />
              </div>

              <div className="stat-content">

                <span>
                  Videos
                </span>

                <strong>
                  {content.videos ?? 0}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon guides">
                <FaGraduationCap />
              </div>

              <div className="stat-content">

                <span>
                  Parent Guides
                </span>

                <strong>
                  {content.guides ?? 0}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon webinars">
                <FaCalendarAlt />
              </div>

              <div className="stat-content">

                <span>
                  Webinars
                </span>

                <strong>
                  {content.webinars ?? 0}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon translations">
                <FaLanguage />
              </div>

              <div className="stat-content">

                <span>
                  Translations
                </span>

                <strong>
                  {content.translations ?? 0}
                </strong>

              </div>

            </div>

            <div className="admin-stat-card">

              <div className="stat-icon faq">
                <FaQuestionCircle />
              </div>

              <div className="stat-content">

                <span>
                  FAQs
                </span>

                <strong>
                  {content.faqs ?? 0}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ===============================================
            COMMUNITY + DONATIONS
        ================================================ */}

        <section className="admin-section">

          <div className="admin-two-column">

            {/* COMMUNITY */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Community Management
                  </h2>

                  <p>
                    Community activity and moderation
                  </p>

                </div>

                <FaComments />

              </div>

              <div className="panel-stat-row">

                <span>
                  Posts
                </span>

                <strong>
                  {community.posts ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Comments
                </span>

                <strong>
                  {community.comments ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Reports
                </span>

                <strong>
                  {community.reports ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Flagged Content
                </span>

                <strong>
                  {community.flagged ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/community"
                className="admin-panel-action"
              >
                Manage Community
                <FaArrowRight />
              </Link>

            </div>

            {/* DONATIONS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Donation Management
                  </h2>

                  <p>
                    Donation and campaign statistics
                  </p>

                </div>

                <FaHeart />

              </div>

              <div className="panel-stat-row">

                <span>
                  Total Donations
                </span>

                <strong>
                  {donations.count ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Donation Amount
                </span>

                <strong>
                  ₹{totalDonations.toLocaleString(
                    "en-IN"
                  )}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Active Campaigns
                </span>

                <strong>
                  {donations.activeCampaigns ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  NGOs
                </span>

                <strong>
                  {donations.ngos ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/donations"
                className="admin-panel-action"
              >
                Manage Donations
                <FaArrowRight />
              </Link>

            </div>

          </div>

        </section>

        {/* ===============================================
            SUPPORT + NOTIFICATIONS
        ================================================ */}

        <section className="admin-section">

          <div className="admin-two-column">

            {/* SUPPORT */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Support & Complaints
                  </h2>

                  <p>
                    Customer support ticket status
                  </p>

                </div>

                <FaLifeRing />

              </div>

              <div className="panel-stat-row">

                <span>
                  Open
                </span>

                <strong>
                  {support.open ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  In Progress
                </span>

                <strong>
                  {support.inProgress ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Waiting for User
                </span>

                <strong>
                  {support.waiting ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Resolved
                </span>

                <strong>
                  {support.resolved ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/support"
                className="admin-panel-action"
              >
                Manage Support
                <FaArrowRight />
              </Link>

            </div>

            {/* NOTIFICATIONS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Notifications
                  </h2>

                  <p>
                    Communication system overview
                  </p>

                </div>

                <FaBell />

              </div>

              <div className="panel-stat-row">

                <span>
                  In-App Notifications
                </span>

                <strong>
                  {dashboard?.notifications
                    ?.inApp ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Email Notifications
                </span>

                <strong>
                  {dashboard?.notifications
                    ?.email ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Push Notifications
                </span>

                <strong>
                  {dashboard?.notifications
                    ?.push ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Scheduled
                </span>

                <strong>
                  {dashboard?.notifications
                    ?.scheduled ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/notifications"
                className="admin-panel-action"
              >
                Manage Notifications
                <FaArrowRight />
              </Link>

            </div>

          </div>

        </section>

        {/* ===============================================
            LOCATION + REVIEWS
        ================================================ */}

        <section className="admin-section">

          <div className="admin-two-column">

            {/* LOCATION */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Location & Service Areas
                  </h2>

                  <p>
                    Professional service coverage
                  </p>

                </div>

                <FaMapMarkerAlt />

              </div>

              <div className="panel-stat-row">

                <span>
                  Cities
                </span>

                <strong>
                  {dashboard?.locations?.cities ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  States
                </span>

                <strong>
                  {dashboard?.locations?.states ??
                    0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Online Professionals
                </span>

                <strong>
                  {dashboard?.locations
                    ?.onlineProfessionals ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Offline Professionals
                </span>

                <strong>
                  {dashboard?.locations
                    ?.offlineProfessionals ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/locations"
                className="admin-panel-action"
              >
                Manage Locations
                <FaArrowRight />
              </Link>

            </div>

            {/* REVIEWS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Reviews & Ratings
                  </h2>

                  <p>
                    Product and professional reviews
                  </p>

                </div>

                <FaCommentsDollar />

              </div>

              <div className="panel-stat-row">

                <span>
                  Product Reviews
                </span>

                <strong>
                  {dashboard?.reviews
                    ?.products ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Therapist Reviews
                </span>

                <strong>
                  {dashboard?.reviews
                    ?.therapists ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Doctor Reviews
                </span>

                <strong>
                  {dashboard?.reviews
                    ?.doctors ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Flagged Reviews
                </span>

                <strong>
                  {dashboard?.reviews
                    ?.flagged ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/reviews"
                className="admin-panel-action"
              >
                Manage Reviews
                <FaArrowRight />
              </Link>

            </div>

          </div>

        </section>

        {/* ===============================================
            COUPONS + BANNERS
        ================================================ */}

        <section className="admin-section">

          <div className="admin-two-column">

            {/* COUPONS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Coupons & Offers
                  </h2>

                  <p>
                    Promotional campaign overview
                  </p>

                </div>

                <FaGift />

              </div>

              <div className="panel-stat-row">

                <span>
                  Active Coupons
                </span>

                <strong>
                  {dashboard?.coupons
                    ?.active ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Used Coupons
                </span>

                <strong>
                  {dashboard?.coupons
                    ?.used ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Offers
                </span>

                <strong>
                  {dashboard?.coupons
                    ?.offers ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/coupons"
                className="admin-panel-action"
              >
                Manage Coupons
                <FaArrowRight />
              </Link>

            </div>

            {/* BANNERS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Banners & Promotions
                  </h2>

                  <p>
                    Homepage promotional content
                  </p>

                </div>

                <FaBullhorn />

              </div>

              <div className="panel-stat-row">

                <span>
                  Active Banners
                </span>

                <strong>
                  {dashboard?.banners
                    ?.active ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Scheduled
                </span>

                <strong>
                  {dashboard?.banners
                    ?.scheduled ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Expired
                </span>

                <strong>
                  {dashboard?.banners
                    ?.expired ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/banners"
                className="admin-panel-action"
              >
                Manage Banners
                <FaArrowRight />
              </Link>

            </div>

          </div>

        </section>

        {/* ===============================================
            USED MARKETPLACE + NGO
        ================================================ */}

        <section className="admin-section">

          <div className="admin-two-column">

            {/* USED MARKETPLACE */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Used Marketplace
                  </h2>

                  <p>
                    Used, rental and donated products
                  </p>

                </div>

                <FaStore />

              </div>

              <div className="panel-stat-row">

                <span>
                  Pending Listings
                </span>

                <strong>
                  {dashboard?.usedMarketplace
                    ?.pending ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Approved
                </span>

                <strong>
                  {dashboard?.usedMarketplace
                    ?.approved ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Sold
                </span>

                <strong>
                  {dashboard?.usedMarketplace
                    ?.sold ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Donated
                </span>

                <strong>
                  {dashboard?.usedMarketplace
                    ?.donated ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/used-marketplace"
                className="admin-panel-action"
              >
                Manage Marketplace
                <FaArrowRight />
              </Link>

            </div>

            {/* NGO */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    NGO Management
                  </h2>

                  <p>
                    NGO registration and verification
                  </p>

                </div>

                <FaBuilding />

              </div>

              <div className="panel-stat-row">

                <span>
                  Total NGOs
                </span>

                <strong>
                  {dashboard?.ngos?.total ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Pending
                </span>

                <strong>
                  {dashboard?.ngos?.pending ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Verified
                </span>

                <strong>
                  {dashboard?.ngos?.verified ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Suspended
                </span>

                <strong>
                  {dashboard?.ngos?.suspended ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/ngos"
                className="admin-panel-action"
              >
                Manage NGOs
                <FaArrowRight />
              </Link>

            </div>

          </div>

        </section>

        {/* ===============================================
            ADMIN MODULE CONTROL CENTER
        ================================================ */}

        <section className="admin-section">

          <div className="section-title">

            <div>

              <h2>
                Admin Control Center
              </h2>

              <p>
                Access all CareBridge administration modules
              </p>

            </div>

            <FaCog />

          </div>

          <div className="admin-module-grid">

            {adminModules.map(
              (module) => (
                <Link
                  key={module.title}
                  to={module.path}
                  className="admin-module-card"
                >

                  <div className="admin-module-icon">
                    {module.icon}
                  </div>

                  <div className="admin-module-content">

                    <h3>
                      {module.title}
                    </h3>

                    <p>
                      {module.description}
                    </p>

                  </div>

                  <FaArrowRight className="admin-module-arrow" />

                </Link>
              )
            )}

          </div>

        </section>

        {/* ===============================================
            REPORTS + AUDIT
        ================================================ */}

        <section className="admin-section">

          <div className="admin-two-column">

            {/* REPORTS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Reports
                  </h2>

                  <p>
                    Platform reporting center
                  </p>

                </div>

                <FaFileAlt />

              </div>

              <div className="panel-stat-row">

                <span>
                  User Reports
                </span>

                <strong>
                  {dashboard?.reports
                    ?.users ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Sales Reports
                </span>

                <strong>
                  {dashboard?.reports
                    ?.sales ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Appointment Reports
                </span>

                <strong>
                  {dashboard?.reports
                    ?.appointments ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  AI Reports
                </span>

                <strong>
                  {dashboard?.reports
                    ?.ai ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/reports"
                className="admin-panel-action"
              >
                Open Reports
                <FaArrowRight />
              </Link>

            </div>

            {/* AUDIT LOGS */}

            <div className="admin-panel">

              <div className="panel-header">

                <div>

                  <h2>
                    Security & Audit
                  </h2>

                  <p>
                    Administrative security activity
                  </p>

                </div>

                <FaShieldAlt />

              </div>

              <div className="panel-stat-row">

                <span>
                  Admin Actions
                </span>

                <strong>
                  {dashboard?.audit
                    ?.actions ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Admin Logins
                </span>

                <strong>
                  {dashboard?.audit
                    ?.logins ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Security Events
                </span>

                <strong>
                  {dashboard?.audit
                    ?.securityEvents ?? 0}
                </strong>

              </div>

              <div className="panel-stat-row">

                <span>
                  Failed Login Attempts
                </span>

                <strong>
                  {dashboard?.audit
                    ?.failedLogins ?? 0}
                </strong>

              </div>

              <Link
                to="/admin/audit-logs"
                className="admin-panel-action"
              >
                View Audit Logs
                <FaArrowRight />
              </Link>

            </div>

          </div>

        </section>

        {/* ===============================================
            SYSTEM SETTINGS
        ================================================ */}

        <section className="admin-section">

          <div className="admin-panel">

            <div className="panel-header">

              <div>

                <h2>
                  System Configuration
                </h2>

                <p>
                  CareBridge AI platform configuration
                </p>

              </div>

              <FaCog />

            </div>

            <div className="panel-stat-row">

              <span>
                AI Provider
              </span>

              <strong>
                {dashboard?.settings?.aiProvider ||
                  "Google Gemini"}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                AI Model
              </span>

              <strong>
                {dashboard?.settings?.aiModel ||
                  "Configured"}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Email Service
              </span>

              <strong>
                {dashboard?.settings?.emailConfigured
                  ? "Configured"
                  : "Check Configuration"}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Cloud Storage
              </span>

              <strong>
                {dashboard?.settings?.cloudinaryConfigured
                  ? "Configured"
                  : "Check Configuration"}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Notification Service
              </span>

              <strong>
                {dashboard?.settings
                  ?.notificationsConfigured
                  ? "Configured"
                  : "Check Configuration"}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Admin Role Protection
              </span>

              <strong>
                Enabled
              </strong>

            </div>

            <Link
              to="/admin/settings"
              className="admin-panel-action"
            >
              Open System Settings
              <FaArrowRight />
            </Link>

          </div>

        </section>

        {/* ===============================================
            ADMIN FOOTER INFORMATION
        ================================================ */}

        <section className="admin-section">

          <div className="admin-panel">

            <div className="panel-header">

              <div>

                <h2>
                  CareBridge AI Administration
                </h2>

                <p>
                  Central control system for users,
                  professionals, products, orders,
                  appointments, AI, content and platform
                  operations.
                </p>

              </div>

              <FaUserShield />

            </div>

            <div className="panel-stat-row">

              <span>
                Total Platform Users
              </span>

              <strong>
                {totalUsers}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Total Professionals
              </span>

              <strong>
                {totalProfessionals}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Pending Verification
              </span>

              <strong>
                {pendingVerifications}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Pending Product Approval
              </span>

              <strong>
                {pendingProducts}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Low Stock Products
              </span>

              <strong>
                {lowStockProducts}
              </strong>

            </div>

            <div className="panel-stat-row">

              <span>
                Open Support Tickets
              </span>

              <strong>
                {support.open ?? 0}
              </strong>

            </div>

          </div>

        </section>

        {/* ====================================================
            PARENT & CHILDREN DETAILS MODAL (INLINE DASHBOARD)
        ===================================================== */}
        {selectedParentModal && (
          <div
            className="admin-parent-modal-overlay"
            onClick={() => setSelectedParentModal(null)}
          >
            <div
              className="admin-parent-modal-card"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="admin-parent-modal-header">
                <div className="modal-header-profile">
                  <div className="modal-parent-avatar">
                    {selectedParentModal.parent?.profileImage ? (
                      <img
                        src={getImageUrl(selectedParentModal.parent.profileImage)}
                        alt={selectedParentModal.parent?.name || "Parent"}
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.parentElement.innerText = (
                            selectedParentModal.parent?.name?.charAt(0) || "P"
                          ).toUpperCase();
                        }}
                      />
                    ) : (
                      (selectedParentModal.parent?.name?.charAt(0) || "P").toUpperCase()
                    )}
                  </div>
                  <div>
                    <div className="modal-header-title-row">
                      <h3>{selectedParentModal.parent?.name || "Parent Details"}</h3>
                      <span
                        className={`parent-dash-status ${
                          selectedParentModal.parent?.isActive !== false ? "active" : "suspended"
                        }`}
                      >
                        {selectedParentModal.parent?.isActive !== false ? "Active Account" : "Suspended"}
                      </span>
                    </div>
                    <div className="modal-parent-meta">
                      <span><FaEnvelope /> {selectedParentModal.parent?.email || "No email"}</span>
                      <span><FaPhone /> {selectedParentModal.parent?.phone || "No phone"}</span>
                      <span><FaLanguage /> {selectedParentModal.parent?.language || "English"}</span>
                    </div>
                  </div>
                </div>

                <div className="modal-header-actions">
                  <button
                    type="button"
                    className={`modal-status-toggle-btn ${
                      selectedParentModal.parent?.isActive !== false ? "btn-suspend" : "btn-activate"
                    }`}
                    onClick={() => handleToggleParentStatus(selectedParentModal.parent)}
                    disabled={parentActionLoading}
                  >
                    {selectedParentModal.parent?.isActive !== false ? (
                      <>
                        <FaTimesCircle /> Suspend Account
                      </>
                    ) : (
                      <>
                        <FaCheckCircle /> Activate Account
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="modal-close-icon-btn"
                    onClick={() => setSelectedParentModal(null)}
                  >
                    <FaTimes />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="admin-parent-modal-body">
                {parentModalLoading ? (
                  <div className="modal-loading-state">
                    <FaSyncAlt className="fa-spin" />
                    <p>Fetching full parent profile and registered children...</p>
                  </div>
                ) : (
                  <>
                    {/* Registered Children Subsection */}
                    <div className="modal-section-block">
                      <div className="modal-block-header">
                        <h4>
                          <FaChild /> Registered Children ({selectedParentModal.children?.length || 0})
                        </h4>
                        <span className="modal-block-badge">Family Care Records</span>
                      </div>

                      {(!selectedParentModal.children || selectedParentModal.children.length === 0) ? (
                        <div className="modal-empty-children">
                          <FaChild />
                          <p>No registered children found under this parent account.</p>
                        </div>
                      ) : (
                        <div className="modal-children-grid">
                          {selectedParentModal.children.map((child) => (
                            <div key={child._id} className="modal-child-card">
                              <div className="modal-child-header">
                                <div className="modal-child-avatar">
                                  {child.profileImage ? (
                                    <img
                                      src={getImageUrl(child.profileImage)}
                                      alt={child.name || "Child"}
                                      onError={(e) => {
                                        e.target.style.display = "none";
                                        e.target.parentElement.innerText = (
                                          child.name?.charAt(0) || "C"
                                        ).toUpperCase();
                                      }}
                                    />
                                  ) : (
                                    (child.name?.charAt(0) || "C").toUpperCase()
                                  )}
                                </div>
                                <div className="modal-child-title">
                                  <h5>{child.name || "Unnamed Child"}</h5>
                                  <div className="child-badge-row">
                                    <span className="child-gender-pill">{child.gender || "Child"}</span>
                                    {child.bloodGroup && (
                                      <span className="child-blood-pill">🩸 {child.bloodGroup}</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="modal-child-details">
                                <div className="child-info-row">
                                  <span>Date of Birth:</span>
                                  <strong>
                                    {child.dob
                                      ? new Date(child.dob).toLocaleDateString()
                                      : child.dateOfBirth
                                      ? new Date(child.dateOfBirth).toLocaleDateString()
                                      : "Not recorded"}
                                  </strong>
                                </div>
                                {child.age !== undefined && child.age !== null && (
                                  <div className="child-info-row">
                                    <span>Age:</span>
                                    <strong>{child.age} years</strong>
                                  </div>
                                )}
                                {(child.height || child.weight) && (
                                  <div className="child-info-row">
                                    <span>Vitals:</span>
                                    <strong>
                                      {child.height ? `${child.height} cm` : ""}
                                      {child.height && child.weight ? " • " : ""}
                                      {child.weight ? `${child.weight} kg` : ""}
                                    </strong>
                                  </div>
                                )}
                              </div>

                              {child.milestones && child.milestones.length > 0 && (
                                <div className="child-milestones-box">
                                  <label>Milestones Achieved ({child.milestones.length})</label>
                                  <div className="milestones-pill-wrap">
                                    {child.milestones.slice(0, 4).map((m, idx) => (
                                      <span key={idx} className="milestone-chip">
                                        ✓ {m.milestone || m}
                                      </span>
                                    ))}
                                    {child.milestones.length > 4 && (
                                      <span className="milestone-chip more">
                                        +{child.milestones.length - 4} more
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                              {child.medicalHistory && child.medicalHistory.length > 0 && (
                                <div className="child-medical-box">
                                  <label>Medical History</label>
                                  <ul>
                                    {child.medicalHistory.slice(0, 3).map((med, idx) => (
                                      <li key={idx}>
                                        <strong>{med.condition || med}</strong>
                                        {med.details ? ` - ${med.details}` : ""}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Activity Stats & History */}
                    <div className="modal-stats-overview">
                      <div className="modal-stat-box">
                        <FaShoppingCart />
                        <div>
                          <strong>{selectedParentModal.orders?.length || 0}</strong>
                          <span>Platform Orders</span>
                        </div>
                      </div>
                      <div className="modal-stat-box">
                        <FaCalendarCheck />
                        <div>
                          <strong>{selectedParentModal.appointments?.length || 0}</strong>
                          <span>Care Consultations</span>
                        </div>
                      </div>
                      <div className="modal-stat-box">
                        <FaHeart />
                        <div>
                          <strong>{selectedParentModal.donations?.length || 0}</strong>
                          <span>Donations Contributed</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Modal Footer */}
              <div className="admin-parent-modal-footer">
                <div className="footer-left-info">
                  Registered since:{" "}
                  <strong>
                    {selectedParentModal.parent?.createdAt
                      ? new Date(selectedParentModal.parent.createdAt).toLocaleDateString()
                      : "N/A"}
                  </strong>
                </div>
                <button
                  type="button"
                  className="btn-modal-close"
                  onClick={() => setSelectedParentModal(null)}
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}

export default AdminDashboard;