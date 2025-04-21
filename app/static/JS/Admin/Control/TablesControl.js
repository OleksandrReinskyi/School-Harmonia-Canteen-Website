import { checkForRedirect, displaySuccess, formatErrors, formatSciptWarning } from "../../../../helpers/ErrorMessages.js";
import { formatDecimalInput } from "../../../../helpers/Helpers.js";

class Helpers{
    constructor(){}
    //Deletes element if it exists and returns it
    static deleteElementById(arr,id){
        let pos = arr.findIndex((elem)=> elem.id == id);
        if(pos!=-1){
            return (arr.splice(pos,1))[0]; 
        }

    }
}

class View{
    constructor(data){
        this.data = data;
        this.row = document.createElement("div")
        this.row.classList.add("table__row")
    }

    /**
     * Renders table with inputs based on fields in data class
     */
    render(){
        this.row.innerHTML = "";
        let elem = `<div class="table__cell cell__number">${this.data.id}</div>`;

        for(let i in this.data){
            if(i == "view" || i == "id") continue
            elem += `<div class="table__cell cell__${i.replace("_","")}" ><input name="${i}" type="${i == "color" ? "color":"text"}" value="${this.data[i]}"></div>`
        }
        elem +=`<div class="table__cell cell__button"><button data-type="deleteElem">X</button></div>`;

        this.row.insertAdjacentHTML("beforeend",elem)
        this.row.setAttribute("data-id",this.data.id)
    }
}
class Table{
    constructor(table,reqUrl,elementKeys){
        this.currentElements = [],
        this.table = table,
        this.url = reqUrl, // a url where requests should be submitted
        this.elementKeys = elementKeys, // blueprint of expected keys

        this.privilegedBody = this.table.querySelector(".table__body"),

        this.table.addEventListener("input",this.handleChange.bind(this))
        this.table.addEventListener("click",this.handleClick.bind(this))

        this.insertArr = [],
        this.updateArr = [],
        this.deleteArr = []
    }


    /**
     * Updates element's data based on user input and adds it to the update array if it doesn't exist in insertArray (if element is inserted during this session and wasn't commited)
     */

    handleChange(event){
        let input = event.target;
        let nameOfInput = input.getAttribute("name")

        if(nameOfInput=="price"){
            input.value = formatDecimalInput(input.value)
        }

        let id = input.closest(".table__row").getAttribute("data-id");
        let updatedElem = this.currentElements.find((elem)=>elem.id == id);
        updatedElem[nameOfInput] = input.value;

        if(this.insertArr.findIndex((elem)=>elem.id==id)==-1){
            Helpers.deleteElementById(this.updateArr,id)
            this.updateArr.push(updatedElem);
        }


    }


    /**
     * Uses event bubbling to intercept clicks on child elements of the table.  
     * @param {*} event 
     */

    handleClick(event){
        let attribute = event.target.getAttribute("data-type");
        if(attribute == "deleteElem"){
            event.preventDefault();
            this.deleteElement(event.target)
        }else if (attribute == "addElem"){
            event.preventDefault()

            let sample = {};
            for(let i of this.elementKeys){ // adding new element requires all keys to be present (bc they are made and rendered based on input objects) and all of them be equal to undefined
                sample[i] = undefined
            }

            this.addElement(sample)
            this.renderAll()
        }else if(attribute == "submitRequest"){
            event.preventDefault();
            this.sendAllRequests();
        }
    }

    /**
     * Deletes element from view and from appropriate arrays.
     * @param {Element} elem - event.target when the button is clicked
     */

