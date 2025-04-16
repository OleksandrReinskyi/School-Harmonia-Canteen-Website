//Global imports
import express from "express";

//Local imports
import { errorHandler } from "../helpers/Helpers.js";
import { changePasword, getView, changePupilsPassword} from "../controllers/profile.js";
import { SQLaccessTypes } from "../helpers/data.js";
import { checkAccessWrapper } from "../middlewares/middlewares.js";



const router = new express.Router();


router
.route("/")
.get(errorHandler(getView))
.post(errorHandler(changePasword))

router
.route("/pupilsPass")
.post(checkAccessWrapper(SQLaccessTypes.changePasswordClass),errorHandler(changePupilsPassword))


export default router;