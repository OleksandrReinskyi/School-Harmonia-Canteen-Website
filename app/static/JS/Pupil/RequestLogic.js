import {scriptError, timeError} from "../../../helpers/ErrorMessages.js"
let {ordered,menu} = window.serverData;

const form = document.getElementById("order");
const orderStatus =  document.getElementById("order__status");
const orderSubmit = document.getElementById("order__submit");

let orderedStatusMessage = "Замовлено!";
let orderedSubmitMessage = "Відмінити замовлення"
let notOrderedSubmitMessage = "Замовити"
let notOrderedMessage = "НЕ замовлено!";

function changeOrderInfo(ordered){
    if(ordered == true){
        orderStatus.innerText = orderedStatusMessage;
        orderStatus.classList.add(".status__ordered");
        orderSubmit.innerText = orderedSubmitMessage;
        orderStatus.classList.add(".submit__ordered");
    }else if(ordered == false){
        orderStatus.innerText = notOrderedMessage;
        orderStatus.classList.remove(".status__ordered");
        orderSubmit.innerText = notOrderedSubmitMessage;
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
    if(!response.ok){
        throw new Error(await response.text())
    }else{
        return await response.text()
    }

}


changeOrderInfo(ordered);

async function formSubmit(event){
    event.preventDefault();
    try{
        if(ordered == true){
            await sendRequest("DELETE");
            ordered = false;
            changeOrderInfo(ordered)
        }else if(ordered == false){
            await sendRequest("POST");
            ordered = true;
            changeOrderInfo(ordered)
        }
    }catch(e){
        if(e.message == timeError.message){
            alert(e.message)
        }else{
            console.error(e)
            alert(scriptError(e));
        }

    }
}

form.addEventListener("submit", formSubmit);