document.addEventListener("DOMContentLoaded", function() {
    const addBtn = document.getElementById("add-btn");
    const todoInput = document.getElementById("todo-input");
    const todoList = document.getElementById("todo-list");

    function createTodoItem(text) {
        const li = document.createElement("li");
        li.className = "todo-item";
        const span = document.createElement("span");
        span.className = "todo-text";
        span.textContent = text;

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.innerHTML = "&#10005;"; // Unicode cross
        deleteBtn.addEventListener("click", function() {
            li.remove();
        });

        li.appendChild(span);
        li.appendChild(deleteBtn);
        return li;
    }

    addBtn.addEventListener("click", function() {
        const value = todoInput.value.trim();
        if (value) {
            const todoItem = createTodoItem(value);
            todoList.appendChild(todoItem);
            todoInput.value = "";
            todoInput.focus();
        }
    });

    todoInput.addEventListener("keyup", function(e) {
        if (e.key === "Enter") {
            addBtn.click();
        }
    });
});
