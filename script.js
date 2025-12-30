// DOM Elements
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const prioritySelect = document.getElementById('priority-select');
const categorySelect = document.getElementById('category-select');
const dueDateInput = document.getElementById('due-date');
const tasksContainer = document.getElementById('tasks-container');
const emptyState = document.getElementById('empty-state');
const filterBtns = document.querySelectorAll('.filter-btn');
const categoryFilters = document.querySelectorAll('.category-filter');
const sortSelect = document.getElementById('sort-select');
const clearCompletedBtn = document.getElementById('clear-completed');
const selectAllBtn = document.getElementById('select-all');
const bulkCompleteBtn = document.getElementById('bulk-complete');
const bulkDeleteBtn = document.getElementById('bulk-delete');
const exportBtn = document.getElementById('export-btn');
const importBtn = document.getElementById('import-btn');
const importFileInput = document.getElementById('import-file');
const resetBtn = document.getElementById('reset-btn');
const themeToggleBtn = document.getElementById('theme-toggle');
const quickAddBtns = document.querySelectorAll('.quick-btn');
const notification = document.getElementById('notification');
const notificationMessage = document.getElementById('notification-message');

// State
let tasks = [];
let currentFilter = 'all';
let currentCategory = 'all';
let selectedTaskIds = new Set();
let isDarkMode = false;

// Initialize the app
function init() {
    loadTasks();
    loadTheme();
    updateDateTime();
    renderTasks();
    updateStats();
    setupEventListeners();
    
    // Update time every minute
    setInterval(updateDateTime, 60000);
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    dueDateInput.min = today;
    
    showNotification('To-Do List loaded!', 'success');
}

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem('todoTasks');
    
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        
        // Ensure each task has required properties
        tasks = tasks.map(task => ({
            id: task.id || Date.now() + Math.random(),
            title: task.title || '',
            completed: task.completed || false,
            priority: task.priority || 'medium',
            category: task.category || 'personal',
            dueDate: task.dueDate || null,
            createdAt: task.createdAt || new Date().toISOString(),
            selected: task.selected || false
        }));
    } else {
        // Create some sample tasks
        tasks = [
            {
                id: 1,
                title: 'Learn JavaScript ES6+ features',
                completed: true,
                priority: 'high',
                category: 'learning',
                dueDate: null,
                createdAt: new Date().toISOString(),
                selected: false
            },
            {
                id: 2,
                title: 'Complete project documentation',
                completed: false,
                priority: 'medium',
                category: 'work',
                dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                createdAt: new Date().toISOString(),
                selected: false
            },
            {
                id: 3,
                title: 'Buy groceries for the week',
                completed: false,
                priority: 'medium',
                category: 'shopping',
                dueDate: new Date().toISOString().split('T')[0],
                createdAt: new Date().toISOString(),
                selected: false
            },
            {
                id: 4,
                title: 'Morning workout session',
                completed: false,
                priority: 'low',
                category: 'health',
                dueDate: null,
                createdAt: new Date().toISOString(),
                selected: false
            },
            {
                id: 5,
                title: 'Schedule dentist appointment',
                completed: false,
                priority: 'urgent',
                category: 'personal',
                dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
                createdAt: new Date().toISOString(),
                selected: false
            }
        ];
    }
    
    saveTasks();
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
    
    // Update storage status
    const storageStatus = document.getElementById('storage-status');
    storageStatus.innerHTML = '<i class="fas fa-check-circle"></i> Data saved';
    storageStatus.style.color = '#4cc9f0';
    
    setTimeout(() => {
        storageStatus.innerHTML = '<i class="fas fa-database"></i> Data saved locally';
        storageStatus.style.color = '';
    }, 2000);
}

// Load theme from localStorage
function loadTheme() {
    const savedTheme = localStorage.getItem('todoTheme');
    isDarkMode = savedTheme === 'dark';
    
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    }
}

