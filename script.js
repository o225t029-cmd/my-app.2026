const taskInput = document.getElementById('task-input');
const dateInput = document.getElementById('date-input');
const addButton = document.getElementById('add-button');
const taskList = document.getElementById('task-list');
const dogComment = document.getElementById('dog-comment');
const gaugeFill = document.getElementById('gauge-fill');
const dogImage = document.getElementById('dog-image');
const rewardBone = document.getElementById('reward-bone');
const searchInput = document.getElementById('search-input');
const filterBtns = document.querySelectorAll('.filter-btn');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let searchQuery = '';

// 犬のセリフ集
const dogMessages = {
    add: ["新しい目標だね！応援してるワン！", "よしきた！一緒に頑張ろうワン！", "やる気満々だね！かっこいいワン！"],
    complete: ["すごい！天才！お疲れ様だワン！", "やったワン！ボクも嬉しいワン！", "ひとつ片付いたね！この調子だワン！"],
    delete: ["整理整頓だね！スッキリしたワン！", "お掃除完了！次に行こうワン！"],
    empty: ["今はタスクがないよ。ゆっくり休むのも大事だワン！", "何をする？決まったら教えてワン！"],
    overdue: ["これ、期限が過ぎてるみたい...。無理せず頑張ろうワン！", "ちょっと遅れちゃったかな？ボクがついてるワン！"],
    reward: ["わーい！おやつだ！骨だ！大好きだワン！", "がんばったご褒美だね！モグモグ...おいしいワン！", "最高だワン！次もがんばっちゃうワン！"],
    nearReward: ["あと少しでおやつだ...！クンクン、いい匂いがするワン！", "もう少しで目標達成だね！ワクワクするワン！"]
};

function updateDogComment(type) {
    const messages = dogMessages[type];
    const randomIndex = Math.floor(Math.random() * messages.length);
    dogComment.innerText = messages[randomIndex];
}

function updateProgress() {
    if (tasks.length === 0) {
        gaugeFill.style.width = '0%';
        dogImage.classList.remove('happy');
        rewardBone.classList.remove('show');
        return;
    }

    const completedCount = tasks.filter(t => t.completed).length;
    const progress = (completedCount / tasks.length) * 100;
    gaugeFill.style.width = `${progress}%`;

    if (progress === 100) {
        dogImage.classList.add('happy');
        rewardBone.classList.add('show');
        updateDogComment('reward');
    } else {
        dogImage.classList.remove('happy');
        rewardBone.classList.remove('show');
        if (progress >= 70) {
            updateDogComment('nearReward');
        }
    }
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function renderTasks() {
    taskList.innerHTML = '';
    const today = new Date().toISOString().split('T')[0];

    // フィルタリングと検索の適用
    let filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    }).filter(task => {
        return task.text.toLowerCase().includes(searchQuery.toLowerCase());
    });

    filteredTasks.forEach((task) => {
        const originalIndex = tasks.indexOf(task);
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const isOverdue = task.date && task.date < today && !task.completed;
        if (isOverdue) {
            li.classList.add('overdue');
        }

        li.innerHTML = `
            <div class="task-info">
                <span class="task-name">${task.text}</span>
                <span class="task-date">${task.date || '期限なし'}</span>
            </div>
            <div class="task-actions">
                <button class="complete-btn" onclick="toggleTask(${originalIndex})">${task.completed ? '🔄' : '✅'}</button>
                <button class="delete-btn" onclick="deleteTask(${originalIndex})">🗑️</button>
            </div>
        `;
        taskList.appendChild(li);
    });

    updateProgress();
    if (tasks.length === 0) {
        updateDogComment('empty');
    }
}

function addTask() {
    const text = taskInput.value.trim();
    const date = dateInput.value;

    if (text === '') {
        alert('タスクを入力してワン！');
        return;
    }

    const newTask = {
        text: text,
        date: date,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    updateDogComment('add');

    taskInput.value = '';
    dateInput.value = '';
}

window.toggleTask = function(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
    if (tasks[index].completed) {
        updateDogComment('complete');
    }
};

window.deleteTask = function(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
    updateDogComment('delete');
};

addButton.addEventListener('click', addTask);

searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderTasks();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

renderTasks();
if (tasks.some(t => t.date && t.date < new Date().toISOString().split('T')[0] && !t.completed)) {
    updateDogComment('overdue');
}
