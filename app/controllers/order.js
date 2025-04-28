import { SQLaccessTypes} from "../helpers/data.js";
import { orderingPastDeadline, successMessage, timeError, weekendForbiddenError } from "../helpers/ErrorMessages.js";
import {timeCheck, weekEndCheck } from "../helpers/Helpers.js";
import { checkOrderByParams } from "../models/sqlmodels.js";
import { getViewPupil, getViewTeacherAdmin, handleStudentDelete, handleStudentInsert, handleTeacherAdminDelete, handleTeacherAdminInsert } from "../services/order.js";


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
    let checkFunction;

    let message = successMessage;

    if(weekEndCheck(body.day,body.month,body.year)){
        res.status(weekendForbiddenError.code).send(weekendForbiddenError.message);
        return
    }

    if(!timeCheck(body.day,body.month,body.year)){
        if(info.access[SQLaccessTypes.orderForSelf]){
            res.status(timeError.code).send(timeError.message);
            return;
        }else if(info.access[SQLaccessTypes.orderForClass]){
            message = orderingPastDeadline;
        }

    }


    if(req.method == "DELETE"){
        checkFunction = (day,month,year,id)=>{!checkOrderByParams(day,month,year,id)}

        if(info.access[SQLaccessTypes.orderForClass] || info.access[SQLaccessTypes.orderForAll]){
            handleTeacherAdminDelete(body,checkFunction);
        }else if(info.access[SQLaccessTypes.orderForSelf]){
            handleStudentDelete(info.id,body,checkFunction)
        }
    }else if(req.method == "POST"){
        checkFunction = checkOrderByParams;
        if(info.access[SQLaccessTypes.orderForClass] || info.access[SQLaccessTypes.orderForAll]){
            handleTeacherAdminInsert(body,checkFunction);
        }else if(info.access[SQLaccessTypes.orderForSelf]){
            handleStudentInsert(info.id,body,checkFunction)
        }
    }

    res.status(message.code).send(message.message)
}