// Update date and time display
function updateDateTime() {
    const now = new Date();
    
    // Update day
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    document.getElementById('current-day').textContent = days[now.getDay()];
    
    // Update date
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
    
    // Update time
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    document.getElementById('current-time').textContent = `${hours}:${minutes} ${ampm}`;
    
    // Update today's task count
    updateTodayTaskCount();
}

// Update today's task count
function updateTodayTaskCount() {
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter(task => 
        task.dueDate === today && !task.completed
    ).length;
    
    document.getElementById('today-tasks').textContent = todayTasks;
}

// Render tasks based on filters
function renderTasks() {
    // Clear container
    tasksContainer.innerHTML = '';
    
    // Filter tasks
    let filteredTasks = [...tasks];
    
    // Apply status filter
    if (currentFilter === 'today') {
        const today = new Date().toISOString().split('T')[0];
        filteredTasks = filteredTasks.filter(task => task.dueDate === today);
    } else if (currentFilter === 'pending') {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(task => task.completed);
    } else if (currentFilter === 'high') {
        filteredTasks = filteredTasks.filter(task => task.priority === 'high' || task.priority === 'urgent');
    }
    
    // Apply category filter
    if (currentCategory !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.category === currentCategory);
    }
    
    // Sort tasks
    const sortBy = sortSelect.value;
    filteredTasks.sort((a, b) => {
        if (sortBy === 'due') {
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate) - new Date(b.dueDate);
        } else if (sortBy === 'priority') {
            const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        } else if (sortBy === 'alphabetical') {
            return a.title.localeCompare(b.title);
        }
        // Default: date added
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    // Show empty state if no tasks
    if (filteredTasks.length === 0) {
        emptyState.style.display = 'block';
        tasksContainer.appendChild(emptyState);
        return;
    }
    
    emptyState.style.display = 'none';
    
    // Render each task
    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        tasksContainer.appendChild(taskElement);
    });
    
    // Update motivation text based on completion
    updateMotivationText();
    
    // Update progress ring
    updateProgressRing();
}

// Create a task element
function createTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.className = 'task-item';
    taskElement.dataset.id = task.id;
    
    // Add classes based on task properties
    if (task.completed) taskElement.classList.add('completed');
    if (task.priority === 'high') taskElement.classList.add('high-priority');
    if (task.priority === 'urgent') taskElement.classList.add('urgent-priority');
    
    // Format due date
    let dueDateDisplay = '';
    let dueDateClass = 'task-date';
    
    if (task.dueDate) {
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const timeDiff = dueDate - today;
        const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 0) {
            dueDateDisplay = 'Today';
            dueDateClass += ' overdue';
        } else if (daysDiff === 1) {
            dueDateDisplay = 'Tomorrow';
        } else if (daysDiff === -1) {
            dueDateDisplay = 'Yesterday';
            dueDateClass += ' overdue';
        } else if (daysDiff < 0) {
            dueDateDisplay = `${Math.abs(daysDiff)} days ago`;
            dueDateClass += ' overdue';
        } else if (daysDiff < 7) {
            dueDateDisplay = `In ${daysDiff} days`;
        } else {
            dueDateDisplay = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    }
    
    taskElement.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} ${task.selected ? 'checked' : ''}>
        <div class="task-content">
            <div class="task-title">${task.title}</div>
            <div class="task-meta">
                <span class="task-priority ${task.priority}">
                    <i class="fas fa-flag"></i> ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                </span>
                <span class="task-category ${task.category}">
                    <i class="fas fa-tag"></i> ${task.category.charAt(0).toUpperCase() + task.category.slice(1)}
                </span>
                ${task.dueDate ? `
                    <span class="${dueDateClass}">
                        <i class="fas fa-calendar-day"></i> ${dueDateDisplay}
                    </span>
                ` : ''}
            </div>
        </div>
        <div class="task-actions">
            <button class="task-action-btn edit" title="Edit Task">
                <i class="fas fa-edit"></i>
            </button>
            <button class="task-action-btn delete" title="Delete Task">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    // Add event listeners
    const checkbox = taskElement.querySelector('.task-checkbox');
    const editBtn = taskElement.querySelector('.edit');
    const deleteBtn = taskElement.querySelector('.delete');
    
    checkbox.addEventListener('change', (e) => {
        if (e.shiftKey) {
            // Multi-select with shift key
            toggleTaskSelection(task.id);
        } else {
            // Regular completion toggle
            toggleTaskComplete(task.id);
        }
    });
    
    editBtn.addEventListener('click', () => editTask(task.id));
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    return taskElement;
}

