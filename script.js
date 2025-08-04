document.addEventListener('DOMContentLoaded', function() {
    // Initialize particles.js
    particlesJS('particles-js', {
        "particles": {
            "number": {
                "value": 80,
                "density": {
                    "enable": true,
                    "value_area": 800
                }
            },
            "color": {
                "value": "#ffffff"
            },
            "shape": {
                "type": "circle",
                "stroke": {
                    "width": 0,
                    "color": "#000000"
                },
                "polygon": {
                    "nb_sides": 5
                }
            },
            "opacity": {
                "value": 0.3,
                "random": true,
                "anim": {
                    "enable": false,
                    "speed": 1,
                    "opacity_min": 0.1,
                    "sync": false
                }
            },
            "size": {
                "value": 3,
                "random": true,
                "anim": {
                    "enable": false,
                    "speed": 40,
                    "size_min": 0.1,
                    "sync": false
                }
            },
            "line_linked": {
                "enable": true,
                "distance": 150,
                "color": "#ffffff",
                "opacity": 0.2,
                "width": 1
            },
            "move": {
                "enable": true,
                "speed": 2,
                "direction": "none",
                "random": true,
                "straight": false,
                "out_mode": "out",
                "bounce": false,
                "attract": {
                    "enable": false,
                    "rotateX": 600,
                    "rotateY": 1200
                }
            }
        },
        "interactivity": {
            "detect_on": "canvas",
            "events": {
                "onhover": {
                    "enable": true,
                    "mode": "grab"
                },
                "onclick": {
                    "enable": true,
                    "mode": "push"
                },
                "resize": true
            },
            "modes": {
                "grab": {
                    "distance": 140,
                    "line_linked": {
                        "opacity": 1
                    }
                },
                "bubble": {
                    "distance": 400,
                    "size": 40,
                    "duration": 2,
                    "opacity": 8,
                    "speed": 3
                },
                "repulse": {
                    "distance": 200,
                    "duration": 0.4
                },
                "push": {
                    "particles_nb": 4
                },
                "remove": {
                    "particles_nb": 2
                }
            }
        },
        "retina_detect": true
    });

    // Update date and time display with digital clock effect
    function updateDateTime() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('current-date').textContent = now.toLocaleDateString(undefined, options);
        
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        document.getElementById('current-time').textContent = `${hours}:${minutes}:${seconds}`;
    }
    
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    // Show floating notification
    function showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        
        // Set color based on type
        if (type === 'success') {
            notification.style.borderLeftColor = 'var(--success)';
        } else if (type === 'error') {
            notification.style.borderLeftColor = 'var(--danger)';
        } else if (type === 'warning') {
            notification.style.borderLeftColor = 'var(--warning)';
        } else {
            notification.style.borderLeftColor = 'var(--primary)';
        }
        
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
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
                    showNotification('Task status updated!');
                }
            });
            
            const deleteBtn = todoItem.querySelector('.delete-todo');
            deleteBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                todoItem.classList.add('animate__animated', 'animate__fadeOut');
                setTimeout(() => {
                    todoItem.remove();
                    saveTodos();
                    updateTodoStats();
                    showNotification('Task deleted!', 'error');
                }, 300);
            });
            
            todoList.appendChild(todoItem);
            todoItem.classList.add('animate__animated', 'animate__fadeIn');
            todoInput.value = '';
            saveTodos();
            updateTodoStats();
            filterTodos();
            showNotification('Task added!', 'success');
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
            showNotification('Note added!', 'success');
        }
    });
    
    function addNewNote(content) {
        const noteElement = document.createElement('div');
        noteElement.className = 'sticky-note animate__animated animate__fadeIn';
        noteElement.innerHTML = `
            <button class="delete-note"><i class="fas fa-times"></i></button>
            <div class="note-text">${content}</div>
        `;
        
        const deleteBtn = noteElement.querySelector('.delete-note');
        deleteBtn.addEventListener('click', function() {
            noteElement.classList.add('animate__animated', 'animate__fadeOut');
            setTimeout(() => {
                noteElement.remove();
                saveNotes();
                updateNoteStats();
                showNotification('Note deleted!', 'error');
            }, 300);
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
                        
                        // Show notification
                        showNotification('Pomodoro session completed! Time for a break.', 'success');
                        
                        // Play sound
                        playNotificationSound();
                    } else {
                        // Break completed
                        isBreak = false;
                        timeLeft = sessionLengthInput.value * 60;
                        timerMode.textContent = 'Focus';
                        timerDisplay.style.color = 'var(--primary-light)';
                        
                        // Show notification
                        showNotification('Break time over! Time to get back to work.', 'warning');
                        
                        // Play sound
                        playNotificationSound();
                    }
                    
                    updateTimerDisplay();
                }
            }, 1000);
            
            showNotification('Timer started!', 'success');
        }
    }
    
    function pauseTimer() {
        if (isRunning) {
            clearInterval(timer);
            isRunning = false;
            showNotification('Timer paused.', 'warning');
        }
    }
    
    function resetTimer() {
        pauseTimer();
        isBreak = false;
        timerMode.textContent = 'Focus';
        timerDisplay.style.color = 'var(--primary-light)';
        timeLeft = sessionLengthInput.value * 60;
        updateTimerDisplay();
        showNotification('Timer reset.', 'info');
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
            habitCard.className = 'habit-card animate__animated animate__fadeIn';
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
                habitCard.classList.add('animate__animated', 'animate__fadeOut');
                setTimeout(() => {
                    habitCard.remove();
                    saveHabits();
                    updateHabitStats();
                    showNotification('Habit removed!', 'error');
                }, 300);
            });
            
            habitsGrid.appendChild(habitCard);
            habitInput.value = '';
            saveHabits();
            updateHabitStats();
            showNotification('Habit added!', 'success');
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
        timeBlock.className = 'time-block animate__animated animate__fadeIn';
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
            timeBlock.classList.add('animate__animated', 'animate__fadeOut');
            setTimeout(() => {
                timeBlock.remove();
                saveTimeBlocks();
                updateTimeblockStats();
                showNotification('Time block removed!', 'error');
            }, 300);
        });
        
        timeBlock.querySelector('input').addEventListener('change', function() {
            saveTimeBlocks();
        });
        
        timeBlocksContainer.appendChild(timeBlock);
        saveTimeBlocks();
        updateTimeblockStats();
        showNotification('Time block added!', 'success');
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
        white: 'https://assets.mixkit.co/sfx/preview/mixkit-wind-ambience-599.mp3',
        waves: 'https://assets.mixkit.co/sfx/preview/mixkit-ocean-waves-loop-1244.mp3',
        fireplace: 'https://assets.mixkit.co/sfx/preview/mixkit-crackling-fireplace-1357.mp3'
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
            showNotification(`Playing ${this.textContent.trim()} sounds`, 'success');
        });
    });
    
    playMusicBtn.addEventListener('click', function() {
        if (currentSound) {
            audioPlayer.play();
            musicStatus.textContent = `Playing: ${document.querySelector('.music-options button.active').textContent.trim()}`;
            showNotification('Playback started', 'success');
        } else {
            showNotification('Please select a sound first', 'warning');
        }
    });
    
    pauseMusicBtn.addEventListener('click', function() {
        audioPlayer.pause();
        musicStatus.textContent = 'Paused';
        showNotification('Playback paused', 'warning');
    });
    
    stopMusicBtn.addEventListener('click', function() {
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
        musicStatus.textContent = 'Stopped';
        musicButtons.forEach(btn => btn.classList.remove('active'));
        currentSound = null;
        showNotification('Playback stopped', 'error');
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
                showNotification('Task added to matrix', 'success');
            }
        });
    });
    
    function addMatrixTask(quadrantId, taskText) {
        const tasksContainer = document.getElementById(quadrantId);
        const taskElement = document.createElement('div');
        taskElement.className = 'matrix-task animate__animated animate__fadeIn';
        taskElement.innerHTML = `
            <span>${taskText}</span>
            <button class="delete-matrix-task"><i class="fas fa-trash-alt"></i></button>
        `;
        
        const deleteBtn = taskElement.querySelector('.delete-matrix-task');
        deleteBtn.addEventListener('click', function() {
            taskElement.classList.add('animate__animated', 'animate__fadeOut');
            setTimeout(() => {
                taskElement.remove();
                saveMatrix();
                updateMatrixStats();
                showNotification('Task removed from matrix', 'error');
            }, 300);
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
        return Array.from(document.getElementById(quadrantId).children.map(task => 
            task.querySelector('span').textContent
        ));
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
            showNotification(`Energy level recorded: ${level}/5`, 'success');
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
                showNotification('Review item added', 'success');
            }
        });
    });
    
    document.getElementById('complete-review').addEventListener('click', function() {
        localStorage.setItem('lastReviewCompleted', new Date().toISOString());
        updateReviewStatus();
        showNotification('Weekly review completed! Good job!', 'success');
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
        return Array.from(document.getElementById(listId).children.map(li => li.textContent));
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
            showNotification("It's time for your weekly review! Take some time to reflect on your week.", 'warning');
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
            showNotification('Invalid calculation', 'error');
        }
    });
    
    // New Quote Button
    document.getElementById('new-quote').addEventListener('click', loadRandomQuote);
    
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
            
            showNotification('New inspirational quote loaded', 'success');
        } catch (error) {
            console.log('Failed to fetch quote:', error);
            showNotification('Failed to load new quote', 'error');
        }
    }
    
    // Simulate weather data (in a real app, you'd use a weather API)
    function simulateWeather() {
        const temps = [22, 23, 24, 25, 26];
        const weatherIcons = ['fa-sun', 'fa-cloud-sun', 'fa-cloud', 'fa-cloud-rain'];
        const randomTemp = temps[Math.floor(Math.random() * temps.length)];
        const randomIcon = weatherIcons[Math.floor(Math.random() * weatherIcons.length)];
        
        document.getElementById('weather-temp').textContent = `${randomTemp}°C`;
        const weatherIcon = document.querySelector('.weather-widget i');
        weatherIcon.className = `fas ${randomIcon}`;
    }
    
    simulateWeather();
    
    // Add animation to elements when they come into view
    const animateOnScroll = function() {
        const elements = document.querySelectorAll('.glass-card');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;
            
            if (elementPosition < screenPosition) {
                element.classList.add('animate__animated', 'animate__fadeInUp');
            }
        });
    };
    
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // Run once on page load
});