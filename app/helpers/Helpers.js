
let hourOrderLimit = 9;
let minuteOrderLimit = 15;
/**
 * Adds zeros to the date for it to be shown in this format: xx.xx.xxxx
 * **The name must be "formatDate", but at the time of noticing it, this function is being used in various different places, so renaming it there would be a pain in the ass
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
    if(currDate == 0 || currDate == 6){ // eg if the day is the weekend day;
        return true;
    }
    return false;
}

/**
 * Formats day of the week got by using date.getDay() into ukrainian format (sunday is the last day of the week and = 6; monday = 0);
 */

export function formaDayOfTheWeek(day){
    let formatted = (day == 0 ? 7: day );
    return (formatted-1);
}

export function formatDecimalInput(value){
    let val = value.replace(/[^0-9.]/g, ""); 
    let parts = val.split(".");
    if (parts.length >= 2) {
        let afterDot = parts[1].slice(0,2);
        val = parts[0] + "." + afterDot;
    }
    return Number(val);
}


export function formatClassesByParallel(allClasses){
    let data = {};
    for(let item of allClasses){
        let par = item._name.replace(/\-.+/g,"");
        data[par] ? data[par].push(item) : data[par] = [item];
    }
    return data;
}