// Add a new task
function addTask() {
    const title = taskInput.value.trim();
    
    if (!title) {
        showNotification('Please enter a task title', 'error');
        taskInput.focus();
        return;
    }
    
    const newTask = {
        id: Date.now(),
        title: title,
        completed: false,
        priority: prioritySelect.value,
        category: categorySelect.value,
        dueDate: dueDateInput.value || null,
        createdAt: new Date().toISOString(),
        selected: false
    };
    
    tasks.unshift(newTask);
    taskInput.value = '';
    dueDateInput.value = '';
    
    saveTasks();
    renderTasks();
    updateStats();
    
    showNotification('Task added successfully!', 'success');
    
    // Scroll to top to see new task
    tasksContainer.scrollTop = 0;
}

// Toggle task completion
function toggleTaskComplete(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        
        // If marking as complete, remove from selection
        if (tasks[taskIndex].completed) {
            selectedTaskIds.delete(taskId);
            tasks[taskIndex].selected = false;
        }
        
        saveTasks();
        renderTasks();
        updateStats();
        
        const action = tasks[taskIndex].completed ? 'completed' : 'marked as pending';
        showNotification(`Task ${action}!`, 'success');
    }
}

// Toggle task selection for bulk actions
function toggleTaskSelection(taskId) {
    if (selectedTaskIds.has(taskId)) {
        selectedTaskIds.delete(taskId);
    } else {
        selectedTaskIds.add(taskId);
    }
    
    // Update task selection state
    tasks.forEach(task => {
        if (selectedTaskIds.has(task.id)) {
            task.selected = true;
        } else {
            task.selected = false;
        }
    });
    
    updateBulkActions();
}

// Edit a task
function editTask(taskId) {
    const task = tasks.find(task => task.id === taskId);
    
    if (!task) return;
    
    const newTitle = prompt('Edit task title:', task.title);
    
    if (newTitle !== null && newTitle.trim() !== '') {
        task.title = newTitle.trim();
        
        const newPriority = prompt('Edit priority (low/medium/high/urgent):', task.priority);
        if (newPriority && ['low', 'medium', 'high', 'urgent'].includes(newPriority.toLowerCase())) {
            task.priority = newPriority.toLowerCase();
        }
        
        const newCategory = prompt('Edit category (personal/work/shopping/health/learning):', task.category);
        if (newCategory && ['personal', 'work', 'shopping', 'health', 'learning'].includes(newCategory.toLowerCase())) {
            task.category = newCategory.toLowerCase();
        }
        
        const newDueDate = prompt('Edit due date (YYYY-MM-DD or leave empty):', task.dueDate || '');
        if (newDueDate !== null) {
            task.dueDate = newDueDate.trim() || null;
        }
        
        saveTasks();
        renderTasks();
        updateStats();
        
        showNotification('Task updated successfully!', 'success');
    }
}

// Delete a task
function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(task => task.id !== taskId);
        selectedTaskIds.delete(taskId);
        
        saveTasks();
        renderTasks();
        updateStats();
        
        showNotification('Task deleted!', 'success');
    }
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    
    document.getElementById('total-tasks').textContent = total;
    document.getElementById('completed-tasks').textContent = completed;
    document.getElementById('pending-tasks').textContent = pending;
    updateTodayTaskCount();
}

