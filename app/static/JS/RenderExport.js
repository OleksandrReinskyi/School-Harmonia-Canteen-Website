import { setUpErrorHandling } from "../../helpers/ErrorMessages.js";
import { formaDayOfTheWeek } from "../../helpers/Helpers.js";

const MonthSelect = document.querySelector("#month__select");
const WeekSelect = document.querySelector("#week__select");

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


/**
 * Renders months in range [curren-4,current+1] as options in select menu.
 */
function renderMonths(){
    MonthSelect.innerHTML = "";

    let currMonth = (new Date()).getMonth() + 1; // render one month after current month to be able to select weeks that end in the next month
    let currYear = (new Date()).getFullYear();
    for(let i = currMonth, j = currYear, count = currMonth; count > (currMonth-5);count--,i--){
        if(i==-1){
            j--;
            i = 11;
        }
        let currDate = new Date(j,i,2); // number 2 must be present, otherwise the factual month = month in text - 1
        currDate.setUTCHours(0,0,0) 
        let text = `${months[i]} ${j}`
        let value = currDate.toISOString();
        MonthSelect.insertAdjacentHTML("afterbegin",createMonth(text,value))
    }
    renderWeeks({target:MonthSelect})
}

function createMonth(text,value){
    return `<option value="${value}" class="">${text}</option>`
}


/**
 * Renders weeks that belong to the selected month 
 */

function renderWeeks(event){
    WeekSelect.innerHTML = "";
    
    let date = new Date(event.target.value);

    let dayOfWeek = formaDayOfTheWeek(date.getUTCDay()) 
    
    while(dayOfWeek!=0){ // go back untill its monday according to ukrainian format
        date.setUTCDate(date.getUTCDate()-1)
        dayOfWeek = formaDayOfTheWeek(date.getUTCDay());
    }

    for(let i = 0;i<5;i++){ // render data for 5 weeks that belong to the selected month 
        date.setUTCHours(0,0,0)
        let temp = new Date(date);

        let start = temp;
        date.setUTCDate(date.getUTCDate()+5); // the friday is considered the end of the school week 

        let end = new Date(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate());
        end.setUTCHours(0,0,0) 

        let text = `${start.toLocaleDateString("uk").replace(/\.\d+$/,"")} - ${end.toLocaleDateString("uk").replace(/\.\d+$/,"")}`

        WeekSelect.insertAdjacentHTML("afterbegin",createWeek(start,end,text)); 
        date.setUTCDate(date.getUTCDate()+2) // add two more days to go to the next monday
    }   
}

function createWeek(start,end,text){
    return `<option value="${start.getTime()}__${end.getTime()}" class="week__value">${text}</option>`
}

function setUpDocument(event){
    renderMonths();
    MonthSelect.addEventListener("change",renderWeeks)
}


document.addEventListener("DOMContentLoaded",setUpDocument)


setUpErrorHandling(window)