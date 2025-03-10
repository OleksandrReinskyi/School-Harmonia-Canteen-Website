//Global imports
import express from "express";

//Local imports
import { getView, studentsAdd, teachersAdd,teachersUpdate,teachersDelete} from "../../controllers/control/users.js";
import { errorHandler } from "../../helpers/Helpers.js";
import { checkAccessWrapper } from "../../middlewares/middlewares.js";
import { SQLaccessTypes } from "../../helpers/data.js";



const router = new express.Router();

router.use(checkAccessWrapper(SQLaccessTypes.users))

router
.route("/")
.get(errorHandler(getView))

router.route("/students")
.post(errorHandler(studentsAdd))
.delete()

router.route("/teachers")
.post(errorHandler(teachersUpdate))
.delete(errorHandler(teachersDelete))
.put(errorHandler(teachersAdd))


export default router;