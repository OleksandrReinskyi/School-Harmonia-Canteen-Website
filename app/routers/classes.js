//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { getAllClasses } from "../controllers/classes.js";
import { adminOnly } from "../middlewares/middlewares.js";


const router = new express.Router();


router
.route("/")
.get(adminOnly,errorHandler(getAllClasses))

export default router;