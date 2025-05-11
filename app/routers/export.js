//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { getView, exportData} from "../controllers/export.js";



const router = new express.Router();

router
.route("/")
.get(errorHandler(getView))
.post(errorHandler(exportData))




export default router;