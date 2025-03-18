const privilegeBody = document.querySelector("#privilege__body");

/**
 * class PrivilegeData
 * - Id 
 * - Name
 * - Color 
 * - price 
 * - privilegeView
 * - 
 * 
 * class PrivilegeView
 * - privilegeData 
 * - privilegeRow
 * 
 * - renderRow 
 * -- privilegeRow = ""
 * -- privilegeRow.insert....
 * -- addEventListener
 * 
 * - deleteRow
 * - updateData
 * 
 * class PrivilegedTable
 * - privilegedDataArr
 * - privilegedBody
 * - insertArr 
 * - deleteArr 
 * - updateArr 
 * 
 * - addRow
 * - deleteRow
 * 
 */
const privileges = window.serverData.privileges;
console.log(privileges);

class PrivilegeView{
    constructor(privilegeData){
        this.data = privilegeData;
        this.row = document.createElement("tr")
    }

    render(){
        this.row.innerHTML = "";
        let elem = `           
        <tr data-id="${this.data.id}">
            <th>${this.data.id}</th>
            <th><input name="_name" class="row__name" value="${this.data._name}"></th>
            <th><input name="color" class="row__color" value="${this.data.color}"></th>
            <th><input name="price" class="row__price" value="${this.data.price}"></th>
            <th><button data-type="deleteElem">Видалити</button></th>
        </tr>`

        this.row.insertAdjacentHTML("beforeend",elem)

    }
}
class PrivilegeTable{
    constructor(body){
        this.currentPrivilege = [],
        this.privilegedBody = body,
        body.addEventListener("change",this.handleChange.bind(this))
        body.addEventListener("click",this.handleClick.bind(this))

        this.insertArr = [],
        this.updateArr = [],
        this.deleteArr = []
    }

    handleChange(event){
        let id = event.target.closest("tr").getAttribute("data-id");
        
        
    }

    handleClick(event){
        let attribute = event.target.getAttribute("data-type");
        if(attribute == "deleteElem"){
            event.preventDefault();
            this.deletePrivilege(event.target)
        }else if (attribute == "addElem"){
            event.preventDefault()
            this.addPrivilege({})
        }
    }

    deletePrivilege(elem){
        if(!alert("Ви точно бажаєте видалити цей елемент?")){
            return;
        }
        let id = elem.closest("tr").getAttribute("data-id");

        let elemInsertPos = this.insertArr.find((elem)=> elem.id == id);

        if(elemInsertPos){
            this.insertArr.splice(elemInsertPos,1);
        }

        let elemUpdatePos = this.updateArr.find((elem)=> elem.id == id);

        if(elemUpdatePos){
            this.elemUpdatePos.splice(elemUpdatePos,1);
        }

        let elemCurrentPos = this.currentPrivilege.find((elem)=> elem.id == id);
        if(elemCurrentPos){
            this.currentPrivilege[elemCurrentPos].view.remove()
            this.currentPrivilege.splice(elemCurrentPos,1);
        }


        this.deleteArr.push(id);
    }

    addPrivilege(privilege){
        if(!privilege.id){
            privilege.id = Math.max(this.currentPrivilege.forEach(elem=>elem.id));
        }
        let element = new PrivilegeData(privilege)
        element.createView()
        this.currentPrivilege.push(element)
        this.insertArr.push(element);

        this.privilegedBody.insertAdjacentElement("beforeend",element.view.row)
    }

    addPrivileges(array){
        for(let item of array){
            this.addPrivilege(item);
        }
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

let tableClass = new PrivilegeTable(privilegeBody)
tableClass.addPrivileges(privileges)