//Global imports
import express from "express";

//Local imports
import { getView, pupilsAdd, teachersAdd,teachersUpdate,teachersDelete, pupilsDelete, pupilsUpdate, pupilChangePrivilege} from "../../controllers/control/users.js";
import { errorHandler } from "../../helpers/Helpers.js";
import { checkAccessWrapper } from "../../middlewares/middlewares.js";
import { SQLaccessTypes } from "../../helpers/data.js";



const router = new express.Router();

router.use(checkAccessWrapper(SQLaccessTypes.users))

router
.route("/")
.get(errorHandler(getView))

router.route("/students")
.put(errorHandler(pupilsAdd))
.delete(errorHandler(pupilsDelete))
.post(errorHandler(pupilsUpdate))

router.route("/studentsPrivilege")
.post(errorHandler(pupilChangePrivilege))

router.route("/teachers")
.post(errorHandler(teachersUpdate))
.delete(errorHandler(teachersDelete))
.put(errorHandler(teachersAdd))


export default router;