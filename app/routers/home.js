//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { exportHome, getView } from "../controllers/home.js";
import { checkAccessWrapper } from "../middlewares/middlewares.js";
import { SQLaccessTypes } from "../helpers/data.js";



const router = new express.Router();


router
.route("/")
.get(errorHandler(getView))

router
.post("/export",checkAccessWrapper(SQLaccessTypes.exportMonth),errorHandler(exportHome))


export default router;