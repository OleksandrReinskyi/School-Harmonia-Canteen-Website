//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import {checkAccessWrapper } from "../middlewares/middlewares.js";
import { SQLaccessTypes } from "../helpers/data.js";
import { getView } from "../controllers/export.js";



const router = new express.Router();

router
.route("/")
.get(checkAccessWrapper(SQLaccessTypes.export),errorHandler(getView))

router
.route("/month")

router
.route("/week")

export default router;