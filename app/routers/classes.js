//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { getAllClasses } from "../controllers/classes.js";
import {checkAccessWrapper } from "../middlewares/middlewares.js";
import { SQLaccessTypes } from "../helpers/data.js";


const router = new express.Router();


router
.route("/")
.get(checkAccessWrapper(SQLaccessTypes.orderForAll),errorHandler(getAllClasses))

export default router;