//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import {checkAccessWrapper } from "../middlewares/middlewares.js";
import { SQLaccessTypes } from "../helpers/data.js";
import { getView,exportMonth } from "../controllers/export.js";



const router = new express.Router();
router.use(checkAccessWrapper(SQLaccessTypes.export));
router
.route("/")
.get(errorHandler(getView))

router
.route("/month")
.post(errorHandler(exportMonth))

router
.route("/week")

export default router;