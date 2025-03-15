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
        let text = `${months[i]} ${j}`
        let value = currDate.toISOString();
        MonthSelect.insertAdjacentHTML("afterbegin",createMonth(text,value))
    }
    renderWeeks({target:MonthSelect})
}

function createMonth(text,value){
    return `<option value="${value}" class="">${text}</option>`
}

function renderWeeks(event){
    WeekSelect.innerHTML = "";
    
    let date = new Date(event.target.value);
    date.setDate(1);
    let dayOfWeek = formaDayOfTheWeek(date.getDay()) 
    
    while(dayOfWeek!=0){
        date.setDate(date.getDate()-1)
        dayOfWeek = formaDayOfTheWeek(date.getDay());
    }

    for(let i = 0;i<5;i++){
        let temp = new Date(date);
        let start = temp;
        date.setDate(date.getDate()+7);//narrow down to 5 days and solve problem of not knowing from which date to start
        let end = date;
        let text = `${start.toLocaleDateString("uk").replace(/\.\d+$/,"")} - ${end.toLocaleDateString("uk").replace(/\.\d+$/,"")}`

        WeekSelect.insertAdjacentHTML("afterbegin",createWeek(start,end,text)); 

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