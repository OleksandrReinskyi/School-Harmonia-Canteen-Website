function handleDropDownClick(element){
    document.querySelector(element).classList.toggle("active")
}   

function handleClickThrottle(){
    let allowClick = true;
    return function(event){
        let target = event.target;
        let dropTarget = target.getAttribute("data-dropDownTarget")
        if(dropTarget && allowClick){
            handleDropDownClick(dropTarget);
        }
        allowClick=false;
        setTimeout((()=>{
            allowClick=true;
        }),500)
    }
}

document.addEventListener("DOMContentLoaded",(event)=>{
    document.addEventListener("click",handleClickThrottle())
})
