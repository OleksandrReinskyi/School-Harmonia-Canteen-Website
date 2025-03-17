import { setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import {formatData,weekEndCheck} from "../../helpers/Helpers.js"

const table = document.querySelector("#table__body");
let currentMonthTag = document.querySelector("#current__month");
let buttonPrev = document.querySelector("#button__prev");
let buttonNext = document.querySelector("#button__next");

/**
 * Loads a visual calendar with each cell being a link to order/date... page. Handles admin differences 
 */

const months = [
    "Січень",   
    "Лютий",    
    "Березень", 
    "Квітень",  
    "Травень",  
    "Червень",  
    "Липень",   
    "Серпень",  
    "Вересень", 
    "Жовтень",  
    "Листопад", 
    "Грудень"   
];

let numberOfRows = 6;

const date = new Date();
date.setUTCHours(0,0,0);

export let currentMonth = date.getMonth();
export let currentYear = date.getFullYear();


/**
 * Renders a calendar where weekends are omitted
 * @param {Number} currMonth 
 * @param {Number} currYear 
 */
function loadTable(currMonth,currYear){
    table.innerHTML = "";

    let firstDayOfMonth = ((new Date(currYear,currMonth,1)).getDay())-1 // the day of the week of the first day of month
    let lastDateOfMonth = ((new Date(currYear,currMonth+1,0)).getDate()); // the number of days in month

    if(firstDayOfMonth == -1) firstDayOfMonth = 6;

    let dayOfMonth = 1;
    for(let rowNumber = 0; rowNumber<numberOfRows;rowNumber++){
        let row = document.createElement("tr");
        
        for(let dayNumber = 0; dayNumber<7;dayNumber++){

            let cell;
            if((rowNumber==0 && dayNumber<firstDayOfMonth) || dayOfMonth>lastDateOfMonth){ // create cells for days that are not in the current month to keep calendar with rectangular shape
                cell = createCell()
            }else{
                if(weekEndCheck(dayOfMonth,currMonth,currYear)){
                    dayOfMonth = dayOfMonth+1;
                    continue;
                }else{
                    cell = createCell(dayOfMonth, currMonth,currYear)
                }
                dayOfMonth = dayOfMonth+1;
            }

            row.insertAdjacentElement("beforeend",cell);
        }
        
        table.appendChild(row);
    }
    currentMonthTag.innerHTML = `${months[currentMonth]} ${currYear} року`;
}



function createCell(day,month,year){
    let cell = document.createElement("th");
    if(day){
        let href = `/order?day=${day}&month=${month}&year=${year}`;
        let text = formatData(day,month,year);

        let link = document.createElement("a")
        link.setAttribute("href",href);
        link.innerText = text;
        
        // e.g if we are in admin mode display a prompt for user to choose where to go
        if(window.displayPrompt){ 
            link.addEventListener("click",window.displayPrompt) // a function that is created in modeSwitch.js
        }

        let cellDate = new Date(year,month,day+1);
        cellDate.setUTCHours(0,0,0,0,0,0);

        let currentDate = new Date();
        currentDate.setUTCHours(0,0,0,0,0,0);

        if(cellDate.getTime() == currentDate.getTime()){ // mark current day for convenience
            cell.classList.add("today");
        }

        cell.insertAdjacentElement("beforeend",link)
    }
    return cell;
}


setUpErrorHandling(window)


loadTable(currentMonth,currentYear)

buttonNext.addEventListener("click",(event)=>{
    if(currentMonth==11){
        currentMonth=0;
        currentYear++;
    }else{
        currentMonth++;
    }

    loadTable(currentMonth,currentYear)
})
buttonPrev.addEventListener("click",(event)=>{
    if(currentMonth==0){
        currentMonth=11;
        currentYear--;
    }else{
        currentMonth--;
    }

    loadTable(currentMonth,currentYear)
})