// Update motivation text
function updateMotivationText() {
    const completed = tasks.filter(task => task.completed).length;
    const total = tasks.length;
    
    const motivationText = document.getElementById('motivation-text');
    
    if (total === 0) {
        motivationText.textContent = '"The secret of getting ahead is getting started."';
        return;
    }
    
    const completionRate = Math.round((completed / total) * 100);
    
    if (completionRate === 0) {
        motivationText.textContent = '"Every great journey begins with a single step."';
    } else if (completionRate < 30) {
        motivationText.textContent = '"Progress is progress, no matter how small."';
    } else if (completionRate < 70) {
        motivationText.textContent = '"Keep going! You\'re making great progress."';
    } else if (completionRate < 100) {
        motivationText.textContent = '"Almost there! Finish strong."';
    } else {
        motivationText.textContent = '"Amazing! All tasks completed. Time for a break!"';
    }
}

// Update progress ring
function updateProgressRing() {
    const completed = tasks.filter(task => task.completed).length;
    const total = tasks.length;
    
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const percentElement = document.getElementById('completion-percent');
    const circle = document.querySelector('.progress-ring-circle');
    
    percentElement.textContent = `${completionRate}%`;
    
    // Calculate circle stroke dash
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (completionRate / 100) * circumference;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = offset;
}

// Update bulk actions UI
function updateBulkActions() {
    const selectedCount = selectedTaskIds.size;
    const selectedCountElement = document.getElementById('selected-count');
    const bulkCompleteElement = document.getElementById('bulk-complete');
    const bulkDeleteElement = document.getElementById('bulk-delete');
    
    selectedCountElement.textContent = selectedCount;
    
    if (selectedCount > 0) {
        bulkCompleteElement.disabled = false;
        bulkDeleteElement.disabled = false;
    } else {
        bulkCompleteElement.disabled = true;
        bulkDeleteElement.disabled = true;
    }
}

