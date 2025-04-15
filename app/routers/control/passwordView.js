//Global imports
import express from "express";

//Local imports
import { checkAccessWrapper} from "../../middlewares/middlewares.js";


import { SQLaccessTypes } from "../../helpers/data.js";
import { errorHandler } from "../../helpers/Helpers.js";
import { getPassword } from "../../controllers/control/passwordView.js";


const router = new express.Router();

router.use(checkAccessWrapper(SQLaccessTypes.viewPassword))

router
.route("/")
.post(errorHandler(getPassword))


export default router;