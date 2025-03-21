import { formatErrors, formatSciptWarning } from "../../../../helpers/ErrorMessages.js";
import { formatDecimalInput } from "../../../../helpers/Helpers.js";

class Helpers{
    constructor(){}
    static deleteElementById(arr,id){
        let pos = arr.findIndex((elem)=> elem.id == id);
        if(pos!=-1){
            return (arr.splice(pos,1))[0];
        }

    }
}

class PrivilegeView{
    constructor(privilegeData){
        this.data = privilegeData;
        this.row = document.createElement("tr")
    }

    render(){
        this.row.innerHTML = "";
        let elem = `
            <th>${this.data.id}</th>
            <th><input name="_name" class="row__name" type="text" value="${this.data._name}"></th>
            <th><input name="color" class="row__color" type="color" value="${this.data.color}"></th>
            <th><input name="price" class="row__price" value="${this.data.price}"></th>
            <th><button data-type="deleteElem">Видалити</button></th>`
        this.row.insertAdjacentHTML("beforeend",elem)
        this.row.setAttribute("data-id",this.data.id)
    }
}
class PrivilegeTable{
    constructor(table){
        this.currentPrivilege = [],
        this.table = table,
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
            this.deletePrivilege(event.target)
        }else if (attribute == "addElem"){
            event.preventDefault()
            this.addPrivilege({})
            this.renderAll()
        }else if(attribute == "submitRequest"){
            event.preventDefault();
            this.sendAllRequests();
        }
    }

    deletePrivilege(elem){
        if(!confirm("Ви точно бажаєте видалити цей елемент?")){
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

    addPrivilege(privilege){

        let element;
        if(!privilege.id){
            privilege.id = Math.max(...this.currentPrivilege.map(elem=>elem.id)) + 1;
            element = new PrivilegeData(privilege)
            this.insertArr.push(element);
        }else{
            element = new PrivilegeData(privilege)
        }

        element.createView()
        this.currentPrivilege.push(element)
        this.privilegedBody.insertAdjacentElement("beforeend",element.view.row)

        logger(this)
    }   

    addPrivileges(array){
        for(let item of array){
            this.addPrivilege(item);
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
        if(this.deleteArr.length !=0) await this.request(this.deleteArr,"users/privilege","DELETE")

        if(this.updateArr.length !=0) await this.request(this.formatArrForRequest(this.updateArr),"users/privilege","POST")

        if(this.insertArr.length !=0) await this.request(this.formatArrForRequest(this.insertArr),"users/privilege","PUT")
    }

    formatArrForRequest(arr){
        let formatted = [];
        console.log(arr)
        for(let i of arr){
            formatted.push({id:i.id,_name:i._name,price:i.price,color:i.color})
        }

        return formatted;
    }
}

class PrivilegeData{
    constructor({id,_name="",color="",price=0}){
        this.id = id,
        this._name = _name,
        this.price = price,
        this.color = color,
        
        this.view = null;
    }

    createView(){
        this.view = new PrivilegeView(this)
        this.view.render()
    }
}

const privileges = window.serverData.privileges;

const privilegeTable = document.querySelector("#privilege__table");
let tableClass = new PrivilegeTable(privilegeTable)
tableClass.addPrivileges(privileges)

function logger(obj){
    console.log("InsertArr: ", obj.insertArr)
    console.log("CurrentArr: " , obj.currentPrivilege)
    console.log("UpdateArr: ",obj.updateArr)
    console.log("DeleteArr: ", obj.deleteArr)
}