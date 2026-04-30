window.tasks = JSON.parse(localStorage.getItem("tasks"))||[];
let child = document.querySelector(".task-child");
let parent = document.querySelector(".js-tasks-list");
let emptyDisplay = document.querySelector(".empty-task");
let countPending = document.querySelector(".js-count");
const buttons = document.querySelector(".buttons");
let currentView = "today";
let currentPage = "tasks"; 
const heading = document.querySelector(".page-heading");
const settingsBtn = document.querySelector(".setting");
let todayCountEl = document.querySelector(".js-today-count");
let upcomingCountEl = document.querySelector(".js-upcoming-count");


document.querySelector(".js-progress").addEventListener("click", () => {
    showPage("progress");
});
settingsBtn.addEventListener("click", () => {
    window.showAppPopup(
        "Are you sure you want to reset? This will clear all tasks and notes.", 
        true, 
        () => {
            tasks = []; 
            localStorage.removeItem("tasks");
            localStorage.removeItem("notes"); 
            renderTasks(); 
            updateSidebarCounts();
            renderProgress(); 
            if (typeof renderNotes === "function") renderNotes();
            
       
    
            console.log("Manager Reset Successful");
        }
    );
});
function getTodayDate() {
    const now = new Date().toLocaleString("en-US", {
        timeZone: "Asia/Kolkata"
    });

    const today = new Date(now);

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function computeStats() {
    const today = getTodayDate();

    let total = 0;
    let pending = 0;
    let completed = 0;
    let lapsed = 0;

    tasks.forEach(task => {
        total++;

        if (task.status === "completed") {
            completed++;
        } else if (task.status === "pending") {
                pending++;
        } else {
            lapsed++;
        }
    });

    console.log({ total, pending, completed, lapsed });
}
window.getStats = function() {
    let pending = 0, completed = 0, lapsed = 0;

    tasks.forEach(task => {
        if (task.status === "completed") completed++;
        else if (task.status === "pending") pending++;
        else lapsed++;
    });

    return {
        pending,
        completed,
        lapsed,
        total: tasks.length
    };
};
function updateLapsedTasks() {
    const today = getTodayDate();
    let changed = false;
    tasks = tasks.map(task => {
        if (task.status === "pending" && task.dueDate < today) {
            changed = true;
            return { ...task, status: "lapsed" };
        }
        return task;
    });
    if (changed) {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }
}

function renderTasks() {
    parent.innerHTML = "";
    const today = getTodayDate();
    let filteredTasks;
    heading.textContent = currentView === "today" ? "Today" : "Upcoming";
    if (currentView === "today") {
        filteredTasks = tasks.filter(task =>
            task.status === "pending" && task.dueDate === today
        );
    } else if (currentView === "upcoming") {
        filteredTasks = tasks.filter(task =>
            task.status === "pending" && task.dueDate > today
        );
    }
    if (filteredTasks.length === 0) {
    countPending.textContent = 0;

    let clone = emptyDisplay.content.cloneNode(true);
    clone.querySelector("h3").textContent =
    currentView === "today" ? "No tasks today" : "No upcoming tasks";
    clone.querySelector(".empty-msg").textContent = currentView==="today"? "Add a new task or view upcoming tasks":"Add a new task";
    parent.appendChild(clone);
    buttons.classList.add("hidden");
    return;
    }
    buttons.classList.remove("hidden");
    filteredTasks.forEach(task => {
    let clone = child.content.cloneNode(true);
    
    clone.querySelector(".render-title").textContent = task.title;
    clone.querySelector(".js-mark-done").dataset.id = task.id;
    clone.querySelector(".open-task-btn").dataset.id = task.id;

    clone.querySelector(".render-date").textContent = task.dueDate;

    const tagDisplay = clone.querySelector(".js-tag-display");
    const tagDot = clone.querySelector(".tag-dot");
    const tagText = clone.querySelector(".render-tag-text");

    if (task.tag) {
        tagDot.style.backgroundColor = task.tag;
        tagText.textContent = task.tag.charAt(0).toUpperCase() + task.tag.slice(1);
    } else {
        tagDisplay.style.display = "none";
    }

    parent.appendChild(clone);
});
    countPending.textContent = filteredTasks.length;
    computeStats();
}
setInterval(() => {
    updateLapsedTasks();
    computeStats();
    renderTasks();
    updateSidebarCounts();
    renderProgress(); 
    
}, 86400000);
window.showPage = function(page) {
    document.querySelectorAll(".view").forEach(v => {
        v.classList.add("hidden");
    });

    document.querySelector(`.${page}`).classList.remove("hidden");
    currentPage = page;
    if (page === "progress") {
        renderProgress();
    }
}



window.showAppPopup = function(message, isConfirm = false, onConfirm = null) {
    const popup = document.querySelector(".app-popup");
    const msg = popup.querySelector(".app-popup-message");
    const btnOk = popup.querySelector(".app-popup-ok");
    const modal = popup.querySelector(".app-modal");

    btnOk.classList.remove("app-popup-reset-style");
    btnOk.textContent = "OK"; 

    msg.textContent = message;
    popup.classList.remove("hidden");

    const oldCancel = popup.querySelector(".app-popup-cancel");
    if (oldCancel) oldCancel.remove();

    if (isConfirm) {
        btnOk.textContent = "Yes, Reset";
        btnOk.classList.add("app-popup-reset-style");
        
        const btnCancel = document.createElement("button");
        btnCancel.textContent = "No";
        btnCancel.className = "app-popup-cancel";
        modal.appendChild(btnCancel);

        btnOk.onclick = () => {
            if (onConfirm) onConfirm();
            popup.classList.add("hidden");
            btnCancel.remove();
        };

        btnCancel.onclick = () => {
            popup.classList.add("hidden");
            btnCancel.remove(); 
        };
    } else {
        btnOk.onclick = () => popup.classList.add("hidden");
    }
};
function updateSidebarCounts() {
    const today = getTodayDate();

    let todayCount = 0;
    let upcomingCount = 0;

    tasks.forEach(task => {
        if (task.status !== "pending") return;

        if (task.dueDate === today) {
            todayCount++;
        } else if (task.dueDate > today) {
            upcomingCount++;
        }
    });

    todayCountEl.textContent = todayCount;
    upcomingCountEl.textContent = upcomingCount;

    // hide if zero (clean UI)
    todayCountEl.style.opacity = todayCount === 0 ? "0" : "1";
    upcomingCountEl.style.opacity = upcomingCount === 0 ? "0" : "1";
}

parent.addEventListener("click", (e) => {
    const btn = e.target.closest(".open-task-btn");
    if (!btn) return;

    const id = btn.dataset.id;
    const task = tasks.find(t => t.id === id);

    if (task) {
        window.openForm(task); 
    }
});







updateLapsedTasks();
computeStats(); // every 60 sec
renderTasks();
updateSidebarCounts();
renderProgress(); 
    
