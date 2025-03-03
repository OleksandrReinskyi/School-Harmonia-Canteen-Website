//Global imports
import express from "express";

//Local imports
import { adminOnly} from "../../middlewares/middlewares.js";
import { getView, retrieveBackup } from "../../controllers/control/database.js";
import { errorHandler } from "../../helpers/Helpers.js";




const router = new express.Router();


router
.route("/")
.get(adminOnly,errorHandler(getView))
.post(adminOnly, errorHandler(retrieveBackup))



export default router;