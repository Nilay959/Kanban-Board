document.addEventListener('DOMContentLoaded', () => {
  const board = document.getElementById('board');
  const addListBtn = document.getElementById('addListBtn');
  const newListInput = document.getElementById('newListInput');

  const taskModal = document.getElementById('taskModal');
  const submitTask = document.getElementById('submitTask');
  const cancelTask = document.getElementById('cancelTask');
  const closeBtn = document.querySelector('.closebtn');

  const taskDesc = document.getElementById('taskDesc');
  const taskPriority = document.getElementById('taskPriority');
  const taskTag = document.getElementById('taskTag');

  let currentListId = null;
  let editMode = false;
  let editTaskRef = null;

  let kanbanData = JSON.parse(localStorage.getItem('kanbanData')) || [];

  const saveData = () => {
    localStorage.setItem('kanbanData', JSON.stringify(kanbanData));
  };

  const renderBoard = () => {
    board.innerHTML = '';
    kanbanData.forEach((list, listIndex) => {
      const column = document.createElement('div');
      column.className = 'column';

      const header = document.createElement('h3');
      header.innerHTML = `${list.name} <i class="fa fa-trash" data-list="${listIndex}" style="cursor:pointer;"></i>`;
      column.appendChild(header);

      const taskContainer = document.createElement('div');
      taskContainer.className = 'task-container';
      taskContainer.dataset.list = listIndex;

      list.tasks.forEach((task, taskIndex) => {
        const taskDiv = document.createElement('div');
        taskDiv.className = 'task';
        taskDiv.innerHTML = `
          <p><strong>${task.description}</strong></p>
          <small>Priority: ${task.priority}</small><br>
          <small>Tag: ${task.tag}</small><br>
          <button class="edit-task" data-list="${listIndex}" data-task="${taskIndex}">Edit</button>
          <button class="delete-task" data-list="${listIndex}" data-task="${taskIndex}">Delete</button>
        `;
        taskContainer.appendChild(taskDiv);
      });

      column.appendChild(taskContainer);
      const addBtn = document.createElement('button');
      addBtn.textContent = 'Add Task';
      addBtn.onclick = () => {
        currentListId = listIndex;
        editMode = false;
        taskDesc.value = '';
        taskPriority.value = 'Critical';
        taskTag.value = '';
        taskModal.classList.remove('hide');
      };
      column.appendChild(addBtn);

      board.appendChild(column);

      Sortable.create(taskContainer, {
        group: 'shared',
        animation: 150,
        onEnd: (evt) => {
          const item = kanbanData[evt.from.dataset.list].tasks.splice(evt.oldIndex, 1)[0];
          kanbanData[evt.to.dataset.list].tasks.splice(evt.newIndex, 0, item);
          saveData();
        }
      });
    });
  };

  addListBtn.addEventListener('click', () => {
    const name = newListInput.value.trim();
    if (name) {
      kanbanData.push({ name, tasks: [] });
      newListInput.value = '';
      saveData();
      renderBoard();
    }
  });

  submitTask.addEventListener('click', () => {
    const description = taskDesc.value.trim();
    const priority = taskPriority.value;
    const tag = taskTag.value.trim();

    if (!description) return;

    const newTask = { description, priority, tag };

    if (editMode && editTaskRef) {
      const { list, task } = editTaskRef;
      kanbanData[list].tasks[task] = newTask;
    } else {
      kanbanData[currentListId].tasks.push(newTask);
    }

    saveData();
    taskModal.classList.add('hide');
    renderBoard();
  });

  cancelTask.addEventListener('click', () => {
    taskModal.classList.add('hide');
  });

  closeBtn.addEventListener('click', () => {
    taskModal.classList.add('hide');
  });

  document.body.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-task')) {
      const list = +e.target.dataset.list;
      const task = +e.target.dataset.task;
      kanbanData[list].tasks.splice(task, 1);
      saveData();
      renderBoard();
    }

    if (e.target.classList.contains('edit-task')) {
      const list = +e.target.dataset.list;
      const task = +e.target.dataset.task;
      const t = kanbanData[list].tasks[task];
      taskDesc.value = t.description;
      taskPriority.value = t.priority;
      taskTag.value = t.tag;
      editMode = true;
      editTaskRef = { list, task };
      taskModal.classList.remove('hide');
    }

    if (e.target.classList.contains('fa-trash') && e.target.dataset.list) {
      const index = +e.target.dataset.list;
      kanbanData.splice(index, 1);
      saveData();
      renderBoard();
    }
  });

  renderBoard();
});