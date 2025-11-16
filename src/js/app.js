// Use the browser's crypto.randomUUID when available. This avoids pulling
// the 'uuid' npm package into a simple front-end bundle and fixes the
// parcel resolution error.


const uuidv4 = () => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    // Fallback: RFC4122 version 4 compliant-ish implementation using Math.random
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

window.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#form");
    const tasksList = document.querySelector("#tasks-list");
    const completedTasks = document.querySelector("#completed-tasks");
    const allTasks = document.querySelector("#all-tasks");
    const list = document.querySelector("#list");

   
    // ---------- Save to localStorage ----------
    function saveToLocalStorage(task) {
    let jsonFive = JSON.parse(localStorage.getItem("tasks")) || []; // пустой JSON-массив (строка)
    task.timestamp = new Date().getTime();
    jsonFive.push(task);
    localStorage.setItem("tasks", JSON.stringify(jsonFive));
    }

    // ---------- Show latest 5 ----------

    function showLastFiveTasks() {
    list.innerHTML = "";

    let jsonFive = JSON.parse(localStorage.getItem("tasks")) || [];

    // Сортируем по времени создания (новые сначала)
    let sortedTasks = jsonFive.sort((a, b) => b.timestamp - a.timestamp);

    // take last 5 tasks
     let lastFive = sortedTasks.slice(0, 5);

     if (lastFive.length === 0) {
        list.innerHTML = '<li>(no tasks)</li>';
        return;
      }

      lastFive.forEach(task => {
        const li = document.createElement('li');
        li.textContent = task.text;
        list.appendChild(li);
      });
}

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        if (e.target.task.value != "" && e.target.task.value.length > 3) {
            
            const payload = {
                id: uuidv4(),
                task: e.target.task.value,
                isCompleted: false,
            };
               
            saveToLocalStorage(payload);
            showLastFiveTasks();
    
            fetch("http://localhost:3333/tasks",{
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            .then(response => response.json())
            .then(() => getTasks())     // call function to get data from localhost      
            .catch(error => {
                console.error("ERROR:", error);
            })
            .finally(()=> {
                e.target.reset();
            })
            console.log(payload);
            
        } else {
            alert("Please fill the field");
        }
        
    });

    function getTasks() {
        tasksList.innerHTML = ""; // clear old tasklist
        fetch("http://localhost:3333/tasks")
        .then(response => response.json())
        .then(data => {
            data.forEach(({id, task, isCompleted}) => {
                tasksList.innerHTML += `
                <div class="tasks-list__item"> 
                    <label> 
                       <input type="checkbox" ${isCompleted ? "checked": ""} name="" data-id=${id}>
                       <h3>${task}</h3>
                    </label>
                    <button class="remove" data-id=${id}>Remove</button>
                </div>
                `
            });;
            document.querySelectorAll("input[type='checkbox']").forEach((item)=>{
                item.addEventListener("change", (e)=>{
                    const id = e.target.dataset.id
                    fetch(`http://localhost:3333/tasks/${id}`,{
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            isCompleted: e.target.checked
                        })                        
                    })
                    .then(() => getTasks())                     
                    .catch(error => {
                     console.error("ERROR:", error);
                    })
                    .finally(()=> {
                     console.log("Everything is checked!!!");
                    })
                })
            });
            document.querySelectorAll(".remove").forEach(item =>{
                item.addEventListener("click", (e) =>{
                const id = e.target.dataset.id
                    fetch(`http://localhost:3333/tasks/${id}`,{
                        method: 'DELETE',                                               
                    })
                    .then(() => getTasks())
                    .catch(error => {
                    console.error("ERROR:", error);
                    })
                })
            })
            allTasks.textContent = data.length;
            completedTasks.textContent = data.filter(task => task.isCompleted).length;
        })
         .catch(error => {
            console.error("ERROR:", error);
        })
        .finally(()=> {
            console.log("Have a nice Day!!!");
        })
    }
    getTasks();
});

