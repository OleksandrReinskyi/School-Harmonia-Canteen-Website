//Global imports
import express from "express";

//Local imports
import { checkAccessWrapper} from "../../middlewares/middlewares.js";
import { backupDB, getView, retrieveBackup } from "../../controllers/control/database.js";
import { errorHandler } from "../../helpers/Helpers.js";
import { SQLaccessTypes } from "../../helpers/data.js";
import { backupDBOnce } from "../../services/control/database.js";




const router = new express.Router();

router.use(checkAccessWrapper(SQLaccessTypes.db))

router
.route("/")
.get(errorHandler(getView))
.post(errorHandler(retrieveBackup))

router
.route("/backup")
.get(errorHandler(backupDB))

export default router;