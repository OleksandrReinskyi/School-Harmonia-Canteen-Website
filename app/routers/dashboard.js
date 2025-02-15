//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { adminOnly } from "../middlewares/middlewares.js";
import { getView } from "../controllers/dashboard.js";





const router = new express.Router();


router
.route("/")
.get(adminOnly,errorHandler(getView))



export default router;