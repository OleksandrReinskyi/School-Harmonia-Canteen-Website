import { formatErrors, formatSciptWarning } from "../../../../helpers/ErrorMessages.js";
import { formatDecimalInput } from "../../../../helpers/Helpers.js";

console.log(window.serverData)

class Helpers{
    constructor(){}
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
        this.row = document.createElement("tr")
    }

    render(){
        this.row.innerHTML = "";
        let elem = `<th>${this.data.id}</th>`;

        for(let i in this.data){

            if(i == "view" || i == "id") continue
            elem += `<th><input name="${i}" class="row_${i}" type="${i == "color" ? "color":"text"}" value="${this.data[i]}"></th>`
        }
        elem +=`<th><button data-type="deleteElem">Видалити</button></th>`;

        this.row.insertAdjacentHTML("beforeend",elem)
        this.row.setAttribute("data-id",this.data.id)
    }
}
class Table{
    constructor(table,reqUrl,elementKeys){
        this.currentPrivilege = [],
        this.table = table,
        this.url = reqUrl,
        this.elementKeys = elementKeys,

        this.privilegedBody = this.table.querySelector("tbody"),

        this.table.addEventListener("input",this.handleChange.bind(this))
        this.table.addEventListener("click",this.handleClick.bind(this))

        this.insertArr = [],
        this.updateArr = [],
        this.deleteArr = []
    }

    handleChange(event){
        let input = event.target;
        let nameOfInput = input.getAttribute("name")

        if(nameOfInput=="price"){
            input.value = formatDecimalInput(input.value)
        }

        let id = input.closest("tr").getAttribute("data-id");
        let updatedElem = this.currentPrivilege.find((elem)=>elem.id == id);
        updatedElem[nameOfInput] = input.value;

        if(this.insertArr.findIndex((elem)=>elem.id==id)==-1){
            Helpers.deleteElementById(this.updateArr,id)
            this.updateArr.push(updatedElem);
        }


        logger(this)

    }

    handleClick(event){
        let attribute = event.target.getAttribute("data-type");
        if(attribute == "deleteElem"){
            event.preventDefault();
            this.deleteElement(event.target)
        }else if (attribute == "addElem"){
            event.preventDefault()

            let sample = {};
            for(let i of this.elementKeys){
                sample[i] = undefined
            }

            this.addElement(sample)
            this.renderAll()
        }else if(attribute == "submitRequest"){
            event.preventDefault();
            this.sendAllRequests();
        }
    }

    deleteElement(elem){
        if(prompt("Ви точно бажаєте видалити цей елемент? Напишіть 'ВИДАЛИТИ' для цього.") != "ВИДАЛИТИ"){
            return;
        }

        let id = Number(elem.closest("tr").getAttribute("data-id"));

        let deletedFromInsertArr = Helpers.deleteElementById(this.insertArr,id)

        Helpers.deleteElementById(this.updateArr,id)

        let deleted = Helpers.deleteElementById(this.currentPrivilege,id)
        if(!deleted){
            throw formatSciptWarning("Такого об'єкту немає в даних!")
        }

        deleted.view.row.remove();

        if(!deletedFromInsertArr){
            this.deleteArr.push(id);
        }
        
        logger(this)
    }

    addElement(obj){

        let element;
        if(!obj.id){
            obj.id = Math.max(...this.currentPrivilege.map(elem=>elem.id)) + 1;
            element = new Data(obj)
            this.insertArr.push(element);
        }else{
            element = new Data(obj)
        }
        element.createView()
        element.view.render()
        this.currentPrivilege.push(element)
        this.privilegedBody.insertAdjacentElement("beforeend",element.view.row)

        logger(this)
    }   

    addElements(array){
        for(let item of array){
            this.addElement(item);
        }
    }

    renderAll(){
        for(let i of this.currentPrivilege){
            i.view.render();
        }
    }

    async request(data,url,type){
        console.log(data)
        let response = await fetch(url,{
            method:type,
            credentials:"include",
            body:JSON.stringify(data),
            headers:{
                "Content-Type":"application/json"
            }
        })

        if(!response.ok){
            throw await formatErrors(response)
        }else{
            alert(await response.text())
        }
    }

    async sendAllRequests(){
        if(this.deleteArr.length !=0) await this.request(this.deleteArr,this.url,"DELETE")

        if(this.updateArr.length !=0) await this.request(this.formatArrForRequest(this.updateArr),this.url,"POST")

        if(this.insertArr.length !=0) await this.request(this.formatArrForRequest(this.insertArr),this.url,"PUT")
    }

    formatArrForRequest(arr){
        let formatted = [];
        console.log(arr)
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
            console.log(i)
            this[i] = obj[i] ? obj[i] : ( i == "price" ? 0 : "");
        }
        this.view = null;
    }

    createView(){
        this.view = new View(this)
    }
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


let privilegedObj = new Table(privilegeTable,"users/privileges",samplePrivilegeKeys)
privilegedObj.addElements(data.privileges)

let classObj = new Table(classTable,"users/classes",sampleClassKeys);
classObj.addElements(data.classes)

let shiftObj = new Table(shiftTable,"users/shifts",sampleShiftKeys);
shiftObj.addElements(data.shifts)


function logger(obj){
    console.log("InsertArr: ", obj.insertArr)
    console.log("CurrentArr: " , obj.currentPrivilege)
    console.log("UpdateArr: ",obj.updateArr)
    console.log("DeleteArr: ", obj.deleteArr)
}