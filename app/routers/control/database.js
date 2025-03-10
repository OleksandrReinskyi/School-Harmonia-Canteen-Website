//Global imports
import express from "express";

//Local imports
import { checkAccessWrapper} from "../../middlewares/middlewares.js";
import { getView, retrieveBackup } from "../../controllers/control/database.js";
import { errorHandler } from "../../helpers/Helpers.js";
import { SQLaccessTypes } from "../../helpers/data.js";




const router = new express.Router();

router.use(checkAccessWrapper(SQLaccessTypes.db))

router
.route("/")
.get(errorHandler(getView))
.post(errorHandler(retrieveBackup))



export default router;