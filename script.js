document.addEventListener('DOMContentLoaded', function() {
    // Update date and time display
    function updateDateTime() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('current-date').textContent = now.toLocaleDateString(undefined, options);
        document.getElementById('current-time').textContent = now.toLocaleTimeString();
    }
    
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    // To-Do List Functionality
    const todoInput = document.getElementById('todo-input');
    const addTodoBtn = document.getElementById('add-todo');
    const todoList = document.getElementById('todo-list');
    const todoStats = document.getElementById('todo-stats');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    let currentFilter = 'all';
    
    // Load todos from localStorage
    loadTodos();
    updateTodoStats();
    
    addTodoBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTodo();
    });
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            filterTodos();
        });
    });
    
    function addTodo() {
        const taskText = todoInput.value.trim();
        if (taskText) {
            const todoItem = document.createElement('li');
            todoItem.innerHTML = `
                <span>${taskText}</span>
                <button class="delete-todo"><i class="fas fa-trash-alt"></i></button>
            `;
            
            todoItem.addEventListener('click', function(e) {
                if (e.target.tagName !== 'BUTTON' && !e.target.classList.contains('fa-trash-alt')) {
                    this.classList.toggle('completed');
                    saveTodos();
                    updateTodoStats();
                }
            });
            
            const deleteBtn = todoItem.querySelector('.delete-todo');
            deleteBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                todoItem.remove();
                saveTodos();
                updateTodoStats();
            });
            
            todoList.appendChild(todoItem);
            todoInput.value = '';
            saveTodos();
            updateTodoStats();
            filterTodos();
        }
    }
    
    function filterTodos() {
        const todos = document.querySelectorAll('#todo-list li');
        todos.forEach(todo => {
            switch(currentFilter) {
                case 'all':
                    todo.style.display = 'flex';
                    break;
                case 'active':
                    todo.style.display = todo.classList.contains('completed') ? 'none' : 'flex';
                    break;
                case 'completed':
                    todo.style.display = todo.classList.contains('completed') ? 'flex' : 'none';
                    break;
            }
        });
    }
    
    function saveTodos() {
        const todos = [];
        document.querySelectorAll('#todo-list li').forEach(item => {
            todos.push({
                text: item.querySelector('span').textContent,
                completed: item.classList.contains('completed')
            });
        });
        localStorage.setItem('todos', JSON.stringify(todos));
    }
    
    function loadTodos() {
        const todos = JSON.parse(localStorage.getItem('todos')) || [];
        todos.forEach(todo => {
            const todoItem = document.createElement('li');
            if (todo.completed) {
                todoItem.classList.add('completed');
            }
            todoItem.innerHTML = `
                <span>${todo.text}</span>
                <button class="delete-todo"><i class="fas fa-trash-alt"></i></button>
            `;
            
            todoItem.addEventListener('click', function(e) {
                if (e.target.tagName !== 'BUTTON' && !e.target.classList.contains('fa-trash-alt')) {
                    this.classList.toggle('completed');
                    saveTodos();
                    updateTodoStats();
                }
            });
            
            const deleteBtn = todoItem.querySelector('.delete-todo');
            deleteBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                todoItem.remove();
                saveTodos();
                updateTodoStats();
            });
            
            todoList.appendChild(todoItem);
        });
    }
    
    function updateTodoStats() {
        const total = document.querySelectorAll('#todo-list li').length;
        const completed = document.querySelectorAll('#todo-list li.completed').length;
        todoStats.textContent = `${completed}/${total} tasks`;
    }
    
    // Quick Notes Functionality
    const addNoteBtn = document.querySelector('.add-note');
    const notesBoard = document.getElementById('notes-board');
    const noteStats = document.getElementById('note-stats');
    
    // Load notes from localStorage
    loadNotes();
    updateNoteStats();
    
    addNoteBtn.addEventListener('click', function() {
        const noteContent = document.querySelector('.note-content').value.trim();
        if (noteContent) {
            addNewNote(noteContent);
            document.querySelector('.note-content').value = '';
            saveNotes();
            updateNoteStats();
        }
    });
    
    function addNewNote(content) {
        const noteElement = document.createElement('div');
        noteElement.className = 'sticky-note';
        noteElement.innerHTML = `
            <button class="delete-note"><i class="fas fa-times"></i></button>
            <div class="note-text">${content}</div>
        `;
        
        const deleteBtn = noteElement.querySelector('.delete-note');
        deleteBtn.addEventListener('click', function() {
            noteElement.remove();
            saveNotes();
            updateNoteStats();
        });
        
        notesBoard.appendChild(noteElement);
    }
    
    function saveNotes() {
        const notes = [];
        document.querySelectorAll('.sticky-note .note-text').forEach(note => {
            notes.push(note.textContent);
        });
        localStorage.setItem('notes', JSON.stringify(notes));
    }
    
    function loadNotes() {
        const notes = JSON.parse(localStorage.getItem('notes')) || [];
        notes.forEach(note => {
            addNewNote(note);
        });
    }
    
    function updateNoteStats() {
        const count = document.querySelectorAll('.sticky-note').length;
        noteStats.textContent = `${count} notes`;
    }
    
    // Pomodoro Timer Functionality
    const timerDisplay = document.getElementById('timer');
    const startTimerBtn = document.getElementById('start-timer');
    const pauseTimerBtn = document.getElementById('pause-timer');
    const resetTimerBtn = document.getElementById('reset-timer');
    const sessionLengthInput = document.getElementById('session-length');
    const breakLengthInput = document.getElementById('break-length');
    const timerMode = document.getElementById('timer-mode');
    const sessionsCount = document.getElementById('sessions-count');
    
    let timer;
    let timeLeft = 25 * 60; // 25 minutes in seconds
    let isRunning = false;
    let isBreak = false;
    let sessionsCompleted = 0;
    
    // Load sessions count from localStorage
    sessionsCompleted = parseInt(localStorage.getItem('sessionsCompleted')) || 0;
    sessionsCount.textContent = sessionsCompleted;
    
    updateTimerDisplay();
    
    startTimerBtn.addEventListener('click', startTimer);
    pauseTimerBtn.addEventListener('click', pauseTimer);
    resetTimerBtn.addEventListener('click', resetTimer);
    sessionLengthInput.addEventListener('change', function() {
        if (!isRunning) {
            timeLeft = this.value * 60;
            updateTimerDisplay();
        }
    });
    breakLengthInput.addEventListener('change', function() {
        if (!isRunning && isBreak) {
            timeLeft = this.value * 60;
            updateTimerDisplay();
        }
    });
    
    function startTimer() {
        if (!isRunning) {
            isRunning = true;
            timer = setInterval(function() {
                timeLeft--;
                updateTimerDisplay();
                
                if (timeLeft <= 0) {
                    clearInterval(timer);
                    isRunning = false;
                    
                    if (!isBreak) {
                        // Session completed
                        sessionsCompleted++;
                        sessionsCount.textContent = sessionsCompleted;
                        localStorage.setItem('sessionsCompleted', sessionsCompleted);
                        
                        // Start break
                        isBreak = true;
                        timeLeft = breakLengthInput.value * 60;
                        timerMode.textContent = 'Break';
                        timerDisplay.style.color = 'var(--success)';
                        new Notification('Pomodoro Session Completed', {
                            body: 'Time for a break!'
                        });
                    } else {
                        // Break completed
                        isBreak = false;
                        timeLeft = sessionLengthInput.value * 60;
                        timerMode.textContent = 'Focus';
                        timerDisplay.style.color = 'var(--primary)';
                        new Notification('Break Time Over', {
                            body: 'Time to get back to work!'
                        });
                    }
                    
                    updateTimerDisplay();
                    playNotificationSound();
                }
            }, 1000);
        }
    }
    
    function pauseTimer() {
        clearInterval(timer);
        isRunning = false;
    }
    
    function resetTimer() {
        pauseTimer();
        isBreak = false;
        timerMode.textContent = 'Focus';
        timerDisplay.style.color = 'var(--primary)';
        timeLeft = sessionLengthInput.value * 60;
        updateTimerDisplay();
    }
    
    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    function playNotificationSound() {
        const sound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3');
        sound.play();
    }
    
    // Request notification permission
    if (Notification.permission !== 'granted') {
        Notification.requestPermission();
    }
    
    // Text Summarizer Functionality
    const summarizeBtn = document.getElementById('summarize-btn');
    const inputText = document.getElementById('input-text');
    const summaryOutput = document.getElementById('summary-output');
    
    summarizeBtn.addEventListener('click', summarizeText);
    
    function summarizeText() {
        const text = inputText.value.trim();
        if (!text) {
            alert('Please enter some text to summarize');
            return;
        }
        
        // Simple summarization algorithm (can be improved)
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const words = text.toLowerCase().match(/\b\w+\b/g) || [];
        
        // Count word frequencies
        const wordFreq = {};
        words.forEach(word => {
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        });
        
        // Score sentences based on word frequency
        const sentenceScores = sentences.map(sentence => {
            const sentenceWords = sentence.toLowerCase().match(/\b\w+\b/g) || [];
            let score = 0;
            sentenceWords.forEach(word => {
                score += wordFreq[word] || 0;
            });
            return { sentence, score: score / sentenceWords.length || 0 };
        });
        
        // Sort sentences by score
        sentenceScores.sort((a, b) => b.score - a.score);
        
        // Get top 30% of sentences
        const summaryLength = Math.ceil(sentences.length * 0.3);
        const summarySentences = sentenceScores.slice(0, summaryLength);
        
        // Reorder sentences to maintain original flow
        summarySentences.sort((a, b) => 
            sentences.indexOf(a.sentence) - sentences.indexOf(b.sentence)
        );
        
        // Generate summary
        const summary = summarySentences.map(s => s.sentence.trim()).join('. ') + '.';
        summaryOutput.textContent = summary;
    }
    
    // Habit Tracker Functionality
    const habitInput = document.getElementById('habit-input');
    const addHabitBtn = document.getElementById('add-habit');
    const habitsGrid = document.getElementById('habits-grid');
    const habitStats = document.getElementById('habit-stats');
    
    loadHabits();
    updateHabitStats();
    
    addHabitBtn.addEventListener('click', addHabit);
    habitInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addHabit();
    });
    
    function addHabit() {
        const habitName = habitInput.value.trim();
        if (habitName) {
            const habitCard = document.createElement('div');
            habitCard.className = 'habit-card';
            habitCard.innerHTML = `
                <div class="habit-title">${habitName}</div>
                <div class="habit-days">
                    ${Array(7).fill().map((_, i) => 
                        `<div class="habit-day" data-day="${i}"></div>`
                    ).join('')}
                </div>
                <button class="delete-habit"><i class="fas fa-trash-alt"></i></button>
            `;
            
            habitCard.querySelectorAll('.habit-day').forEach(day => {
                day.addEventListener('click', function() {
                    this.classList.toggle('checked');
                    saveHabits();
                    updateHabitStats();
                });
            });
            
            habitCard.querySelector('.delete-habit').addEventListener('click', function() {
                habitCard.remove();
                saveHabits();
                updateHabitStats();
            });
            
            habitsGrid.appendChild(habitCard);
            habitInput.value = '';
            saveHabits();
            updateHabitStats();
        }
    }
    
    function saveHabits() {
        const habits = [];
        document.querySelectorAll('.habit-card').forEach(card => {
            const habit = {
                name: card.querySelector('.habit-title').textContent,
                days: Array.from(card.querySelectorAll('.habit-day')).map(day => 
                    day.classList.contains('checked')
                )
            };
            habits.push(habit);
        });
        localStorage.setItem('habits', JSON.stringify(habits));
    }
    
    function loadHabits() {
        const habits = JSON.parse(localStorage.getItem('habits')) || [];
        habits.forEach(habit => {
            const habitCard = document.createElement('div');
            habitCard.className = 'habit-card';
            habitCard.innerHTML = `
                <div class="habit-title">${habit.name}</div>
                <div class="habit-days">
                    ${Array(7).fill().map((_, i) => 
                        `<div class="habit-day ${habit.days[i] ? 'checked' : ''}" data-day="${i}"></div>`
                    ).join('')}
                </div>
                <button class="delete-habit"><i class="fas fa-trash-alt"></i></button>
            `;
            
            habitCard.querySelectorAll('.habit-day').forEach(day => {
                day.addEventListener('click', function() {
                    this.classList.toggle('checked');
                    saveHabits();
                    updateHabitStats();
                });
            });
            
            habitCard.querySelector('.delete-habit').addEventListener('click', function() {
                habitCard.remove();
                saveHabits();
                updateHabitStats();
            });
            
            habitsGrid.appendChild(habitCard);
        });
    }
    
    function updateHabitStats() {
        const count = document.querySelectorAll('.habit-card').length;
        habitStats.textContent = `${count} habits`;
    }
    
    // Time Blocking Functionality
    const addTimeBlockBtn = document.getElementById('add-time-block');
    const timeBlocksContainer = document.getElementById('time-blocks');
    const durationSelect = document.getElementById('time-block-duration');
    const timeblockStats = document.getElementById('timeblock-stats');
    
    loadTimeBlocks();
    updateTimeblockStats();
    
    addTimeBlockBtn.addEventListener('click', addTimeBlock);
    
    function addTimeBlock() {
        const duration = parseInt(durationSelect.value);
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const endTime = new Date(now.getTime() + duration * 60000);
        
        const timeBlock = document.createElement('div');
        timeBlock.className = 'time-block';
        timeBlock.innerHTML = `
            <div class="time-block-time">
                ${formatTime(hours, minutes)} - ${formatTime(endTime.getHours(), endTime.getMinutes())}
            </div>
            <div class="time-block-content">
                <input type="text" placeholder="What are you working on?">
                <button class="delete-time-block"><i class="fas fa-trash-alt"></i></button>
            </div>
        `;
        
        timeBlock.querySelector('.delete-time-block').addEventListener('click', function() {
            timeBlock.remove();
            saveTimeBlocks();
            updateTimeblockStats();
        });
        
        timeBlock.querySelector('input').addEventListener('change', function() {
            saveTimeBlocks();
        });
        
        timeBlocksContainer.appendChild(timeBlock);
        saveTimeBlocks();
        updateTimeblockStats();
    }
    
    function formatTime(hours, minutes) {
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHours = hours % 12 || 12;
        return `${formattedHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    }
    
    function saveTimeBlocks() {
        const blocks = [];
        document.querySelectorAll('.time-block').forEach(block => {
            blocks.push({
                time: block.querySelector('.time-block-time').textContent,
                content: block.querySelector('input').value
            });
        });
        localStorage.setItem('timeBlocks', JSON.stringify(blocks));
    }
    
    function loadTimeBlocks() {
        const blocks = JSON.parse(localStorage.getItem('timeBlocks')) || [];
        blocks.forEach(block => {
            const timeBlock = document.createElement('div');
            timeBlock.className = 'time-block';
            timeBlock.innerHTML = `
                <div class="time-block-time">${block.time}</div>
                <div class="time-block-content">
                    <input type="text" value="${block.content || ''}" placeholder="What are you working on?">
                    <button class="delete-time-block"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;
            
            timeBlock.querySelector('.delete-time-block').addEventListener('click', function() {
                timeBlock.remove();
                saveTimeBlocks();
                updateTimeblockStats();
            });
            
            timeBlock.querySelector('input').addEventListener('change', saveTimeBlocks);
            
            timeBlocksContainer.appendChild(timeBlock);
        });
    }
    
    function updateTimeblockStats() {
        const count = document.querySelectorAll('.time-block').length;
        timeblockStats.textContent = `${count} blocks`;
    }
    
    // Focus Music Player
    const musicButtons = document.querySelectorAll('.music-options button');
    const audioPlayer = document.getElementById('audio-player');
    const volumeControl = document.getElementById('volume');
    const playMusicBtn = document.getElementById('play-music');
    const pauseMusicBtn = document.getElementById('pause-music');
    const stopMusicBtn = document.getElementById('stop-music');
    const musicStatus = document.getElementById('music-status');
    
    const sounds = {
        rain: 'https://assets.mixkit.co/sfx/preview/mixkit-rain-01-1247.mp3',
        forest: 'https://assets.mixkit.co/sfx/preview/mixkit-forest-ambience-1683.mp3',
        coffee: 'https://assets.mixkit.co/sfx/preview/mixkit-coffee-shop-ambience-1706.mp3',
        white: 'https://assets.mixkit.co/sfx/preview/mixkit-wind-ambience-599.mp3'
    };
    
    let currentSound = null;
    
    musicButtons.forEach(button => {
        button.addEventListener('click', function() {
            const sound = this.dataset.sound;
            currentSound = sound;
            audioPlayer.src = sounds[sound];
            musicButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            musicStatus.textContent = `Playing: ${this.textContent.trim()}`;
        });
    });
    
    playMusicBtn.addEventListener('click', function() {
        if (currentSound) {
            audioPlayer.play();
            musicStatus.textContent = `Playing: ${document.querySelector('.music-options button.active').textContent.trim()}`;
        }
    });
    
    pauseMusicBtn.addEventListener('click', function() {
        audioPlayer.pause();
        musicStatus.textContent = 'Paused';
    });
    
    stopMusicBtn.addEventListener('click', function() {
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
        musicStatus.textContent = 'Stopped';
        musicButtons.forEach(btn => btn.classList.remove('active'));
        currentSound = null;
    });
    
    volumeControl.addEventListener('input', function() {
        audioPlayer.volume = this.value;
    });
    
    // Eisenhower Matrix
    document.querySelectorAll('.matrix-input').forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && this.value.trim()) {
                const quadrantId = this.parentElement.querySelector('.tasks').id;
                addMatrixTask(quadrantId, this.value.trim());
                this.value = '';
                saveMatrix();
                updateMatrixStats();
            }
        });
    });
    
    function addMatrixTask(quadrantId, taskText) {
        const tasksContainer = document.getElementById(quadrantId);
        const taskElement = document.createElement('div');
        taskElement.className = 'matrix-task';
        taskElement.innerHTML = `
            <span>${taskText}</span>
            <button class="delete-matrix-task"><i class="fas fa-trash-alt"></i></button>
        `;
        
        taskElement.querySelector('.delete-matrix-task').addEventListener('click', function() {
            taskElement.remove();
            saveMatrix();
            updateMatrixStats();
        });
        
        tasksContainer.appendChild(taskElement);
    }
    
    function saveMatrix() {
        const matrix = {
            quadrant1: getTasksText('quadrant1'),
            quadrant2: getTasksText('quadrant2'),
            quadrant3: getTasksText('quadrant3'),
            quadrant4: getTasksText('quadrant4')
        };
        localStorage.setItem('eisenhowerMatrix', JSON.stringify(matrix));
    }
    
    function getTasksText(quadrantId) {
        return Array.from(document.getElementById(quadrantId).children).map(task => 
            task.querySelector('span').textContent
        );
    }
    
    function loadMatrix() {
        const matrix = JSON.parse(localStorage.getItem('eisenhowerMatrix'));
        if (matrix) {
            Object.entries(matrix).forEach(([quadrantId, tasks]) => {
                tasks.forEach(taskText => addMatrixTask(quadrantId, taskText));
            });
        }
    }
    
    function updateMatrixStats() {
        let total = 0;
        for (let i = 1; i <= 4; i++) {
            total += document.getElementById(`quadrant${i}`).children.length;
        }
        document.getElementById('matrix-stats').textContent = `${total} tasks`;
    }
    
    // Energy Level Tracker
    const energyButtons = document.querySelectorAll('.energy-buttons button');
    const energyGraph = document.getElementById('energy-graph');
    const energyStatus = document.getElementById('energy-status');
    
    energyButtons.forEach(button => {
        button.addEventListener('click', function() {
            const level = parseInt(this.dataset.level);
            recordEnergyLevel(level);
        });
    });
    
    function recordEnergyLevel(level) {
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Save to localStorage
        const today = new Date().toDateString();
        let energyData = JSON.parse(localStorage.getItem('energyData') || '{}');
        
        if (!energyData[today]) {
            energyData[today] = [];
        }
        
        energyData[today].push({ level, time: timeString });
        localStorage.setItem('energyData', JSON.stringify(energyData));
        
        updateEnergyGraph();
        updateEnergyStatus();
    }
    
    function updateEnergyGraph() {
        const today = new Date().toDateString();
        const energyData = JSON.parse(localStorage.getItem('energyData') || '{}');
        const todayData = energyData[today] || [];
        
        energyGraph.innerHTML = '';
        
        if (todayData.length === 0) {
            energyGraph.innerHTML = '<div class="no-data">No energy data recorded today</div>';
            return;
        }
        
        todayData.forEach(entry => {
            const bar = document.createElement('div');
            bar.className = 'energy-bar';
            bar.style.height = `${entry.level * 20}%`;
            bar.dataset.time = entry.time;
            energyGraph.appendChild(bar);
        });
    }
    
    function updateEnergyStatus() {
        const today = new Date().toDateString();
        const energyData = JSON.parse(localStorage.getItem('energyData') || '{}');
        const todayData = energyData[today] || [];
        
        if (todayData.length === 0) {
            energyStatus.textContent = 'No data';
            return;
        }
        
        const lastEntry = todayData[todayData.length - 1];
        energyStatus.textContent = `Level ${lastEntry.level} at ${lastEntry.time}`;
    }
    
    // Weekly Review System
    document.querySelectorAll('.review-input').forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && this.value.trim()) {
                const listId = this.previousElementSibling.id;
                addReviewItem(listId, this.value.trim());
                this.value = '';
                saveReview();
                updateReviewStatus();
            }
        });
    });
    
    document.getElementById('complete-review').addEventListener('click', function() {
        localStorage.setItem('lastReviewCompleted', new Date().toISOString());
        updateReviewStatus();
        alert('Weekly review completed! Good job!');
    });
    
    function addReviewItem(listId, text) {
        const list = document.getElementById(listId);
        const item = document.createElement('li');
        item.textContent = text;
        list.appendChild(item);
        saveReview();
    }
    
    function saveReview() {
        const review = {
            wins: getReviewItems('wins-list'),
            lessons: getReviewItems('lessons-list'),
            nextWeek: getReviewItems('nextweek-list')
        };
        localStorage.setItem('weeklyReview', JSON.stringify(review));
    }
    
    function getReviewItems(listId) {
        return Array.from(document.getElementById(listId).children).map(li => li.textContent);
    }
    
    function loadReview() {
        const review = JSON.parse(localStorage.getItem('weeklyReview'));
        if (review) {
            review.wins.forEach(item => addReviewItem('wins-list', item));
            review.lessons.forEach(item => addReviewItem('lessons-list', item));
            review.nextWeek.forEach(item => addReviewItem('nextweek-list', item));
        }
    }
    
    function updateReviewStatus() {
        const lastReview = localStorage.getItem('lastReviewCompleted');
        if (!lastReview) {
            document.getElementById('review-status').textContent = 'Not completed';
            return;
        }
        
        const lastReviewDate = new Date(lastReview);
        const daysSinceReview = (new Date() - lastReviewDate) / (1000 * 60 * 60 * 24);
        
        if (daysSinceReview > 7) {
            document.getElementById('review-status').textContent = 'Overdue!';
            document.getElementById('review-status').style.color = 'var(--danger)';
        } else {
            document.getElementById('review-status').textContent = 'Completed';
            document.getElementById('review-status').style.color = 'var(--success)';
        }
    }
    
    // Check if weekly review was done
    const lastReview = localStorage.getItem('lastReviewCompleted');
    if (lastReview) {
        const lastReviewDate = new Date(lastReview);
        const daysSinceReview = (new Date() - lastReviewDate) / (1000 * 60 * 60 * 24);
        if (daysSinceReview > 7) {
            alert("It's time for your weekly review! Take some time to reflect on your week.");
        }
    }
    
    // Word Counter
    const wordCounterTextarea = document.querySelector('#word-counter textarea');
    const wordCountDisplay = document.querySelector('#word-counter .counter-results span:first-child');
    const charCountDisplay = document.querySelector('#word-counter .counter-results span:last-child');
    
    wordCounterTextarea.addEventListener('input', function() {
        const text = this.value;
        const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
        const charCount = text.length;
        
        wordCountDisplay.textContent = wordCount;
        charCountDisplay.nextElementSibling.textContent = charCount;
    });
    
    // Quick Calculator
    const calcInput = document.querySelector('#quick-calculator .calc-input');
    const calcResult = document.querySelector('#quick-calculator .calc-result span');
    const calcButtons = document.querySelectorAll('#quick-calculator .calc-buttons button:not(.calc-equals)');
    const calcEquals = document.querySelector('#quick-calculator .calc-equals');
    
    calcButtons.forEach(button => {
        button.addEventListener('click', function() {
            const btnText = this.textContent;
            
            if (btnText === 'C') {
                calcInput.value = '';
                calcResult.textContent = '0';
            } else {
                calcInput.value += btnText;
            }
        });
    });
    
    calcEquals.addEventListener('click', function() {
        try {
            calcResult.textContent = eval(calcInput.value);
        } catch {
            calcResult.textContent = 'Error';
        }
    });
    
    // Initialize all components
    loadMatrix();
    updateEnergyGraph();
    updateEnergyStatus();
    loadReview();
    updateReviewStatus();
    updateMatrixStats();
    
    // Load a random quote
    async function loadRandomQuote() {
        try {
            const response = await fetch('https://type.fit/api/quotes');
            const quotes = await response.json();
            const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
            
            document.getElementById('quote-text').textContent = `"${randomQuote.text}"`;
            document.getElementById('quote-author').textContent = `- ${randomQuote.author || 'Unknown'}`;
        } catch (error) {
            console.log('Failed to fetch quote:', error);
        }
    }
    
    loadRandomQuote();
});