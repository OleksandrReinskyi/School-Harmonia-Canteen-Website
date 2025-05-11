import {checkForRedirect, displaySuccess, formatErrors, setUpErrorHandling} from "../../../helpers/ErrorMessages.js"
let {ordered,menu} = window.serverData;

const form = document.getElementById("order");
const orderStatus =  document.getElementById("order__status");
const orderSubmit = document.getElementById("order__submit");

let orderedStatusMessage = "Замовлено!";
let orderedSubmitMessage = `<span class="item__standOut">Скасувати</span> замовлення`
let notOrderedSubmitMessage = "Замовити"
let notOrderedMessage = `<span class="item__standOut">НЕ</span> замовлено!`;

function changeOrderInfo(ordered){
    if(ordered == true){
        orderStatus.innerHTML = orderedStatusMessage;
        orderStatus.classList.add(".status__ordered");
        orderSubmit.innerHTML = orderedSubmitMessage;
        orderStatus.classList.add(".submit__ordered");
    }else if(ordered == false){
        orderStatus.innerHTML = notOrderedMessage;
        orderStatus.classList.remove(".status__ordered");
        orderSubmit.innerHTML = notOrderedSubmitMessage;
        orderStatus.classList.remove(".submit__ordered");
    }
}

async function sendRequest(type) {
    let obj ={};
    obj.day = menu.info.day;
    obj.month = menu.info.month;
    obj.year = menu.info.year;

    let response = await fetch("/order",{
        method:type,
        body:JSON.stringify(obj),
        headers:{
            "Content-Type":"application/json;charset=utf-8"
        }
    })
    checkForRedirect(response,window);

    if(!response.ok){
        throw await formatErrors(response)
    }else{
        displaySuccess(await response.text(),document)
    }

}

async function formSubmit(event){
    event.preventDefault();
    if(ordered == true){
        await sendRequest("DELETE");
        ordered = false;
        changeOrderInfo(ordered)
    }else if(ordered == false){
        await sendRequest("POST");
        ordered = true;
        changeOrderInfo(ordered)
    }

}

setUpErrorHandling(window)

changeOrderInfo(ordered);
form.addEventListener("submit", formSubmit);