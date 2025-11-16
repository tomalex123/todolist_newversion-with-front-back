im;
window.addEventListener("DOMContentLoaded", ()=>{
    const form = document.querySelector("#form");
    form.addEventListener("submit", (e)=>{
        e.preventDefault();
        //console.log(e.target.task.value);
        //e.target.task.value = "";
        const payload = {
            id: uuid.v4(),
            task: e.target.task.value,
            isCompleted: false
        };
        console.log(payload);
        e.target.task.value = "";
    });
});

//# sourceMappingURL=NewTODOLIST.8f0c9192.js.map
