import {formatErrors, handleErrors} from "../../../helpers/ErrorMessages.js";

class Helpers{
    static async request(data,type) {
        let options = {
            method:type,
            body:data,
            credentials:"include",
            
        }

        // We need to send data in json {id,imagePath (not to make another request to DB)}
        if(type=="DELETE"){
            options.headers = {
                "Content-Type":"application/json;charset=utf-8"
            }
        }

        let response = await fetch("/control/ingridients",options);
        if(!response.ok){
            throw await formatErrors(response)
        }
        return response;

    }
}

/**
 * A class that contains all of the ingridients and renders them
 */
class IngridientsBody{
    constructor(elemBody){
        this.ingridients = [];
        this.elementBody = elemBody;
    }
    addIngridients(arr){
        for(let i of arr){
            this.addIngridient(i);
        }
    }
    addIngridient(ingr){
        let item = new IngridientData(ingr,this);
        item.createView()
        this.ingridients.push(item)
    }

    renderAll(){
        this.elementBody.innerHTML = ""
        for(let i of this.ingridients){
            i.view.render();
            this.elementBody.insertAdjacentElement("beforeend",i.view.container)
        }
    }
}

/**
 * Class that contains data about an ingridient and a link to its view
 */

class IngridientData{
    constructor({id,_name,photo},parent){
        this.id = id;
        this._name = _name;
        this.photo = photo;
        this.parent = parent;

        this.view = null
        
    }
    createView(){
        this.view = new IngridientView(this)
    }

}

class IngridientView{
    constructor(dataObj){
        this.dataObj = dataObj;
        this.container = document.createElement("div");
        this.container.classList.add("ingridient");
        
        this.editorState = false;
        this.inputs = null;
    }
    
    /**
     * editorState is an indicator of the fact if an ingrdient is being edited with inputs
     */
    changeEditorState(){
        if(this.editorState == true){
            this.editorState = false
        }else if(this.editorState == false){
            this.editorState = true;
        }
    }

    render(){
        this.container.innerHTML = "";
        let ingrBody = `
                <div class="ingridient__container">
                    <img class="ingridient__img" src="../${this.dataObj.photo}" alt="">
                    <p class="ingridient__name">${this.dataObj._name}</p>
                </div>
                <div class="ingridient__control">
                    <button class="ingridient__delete">Видалити</button>
                    <button class="ingridient__change">Змінити</button>
                </div>
        `
        this.container.insertAdjacentHTML("beforeend",ingrBody);
        this.container.querySelector(".ingridient__delete").addEventListener("click",(event)=>{
            this.delete(event,this)
        })
        this.container.querySelector(".ingridient__change").addEventListener("click",(event)=>{
            this.change(event,this)
        })
    }

    /**
     * Deletes and object from view, from database and from array
     * @param {this} obj 
     */
    async delete(event,obj) {
        if(!confirm("Ви дійсно бажаєте видалити даний інгдієнт? Його видалення призведе до зміни всіх меню, де він задіяний.")){
            return;
        }
    
        let id = obj.dataObj.id;
        let imagePath = obj.dataObj.photo;

        let data = await Helpers.request(JSON.stringify({id:id,img:imagePath}),"DELETE");


        obj.container.remove();
        obj.dataObj.parent.ingridients.splice(obj.dataObj.parent.ingridients.findIndex((val)=>val==id),1)
    
    }

    renderInputs(name){
        let form = document.createElement("form");
        form.classList.add("ingridient__inputs")
        let imgInput = document.createElement("input");
        imgInput.setAttribute("type","file");
        imgInput.setAttribute("name","img")

        let nameInput = document.createElement("input");
        nameInput.setAttribute("type","text");
        nameInput.setAttribute("name","name")
        nameInput.value = name
        
        form.appendChild(imgInput)
        form.appendChild(nameInput);

        this.inputs = form;
    }
    
    /**
     * Toggles an editor state to an ingridient
     * @param {this} obj 
     */
    async change(event,obj){
        obj.changeEditorState();

        let id = obj.dataObj.id
        let target = event.target;

        let ingrContainer = obj.container.querySelector(".ingridient__container");
        ingrContainer.classList.toggle("hidden");
        

        if(obj.editorState == true){ // adds inputs
            obj.renderInputs(obj.dataObj._name)
            ingrContainer.insertAdjacentElement("afterend",obj.inputs) 
            target.innerText = "Завершити зміни"
        }else if(obj.editorState == false){ //reads values from inputs and sends a request if something has changed

            let formData = new FormData(obj.inputs);
            formData.append("id",id);
            formData.append("prevImg",obj.dataObj.photo);

            obj.inputs.remove();
            obj.inputs = null;

            if(formData.get("name") != obj.dataObj._name ||
                formData.get("img").size != 0){
                    let req = await Helpers.request(formData,"POST");
                    let data = await req.json();

                    obj.dataObj.photo = data.photo
                    obj.dataObj._name = data.name;
                }

            obj.render();
            target.innerText = "Змінити"
        }
    }

}

function setUpDocument(){

        const newIngridient = document.querySelector("#new-ingridient__form");
        const nameInput = document.querySelector("#form__name")
        const file = document.querySelector("#form__img")
        const ingridientsElem = document.querySelector("#ingridients__body")
        
        let {ingridients} = window.serverData;
        
        let ingrBody = new IngridientsBody(ingridientsElem);
        ingrBody.addIngridients(ingridients);
        ingrBody.renderAll();

        newIngridient.addEventListener("submit",async (event)=>{
            event.preventDefault();
            let formData = new FormData();
            formData.append("img",file.files[0]);
            formData.append("name",nameInput.value);
        
            let resp = await Helpers.request(formData,"PUT")
            let data = await resp.json();

            ingrBody.addIngridient(data);
            ingrBody.renderAll();
    })

}

window.addEventListener("error",function(e){
    handleErrors(e.error,document)
})
window.addEventListener("unhandledrejection",function(e){
    handleErrors(e.reason,document)
})

document.addEventListener("DOMContentLoaded",setUpDocument)




