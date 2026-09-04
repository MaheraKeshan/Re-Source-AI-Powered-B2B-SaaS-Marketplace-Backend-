import express from "express";
import { getKPIStats, getProducerSustainabilityStats, getClientSustainabilityStats } from "../controllers/analyticsController.js";

const analyticsRouter = express.Router();

// GET /api/analytics/kpi
analyticsRouter.get("/kpi", getKPIStats);

// GET /api/analytics/producer
analyticsRouter.get("/producer", getProducerSustainabilityStats);

// GET /api/analytics/client
analyticsRouter.get("/client", getClientSustainabilityStats);

export default analyticsRouter;