//Global imports
import express from "express";

//Local imports
import { adminOnly} from "../../middlewares/middlewares.js";
import { getView } from "../../controllers/control/users.js";
import { errorHandler } from "../../helpers/Helpers.js";



const router = new express.Router();


router
.route("/")
.get(adminOnly,errorHandler(getView))



export default router;