// Clear all completed tasks
function clearCompleted() {
    const completedCount = tasks.filter(task => task.completed).length;
    
    if (completedCount === 0) {
        showNotification('No completed tasks to clear', 'info');
        return;
    }
    
    if (confirm(`Clear ${completedCount} completed task${completedCount > 1 ? 's' : ''}?`)) {
        tasks = tasks.filter(task => !task.completed);
        
        saveTasks();
        renderTasks();
        updateStats();
        
        showNotification(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}`, 'success');
    }
}

// Select all tasks
function selectAll() {
    selectedTaskIds.clear();
    
    if (selectedTaskIds.size === tasks.length) {
        // Deselect all if all are selected
        tasks.forEach(task => task.selected = false);
    } else {
        // Select all tasks
        tasks.forEach(task => {
            task.selected = true;
            selectedTaskIds.add(task.id);
        });
    }
    
    updateBulkActions();
    renderTasks();
}

// Mark selected tasks as complete
function bulkComplete() {
    if (selectedTaskIds.size === 0) return;
    
    tasks.forEach(task => {
        if (selectedTaskIds.has(task.id)) {
            task.completed = true;
            task.selected = false;
        }
    });
    
    selectedTaskIds.clear();
    
    saveTasks();
    renderTasks();
    updateStats();
    updateBulkActions();
    
    showNotification(`Marked ${selectedTaskIds.size} tasks as complete`, 'success');
}

// Delete selected tasks
function bulkDelete() {
    if (selectedTaskIds.size === 0) return;
    
    if (confirm(`Delete ${selectedTaskIds.size} selected task${selectedTaskIds.size > 1 ? 's' : ''}?`)) {
        tasks = tasks.filter(task => !selectedTaskIds.has(task.id));
        selectedTaskIds.clear();
        
        saveTasks();
        renderTasks();
        updateStats();
        updateBulkActions();
        
        showNotification(`Deleted ${selectedTaskIds.size} tasks`, 'success');
    }
}

// Export tasks to JSON
function exportTasks() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todo-tasks-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Tasks exported successfully!', 'success');
}

// Import tasks from JSON
function importTasks() {
    importFileInput.click();
}

// Handle file import
function handleFileImport(event) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const importedTasks = JSON.parse(e.target.result);
            
            if (!Array.isArray(importedTasks)) {
                throw new Error('Invalid file format');
            }
            
            // Merge imported tasks with existing ones
            const existingIds = new Set(tasks.map(task => task.id));
            let newTasksCount = 0;
            
            importedTasks.forEach(task => {
                if (!existingIds.has(task.id)) {
                    tasks.push({
                        id: task.id || Date.now() + Math.random(),
                        title: task.title || 'Imported Task',
                        completed: task.completed || false,
                        priority: task.priority || 'medium',
                        category: task.category || 'personal',
                        dueDate: task.dueDate || null,
                        createdAt: task.createdAt || new Date().toISOString(),
                        selected: false
                    });
                    newTasksCount++;
                }
            });
            
            saveTasks();
            renderTasks();
            updateStats();
            
            showNotification(`Imported ${newTasksCount} new tasks!`, 'success');
        } catch (error) {
            showNotification('Error importing tasks. Invalid file format.', 'error');
            console.error('Import error:', error);
        }
    };
    
    reader.readAsText(file);
    
    // Reset file input
    importFileInput.value = '';
}

// Reset all tasks
function resetAll() {
    if (confirm('Are you sure you want to reset all tasks? This cannot be undone.')) {
        tasks = [];
        selectedTaskIds.clear();
        
        saveTasks();
        renderTasks();
        updateStats();
        updateBulkActions();
        
        showNotification('All tasks have been reset', 'success');
    }
}

// Toggle dark/light mode
function toggleTheme() {
    isDarkMode = !isDarkMode;
    
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
        localStorage.setItem('todoTheme', 'dark');
    } else {
        document.body.classList.remove('dark-mode');
        themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
        localStorage.setItem('todoTheme', 'light');
    }
    
    showNotification(`${isDarkMode ? 'Dark' : 'Light'} mode activated`, 'success');
}

// Show notification
function showNotification(message, type = 'info') {
    notificationMessage.textContent = message;
    
    // Set color based on type
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #4cc9f0, #2a9d8f)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #f72585, #e63946)';
    } else {
        notification.style.background = 'linear-gradient(135deg, #4361ee, #3a0ca3)';
    }
    
    notification.classList.add('show');
    
    // Auto hide after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Setup event listeners
function setupEventListeners() {
    // Add task button
    addTaskBtn.addEventListener('click', addTask);
    
    // Add task on Enter key
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            // Update current filter
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
    
    // Category filters
    categoryFilters.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            categoryFilters.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            // Update current category
            currentCategory = btn.dataset.category;
            renderTasks();
        });
    });
    
    // Sort select
    sortSelect.addEventListener('change', renderTasks);
    
    // Clear completed button
    clearCompletedBtn.addEventListener('click', clearCompleted);
    
    // Select all button
    selectAllBtn.addEventListener('click', selectAll);
    
    // Bulk actions
    bulkCompleteBtn.addEventListener('click', bulkComplete);
    bulkDeleteBtn.addEventListener('click', bulkDelete);
    
    // Export/Import buttons
    exportBtn.addEventListener('click', exportTasks);
    importBtn.addEventListener('click', importTasks);
    importFileInput.addEventListener('change', handleFileImport);
    
    // Reset button
    resetBtn.addEventListener('click', resetAll);
    
    // Theme toggle
    themeToggleBtn.addEventListener('click', toggleTheme);
    
    // Quick add buttons
    quickAddBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            taskInput.value = btn.dataset.task;
            taskInput.focus();
            showNotification('Quick task added to input field', 'info');
        });
    });
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);