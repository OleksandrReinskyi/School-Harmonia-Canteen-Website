
function handleToggleClick(elements){
    elements.split(",").forEach(element => {
        let elem = document.querySelector(element);
        handleDropDown(elem);
        elem?.classList.toggle("active");
    });


}   

function handleRemoveClick(elements){
    elements.split(",").forEach(element => {
        let elem = document.querySelector(element);
        elem?.classList.remove("active");
    });
}

function handleShowPassword(element,target){
    let elem = document.querySelector(element);
    if(elem.type=="text"){
        elem.type = "password"
        target.innerText = "Показати"
    }else if(elem.type=="password"){ 
        elem.type = "text"
        target.innerText = "Сховати"
    }
    elem.focus();
}

/**
 * Dynamically calculates the height of a dropdown element that needs to be animated. And sets that height. If this method is used it is necessary to omit any vertical paddings or margins from child elements since they are not included into "elem.offsetHeight";
 */

function handleDropDown(elem){ 
    let isDropDown = elem.getAttribute("data-isdropdown");
    if(isDropDown){
        if(elem.style.maxHeight == "0px" || elem.style.maxHeight == ""){
            let height = 0;
            Array.from(elem.children).forEach(item=>{
                height+=item.offsetHeight;
            })

            elem.style.maxHeight = `${height}px`;
        }else{
            elem.style.maxHeight = "0px";
            elem.style.minHeight = "0px";
        }
    }
}


/**
 * Uses event delegation and based on data- attributes toggles class "active" to listed elements
 */
document.addEventListener("DOMContentLoaded",(event)=>{
    document.addEventListener("click",(event)=>{
        let target = event.target;
        let dropTarget = target.getAttribute("data-toggleTarget");

        let removeTarget = target.getAttribute("data-removeTarget");

        let passwordTarget = target.getAttribute("data-passwordShow")
        if(dropTarget){
            handleToggleClick(dropTarget);
        }
        if(removeTarget){
            handleRemoveClick(removeTarget);
        }
        if(passwordTarget){
            handleShowPassword(passwordTarget,target)
        }
    })
})

