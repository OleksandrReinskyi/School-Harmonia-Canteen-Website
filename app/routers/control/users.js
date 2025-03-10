//Global imports
import express from "express";

//Local imports
import { adminOnly} from "../../middlewares/middlewares.js";
import { getView, studentsAdd, teachersAdd,teachersUpdate,teachersDelete} from "../../controllers/control/users.js";
import { errorHandler } from "../../helpers/Helpers.js";



const router = new express.Router();


router
.route("/")
.get(adminOnly,errorHandler(getView))

router.route("/students")
.post(errorHandler(studentsAdd))
.delete()

router.route("/teachers")
.post(errorHandler(teachersUpdate))
.delete(errorHandler(teachersDelete))
.put(errorHandler(teachersAdd))


export default router;