    deleteElement(elem){
        if(prompt("Ви точно бажаєте видалити цей елемент? Напишіть 'ВИДАЛИТИ' для цього.") != "ВИДАЛИТИ"){
            return;
        }

        let id = Number(elem.closest(".table__row").getAttribute("data-id"));

        let deletedFromInsertArr = Helpers.deleteElementById(this.insertArr,id)

        Helpers.deleteElementById(this.updateArr,id)

        let deleted = Helpers.deleteElementById(this.currentElements,id)
        if(!deleted){
            throw formatSciptWarning("Такого об'єкту немає в даних!")
        }

        deleted.view.row.remove();

        if(!deletedFromInsertArr){ // only add if element was present from the start
            this.deleteArr.push(id);
        }
        
    }

    /**
     * If element already exists in DB adds it to currentElementsArr and renders view. If not, creates id for it and adds it to insertArr.
     * @param {Object} obj
     */
    addElement(obj){

        let element;
        if(!obj.id){
            obj.id = Math.max(...this.currentElements.map(elem=>elem.id)) + 1;
            element = new Data(obj)
            this.insertArr.push(element);
        }else{
            element = new Data(obj)
        }
        element.createView()
        element.view.render()
        this.currentElements.push(element)
        this.privilegedBody.insertAdjacentElement("beforeend",element.view.row)
    }   

    addElements(array){
        for(let item of array){
            this.addElement(item);
        }
    }

    renderAll(){
        for(let i of this.currentElements){
            i.view.render();
        }
    }

    async request(data,url,type){
        let response = await fetch(url,{
            method:type,
            credentials:"include",
            body:JSON.stringify(data),
            headers:{
                "Content-Type":"application/json"
            }
        })
        checkForRedirect(response,window);

        if(!response.ok){
            throw await formatErrors(response)
        }else{
            displaySuccess(await response.text(),document);
        }
    }

    async sendAllRequests(){
        if(this.deleteArr.length !=0){
            await this.request(this.deleteArr,this.url,"DELETE")
            this.deleteArr.length = 0;
        }

        if(this.updateArr.length !=0){ 
            await this.request(this.formatArrForRequest(this.updateArr),this.url,"POST")
            this.updateArr.length = 0;
        }

        if(this.insertArr.length !=0){
            await this.request(this.formatArrForRequest(this.insertArr),this.url,"PUT")
            this.insertArr.length = 0; // clear insertArr so that in case of further submissions there were not any dublicate id entries 
        } 
    }

    /**
     * Excludes recursive linking from objects by making surface level shallow copy
     */
    formatArrForRequest(arr){ 
        let formatted = [];
        for(let i of arr){
            let obj = {}
            for(let key in i){
                if(key == "view") continue
                obj[key] = i[key]
            }
            formatted.push(obj)
        }

        return formatted;
    }
}

class Data{
    constructor(obj){
        for(let i in obj){
            this[i] = obj[i] ? obj[i] : ( i == "price" ? 0 : "");
        }
        this.view = null;
    }

    createView(){
        this.view = new View(this)
    }
}

async function sendBackUpRequest(){
    let response = await fetch("/control/database/backup",{
        credentials:'include',
        method:"GET"
    })

    alert(await response.text())
}

const data = window.serverData;

const privilegeTable = document.querySelector("#privilege__table");
const classTable = document.querySelector("#class__table");
const shiftTable = document.querySelector("#shift__table");

/**
 * Must have the same structure and the same keys as data received from the server
 */
let samplePrivilegeKeys = ["id","_name","color","price"]
let sampleClassKeys = ["id","_name","shift_id"]
let sampleShiftKeys = ["id","_name"]

document.addEventListener("DOMContentLoaded",(event)=>{
    let privilegedObj = new Table(privilegeTable,"users/privileges",samplePrivilegeKeys)
    privilegedObj.addElements(data.privileges)
    
    let classObj = new Table(classTable,"users/classes",sampleClassKeys);
    classObj.addElements(data.classes)
    
    let shiftObj = new Table(shiftTable,"users/shifts",sampleShiftKeys);
    shiftObj.addElements(data.shifts)

    // if(confirm("Чи ви бажаєте зробити резервну копію бази даних?")){ // make backup if some major changes may occur
    //     sendBackUpRequest()
    // }
})

