document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelector('.filters');

    let tasks = getTasksFromLocalStorage();
    renderTasks(getFilteredTasks());

    addTaskBtn.addEventListener('click', addTask);
    taskList.addEventListener('click', handleTaskClick);
    filterBtns.addEventListener('click', handleFilterClick);

    function renderTasks(tasksToRender) {
        taskList.innerHTML = '';
        tasksToRender.forEach(task => {
            const li = document.createElement('li');
            li.className = `task ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;
            li.innerHTML = `
                <span contenteditable="false">${task.text}</span>
                <button class="delete-btn">Delete</button>
            `;
            taskList.appendChild(li);
        });
    }

    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') {
            alert('Please enter a task.');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false
        };

        tasks.push(newTask);
        saveTasksToLocalStorage(tasks);
        renderTasks(getFilteredTasks());
        taskInput.value = '';
    }

    function handleTaskClick(e) {
        const target = e.target;
        const taskLi = target.closest('.task');
        if (!taskLi) return;

        const taskId = Number(taskLi.dataset.id);
        const task = tasks.find(t => t.id === taskId);

        if (target.classList.contains('delete-btn')) {
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasksToLocalStorage(tasks);
            renderTasks(getFilteredTasks());
        } else if (target.tagName === 'SPAN') {
            if (task.completed) return;

            const taskSpan = target;
            taskSpan.contentEditable = true;
            taskSpan.focus();
            taskSpan.addEventListener('blur', () => {
                taskSpan.contentEditable = false;
                task.text = taskSpan.textContent;
                saveTasksToLocalStorage(tasks);
            }, { once: true });
            taskSpan.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    taskSpan.blur();
                }
            });
        } else {
            task.completed = !task.completed;
            saveTasksToLocalStorage(tasks);
            renderTasks(getFilteredTasks());
        }
    }

    function handleFilterClick(e) {
        if (e.target.classList.contains('filter-btn')) {
            document.querySelector('.filter-btn.active').classList.remove('active');
            e.target.classList.add('active');
            renderTasks(getFilteredTasks());
        }
    }

    function getFilteredTasks() {
        const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
        switch (activeFilter) {
            case 'active':
                return tasks.filter(task => !task.completed);
            case 'completed':
                return tasks.filter(task => task.completed);
            default:
                return tasks;
        }
    }

    function getTasksFromLocalStorage() {
        return JSON.parse(localStorage.getItem('tasks')) || [];
    }

    function saveTasksToLocalStorage(tasks) {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
});
