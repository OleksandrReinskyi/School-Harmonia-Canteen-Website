//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { checkAccessWrapper } from "../middlewares/middlewares.js";
import { getView } from "../controllers/dashboard.js";
import { SQLaccessTypes} from "../helpers/data.js";





const router = new express.Router();


router
.route("/")
.get(checkAccessWrapper(SQLaccessTypes.dashboard),errorHandler(getView))



export default router;