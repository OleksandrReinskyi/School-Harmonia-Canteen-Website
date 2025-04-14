import { SQLaccessTypes} from "../helpers/data.js";
import { successMessage, timeError, weekendForbiddenError } from "../helpers/ErrorMessages.js";
import { timeCheck, weekEndCheck } from "../helpers/Helpers.js";
import { checkOrderByParams } from "../models/sqlmodels.js";
import { deleteOrder, insertOrder } from "../models/sqlqueries.js";
import { getViewPupil, getViewTeacherAdmin, handleStudentRequest, handleTeacherAdminRequest } from "../services/order.js";


/**
 * Sends an aprropriate view for the user for certain day.
 */

export async function getView(req,res) {
    let info = res.locals.info
    let {day,month,year} = req.query;

    if(weekEndCheck(day,month,year)){
        res.status(weekendForbiddenError.code).send(weekendForbiddenError.message);
        return;
    }

    let userId = info.id; 
    let userType = info.user_type;


    let clientData = {};

    clientData.toString = function(){
        return JSON.stringify(this);
    }

    if(info.access[SQLaccessTypes.orderForSelf]){
        await getViewPupil(req,res,clientData,day,month,year,userId)
 
    }
    
    if(info.access[SQLaccessTypes.orderForAll]){
        await getViewTeacherAdmin(req,res,day,month,year,req.query.class,clientData)
    }else if(info.access[SQLaccessTypes.orderForClass]){
        await getViewTeacherAdmin(req,res,day,month,year,info.class_tutor,clientData)

    }

}


/**
 * Handles delete/post request on /order from users;
 * --WARNING-- Admin can make an order anytime
 * @param {*} req 
 * @param {*} res 
 */

export async function requestFromUser(req,res){ 
    let info = res.locals.info;
    let body = req.body;
    let query;
    let checkFunction;

    if(weekEndCheck(body.day,body.month,body.year)){
        res.status(weekendForbiddenError.code).send(weekendForbiddenError.message);
        return
    }

    if(req.method == "DELETE"){
        query = deleteOrder;
        checkFunction = (day,month,year,id)=>{!checkOrderByParams(day,month,year,id)}
    }else if(req.method == "POST"){
        query = insertOrder;
        checkFunction = checkOrderByParams;
    }


    if(!timeCheck(body.day,body.month,body.year) && (!info.access[SQLaccessTypes.orderForAll])){
        res.status(timeError.code).send(timeError.message);
        return;
    }
    if(info.access[SQLaccessTypes.orderForClass] || info.access[SQLaccessTypes.orderForAll]){
        handleTeacherAdminRequest(body,query,checkFunction);
    }else if(info.access[SQLaccessTypes.orderForSelf]){
        handleStudentRequest(info.id,body,query,checkFunction)
    }

    res.status(successMessage.code).send(successMessage.message)
}
