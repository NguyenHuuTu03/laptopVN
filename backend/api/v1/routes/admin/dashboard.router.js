const express = require("express");
const router = express.Router();
const controllers = require("../../controllers/admin/dashboard.controllers");
router.get("/dashboard", controllers.dashboard);
router.get("/dashboard/delivery", controllers.deliveryDashboard);

module.exports = router;
