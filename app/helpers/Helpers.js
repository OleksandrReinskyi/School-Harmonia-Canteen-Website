import { hourOrderLimit, minuteOrderLimit } from "./data.js";

/**
 * Adds zeros to the date for it to be shown in this format: xx.xx.xxxx
 * @returns {String}
 */



export function formatData(day,month,year){
    let formattedMoth = Number(month) + 1;

    let dayFin; 
    let yearFin;
    let monthFin;

    if(day == null){
        dayFin = "";
    }else{
        dayFin = (day<10 ? "0" + day : day) + "."
    }
    if(year == null){
        yearFin = ""
    }else{
        yearFin = `.${year}`
    }

    if(month == null){
        monthFin = ""
    }else{
        monthFin = (formattedMoth < 10 ? "0"+formattedMoth : formattedMoth) 
    }
    return `${dayFin}${monthFin}${yearFin}`
}



/**
 * Changes the given function this way:
 * try{
 * funct()
 * } catch(err){
 *  next(err)
 * }
 * For errors to be passed into error handler middleware.
 * @param {Function} func 
 * @returns {Function}
 */

export function errorHandler(func){
    return (req,res,next)=>{
        try{
            let result = func(req,res,next);
            if(result instanceof Promise){
                result.catch(next)
            }
        }catch(err){
            next(err)
        }
    }
}

/**
 * Checks if user can have an order the day they accessed or not (time limit - 9 a.m each day)
 * @returns {Boolean}
 */

export function timeCheck(dayAccessed,monthAccessed,yearAccessed){ 
    const dateNow = (new Date(new Date().toLocaleString('en-US', { timeZone: 'EET' }))).getTime();
    let dateAccessed = (new Date(yearAccessed, monthAccessed, dayAccessed, hourOrderLimit,minuteOrderLimit)).getTime();

    if(dateNow>dateAccessed){
        return false;
    }
    return true;
}   


export function weekEndCheck(day,month,year){
    let currDate = (new Date(year,month,day)).getDay();
    if(currDate == 0|| currDate == 6){ // eg if the day is the weekend day;
        return true;
    }
    return false;
}



