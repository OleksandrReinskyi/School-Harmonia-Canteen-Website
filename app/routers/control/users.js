//Global imports
import express from "express";

//Local imports
import { getView, pupilsAdd, teachersAdd,teachersUpdate,teachersDelete, pupilsDelete, pupilsUpdate, pupilChangePrivilege, privilegeInsert, privilegeUpdate, privilegeDelete, shiftsDelete,  classesDelete, classesUpdateInsert, shiftsUpdateInsert} from "../../controllers/control/users.js";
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


router.route("/privileges")
.post(errorHandler(privilegeUpdate))
.put(errorHandler(privilegeInsert))
.delete(errorHandler(privilegeDelete))

router.route("/shifts")
.post(errorHandler(async (req,res,next)=>{
    await shiftsUpdateInsert(req,res,next,"update");
}))
.put(errorHandler(async (req,res,next)=>{
    await shiftsUpdateInsert(req,res,next,"insert");
}))
.delete(errorHandler(shiftsDelete))

router.route("/classes")
.post(errorHandler(async (req,res,next)=>{
    await classesUpdateInsert(req,res,next,"update");
}))
.put(errorHandler(async (req,res,next)=>{
    await classesUpdateInsert(req,res,next,"insert");
}))
.delete(errorHandler(classesDelete))

export default router;