// Hostest - Restaurant Seating Management System
// Main Application Logic

class Table {
    constructor(id, name, capacity, x, y, shape = 'circle') {
        this.id = id;
        this.name = name;
        this.capacity = capacity;
        this.x = x;
        this.y = y;
        this.shape = shape;
        this.status = 'available'; // available, occupied, reserved
        this.guestName = null;
        this.partySize = null;
        this.timer = null;
        this.timerStartTime = null;
        this.estimatedDuration = null;
        this.reservationTime = null;
    }

    getSize() {
        const baseSize = 40 + (this.capacity * 5);
        return baseSize;
    }

    getColor() {
        switch (this.status) {
            case 'available':
                return '#4CAF50'; // Green
            case 'occupied':
                return '#f44336'; // Red
            case 'reserved':
                return '#FF9800'; // Orange
            default:
                return '#4CAF50';
        }
    }

    draw(ctx, isSelected = false) {
        const size = this.getSize();
        const color = this.getColor();

        ctx.save();

        // Draw shadow for selected table
        if (isSelected) {
            ctx.shadowColor = '#9C27B0';
            ctx.shadowBlur = 20;
            ctx.strokeStyle = '#9C27B0';
            ctx.lineWidth = 4;
        } else {
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
        }

        // Draw table shape
        ctx.fillStyle = color;
        
        switch (this.shape) {
            case 'circle':
                ctx.beginPath();
                ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                break;
            case 'square':
                ctx.fillRect(this.x - size, this.y - size, size * 2, size * 2);
                ctx.strokeRect(this.x - size, this.y - size, size * 2, size * 2);
                break;
            case 'rectangle':
                const width = size * 1.5;
                const height = size;
                ctx.fillRect(this.x - width, this.y - height, width * 2, height * 2);
                ctx.strokeRect(this.x - width, this.y - height, width * 2, height * 2);
                break;
        }

        // Draw table name
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.name, this.x, this.y - 8);

        // Draw capacity
        ctx.font = '12px Arial';
        ctx.fillText(`${this.capacity} seats`, this.x, this.y + 8);

        // Draw timer if active
        if (this.timer) {
            const elapsed = Math.floor((Date.now() - this.timerStartTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillRect(this.x - 30, this.y + size + 5, 60, 20);
            ctx.fillStyle = '#333';
            ctx.font = 'bold 12px monospace';
            ctx.fillText(`⏱️ ${timeStr}`, this.x, this.y + size + 15);
        }

        ctx.restore();
    }

    contains(x, y) {
        const size = this.getSize();
        switch (this.shape) {
            case 'circle':
                const dx = x - this.x;
                const dy = y - this.y;
                return (dx * dx + dy * dy) <= (size * size);
            case 'square':
                return x >= this.x - size && x <= this.x + size &&
                       y >= this.y - size && y <= this.y + size;
            case 'rectangle':
                const width = size * 1.5;
                const height = size;
                return x >= this.x - width && x <= this.x + width &&
                       y >= this.y - height && y <= this.y + height;
        }
        return false;
    }
}

class Reservation {
    constructor(id, guestName, partySize, time) {
        this.id = id;
        this.guestName = guestName;
        this.partySize = partySize;
        this.time = time;
        this.assigned = false;
    }
}

class HostestApp {
    constructor() {
        this.canvas = document.getElementById('restaurantCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.tables = [];
        this.reservations = [];
        this.selectedTable = null;
        this.draggedTable = null;
        this.isDragging = false;
        this.dragOffsetX = 0;
        this.dragOffsetY = 0;
        this.nextTableId = 1;
        this.nextReservationId = 1;
        this.editMode = false;
        this.zoom = 1;
        this.panX = 0;
        this.panY = 0;
        
        this.initCanvas();
        this.initEventListeners();
        this.render();
        this.updateStats();
        
        // Start animation loop for timers
        this.animate();
    }

    initCanvas() {
        const wrapper = this.canvas.parentElement;
        this.canvas.width = wrapper.clientWidth;
        this.canvas.height = wrapper.clientHeight;
        
        // Resize canvas on window resize
        window.addEventListener('resize', () => {
            this.canvas.width = wrapper.clientWidth;
            this.canvas.height = wrapper.clientHeight;
            this.render();
        });
    }

    initEventListeners() {
        // Table form
        document.getElementById('tableForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTable();
        });

        // Reservation form
        document.getElementById('reservationForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addReservation();
        });

        // Buttons
        document.getElementById('editModeBtn').addEventListener('click', () => {
            this.toggleEditMode();
        });

        document.getElementById('clearAllBtn').addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all tables?')) {
                this.tables = [];
                this.selectedTable = null;
                this.render();
                this.updateStats();
                this.updateTableDetails();
            }
        });

        document.getElementById('zoomInBtn').addEventListener('click', () => {
            this.zoom = Math.min(this.zoom + 0.1, 2);
            this.render();
        });

        document.getElementById('zoomOutBtn').addEventListener('click', () => {
            this.zoom = Math.max(this.zoom - 0.1, 0.5);
            this.render();
        });

        document.getElementById('resetViewBtn').addEventListener('click', () => {
            this.zoom = 1;
            this.panX = 0;
            this.panY = 0;
            this.render();
        });

        // Canvas interactions
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('contextmenu', (e) => this.handleContextMenu(e));

        // Table action buttons
        document.getElementById('seatGuestsBtn').addEventListener('click', () => {
            if (this.selectedTable) {
                this.showSeatGuestsModal();
            }
        });

        document.getElementById('reserveTableBtn').addEventListener('click', () => {
            if (this.selectedTable) {
                this.reserveTable();
            }
        });

        document.getElementById('startTimerBtn').addEventListener('click', () => {
            if (this.selectedTable) {
                this.startTimer();
            }
        });

        document.getElementById('clearTableBtn').addEventListener('click', () => {
            if (this.selectedTable) {
                this.clearTable();
            }
        });

        document.getElementById('deleteTableBtn').addEventListener('click', () => {
            if (this.selectedTable) {
                this.deleteTable();
            }
        });

        // Modal
        const modal = document.getElementById('seatGuestsModal');
        const closeBtn = modal.querySelector('.close');
        
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        document.getElementById('seatGuestsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.seatGuests();
        });

        // Context menu
        document.querySelectorAll('.context-menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                this.handleContextAction(action);
                this.hideContextMenu();
            });
        });

        document.addEventListener('click', () => {
            this.hideContextMenu();
        });
    }

    addTable() {
        const name = document.getElementById('tableName').value;
        const capacity = parseInt(document.getElementById('tableCapacity').value);
        const shape = document.getElementById('tableShape').value;
        
        // Place table in center of canvas
        const x = this.canvas.width / 2 + (Math.random() - 0.5) * 100;
        const y = this.canvas.height / 2 + (Math.random() - 0.5) * 100;
        
        const table = new Table(this.nextTableId++, name, capacity, x, y, shape);
        this.tables.push(table);
        
        // Clear form
        document.getElementById('tableForm').reset();
        
        this.render();
        this.updateStats();
    }

    addReservation() {
        const guestName = document.getElementById('guestName').value;
        const partySize = parseInt(document.getElementById('partySize').value);
        const time = document.getElementById('reservationTime').value;
        
        const reservation = new Reservation(this.nextReservationId++, guestName, partySize, time);
        this.reservations.push(reservation);
        
        // Clear form
        document.getElementById('reservationForm').reset();
        
        this.updateReservationList();
    }

    updateReservationList() {
        const list = document.getElementById('reservationList');
        list.innerHTML = '';
        
        this.reservations.forEach(reservation => {
            const item = document.createElement('div');
            item.className = 'reservation-item';
            item.innerHTML = `
                <h4>${reservation.guestName}</h4>
                <p>👥 Party of ${reservation.partySize}</p>
                <p>🕐 ${reservation.time}</p>
                ${!reservation.assigned ? `<button class="btn btn-small btn-primary" onclick="app.assignReservation(${reservation.id})">Assign to Table</button>` : '<p style="color: #4CAF50;">✅ Assigned</p>'}
            `;
            list.appendChild(item);
        });
    }

    assignReservation(reservationId) {
        if (!this.selectedTable) {
            alert('Please select a table first');
            return;
        }

        const reservation = this.reservations.find(r => r.id === reservationId);
        if (!reservation) return;

        if (this.selectedTable.capacity < reservation.partySize) {
            alert(`Table ${this.selectedTable.name} only has ${this.selectedTable.capacity} seats but the party has ${reservation.partySize} people.`);
            return;
        }

        this.selectedTable.status = 'occupied';
        this.selectedTable.guestName = reservation.guestName;
        this.selectedTable.partySize = reservation.partySize;
        reservation.assigned = true;

        this.render();
        this.updateStats();
        this.updateTableDetails();
        this.updateReservationList();
    }

    toggleEditMode() {
        this.editMode = !this.editMode;
        const btn = document.getElementById('editModeBtn');
        if (this.editMode) {
            btn.textContent = '✏️ Edit Mode (ON)';
            btn.style.background = '#4CAF50';
            this.canvas.style.cursor = 'move';
        } else {
            btn.textContent = '✏️ Edit Mode';
            btn.style.background = '#6c757d';
            this.canvas.style.cursor = 'default';
        }
    }

    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const clickedTable = this.findTableAt(x, y);
        
        if (clickedTable) {
            if (this.editMode) {
                this.isDragging = true;
                this.draggedTable = clickedTable;
                this.dragOffsetX = x - clickedTable.x;
                this.dragOffsetY = y - clickedTable.y;
            } else {
                this.selectedTable = clickedTable;
                this.updateTableDetails();
            }
            this.render();
        } else {
            this.selectedTable = null;
            this.updateTableDetails();
            this.render();
        }
    }

    handleMouseMove(e) {
        if (this.isDragging && this.draggedTable) {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            this.draggedTable.x = x - this.dragOffsetX;
            this.draggedTable.y = y - this.dragOffsetY;
            
            this.render();
        }
    }

    handleMouseUp(e) {
        this.isDragging = false;
        this.draggedTable = null;
    }

    handleContextMenu(e) {
        e.preventDefault();
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const clickedTable = this.findTableAt(x, y);
        
        if (clickedTable) {
            this.selectedTable = clickedTable;
            this.updateTableDetails();
            this.render();
            this.showContextMenu(e.clientX, e.clientY);
        }
    }

    showContextMenu(x, y) {
        const menu = document.getElementById('contextMenu');
        menu.style.display = 'block';
        menu.style.left = x + 'px';
        menu.style.top = y + 'px';
    }

    hideContextMenu() {
        document.getElementById('contextMenu').style.display = 'none';
    }

    handleContextAction(action) {
        if (!this.selectedTable) return;

        switch (action) {
            case 'seat':
                this.showSeatGuestsModal();
                break;
            case 'reserve':
                this.reserveTable();
                break;
            case 'timer':
                this.startTimer();
                break;
            case 'clear':
                this.clearTable();
                break;
            case 'delete':
                this.deleteTable();
                break;
        }
    }

    showSeatGuestsModal() {
        document.getElementById('seatGuestsModal').style.display = 'block';
    }

    seatGuests() {
        const guestName = document.getElementById('modalGuestName').value;
        const partySize = parseInt(document.getElementById('modalPartySize').value);
        const duration = parseInt(document.getElementById('estimatedDuration').value);
        
        if (this.selectedTable.capacity < partySize) {
            alert(`Table ${this.selectedTable.name} only has ${this.selectedTable.capacity} seats.`);
            return;
        }

        this.selectedTable.status = 'occupied';
        this.selectedTable.guestName = guestName;
        this.selectedTable.partySize = partySize;
        this.selectedTable.estimatedDuration = duration;
        
        // Start timer automatically
        this.startTimer();
        
        document.getElementById('seatGuestsModal').style.display = 'none';
        document.getElementById('seatGuestsForm').reset();
        
        this.render();
        this.updateStats();
        this.updateTableDetails();
    }

    reserveTable() {
        this.selectedTable.status = 'reserved';
        this.render();
        this.updateStats();
        this.updateTableDetails();
    }

    startTimer() {
        if (!this.selectedTable.timer) {
            this.selectedTable.timerStartTime = Date.now();
            this.selectedTable.timer = setInterval(() => {
                this.updateTableDetails();
            }, 1000);
        }
        this.updateTableDetails();
    }

    stopTimer() {
        if (this.selectedTable && this.selectedTable.timer) {
            clearInterval(this.selectedTable.timer);
            this.selectedTable.timer = null;
            this.selectedTable.timerStartTime = null;
        }
    }

    clearTable() {
        if (this.selectedTable.timer) {
            clearInterval(this.selectedTable.timer);
        }
        this.selectedTable.status = 'available';
        this.selectedTable.guestName = null;
        this.selectedTable.partySize = null;
        this.selectedTable.timer = null;
        this.selectedTable.timerStartTime = null;
        this.selectedTable.estimatedDuration = null;
        
        this.render();
        this.updateStats();
        this.updateTableDetails();
    }

    deleteTable() {
        if (confirm(`Delete table ${this.selectedTable.name}?`)) {
            if (this.selectedTable.timer) {
                clearInterval(this.selectedTable.timer);
            }
            this.tables = this.tables.filter(t => t.id !== this.selectedTable.id);
            this.selectedTable = null;
            this.render();
            this.updateStats();
            this.updateTableDetails();
        }
    }

    findTableAt(x, y) {
        // Search in reverse order to find the top-most table
        for (let i = this.tables.length - 1; i >= 0; i--) {
            if (this.tables[i].contains(x, y)) {
                return this.tables[i];
            }
        }
        return null;
    }

    updateTableDetails() {
        const detailsDiv = document.getElementById('tableInfo');
        const actionsDiv = document.getElementById('tableActions');
        
        if (!this.selectedTable) {
            detailsDiv.innerHTML = '<p class="placeholder">Select a table to view details</p>';
            actionsDiv.style.display = 'none';
            return;
        }

        actionsDiv.style.display = 'block';
        
        let html = `
            <div class="info-row">
                <span class="info-label">Table:</span>
                <span class="info-value">${this.selectedTable.name}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Capacity:</span>
                <span class="info-value">${this.selectedTable.capacity} seats</span>
            </div>
            <div class="info-row">
                <span class="info-label">Shape:</span>
                <span class="info-value">${this.selectedTable.shape}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Status:</span>
                <span class="info-value" style="color: ${this.selectedTable.getColor()}; font-weight: bold;">
                    ${this.selectedTable.status.toUpperCase()}
                </span>
            </div>
        `;

        if (this.selectedTable.guestName) {
            html += `
                <div class="info-row">
                    <span class="info-label">Guest:</span>
                    <span class="info-value">${this.selectedTable.guestName}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Party Size:</span>
                    <span class="info-value">${this.selectedTable.partySize} people</span>
                </div>
            `;
        }

        if (this.selectedTable.timer) {
            const elapsed = Math.floor((Date.now() - this.selectedTable.timerStartTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            html += `<div class="timer-display">⏱️ ${timeStr}</div>`;
            
            if (this.selectedTable.estimatedDuration) {
                const remaining = this.selectedTable.estimatedDuration - minutes;
                if (remaining > 0) {
                    html += `<p style="text-align: center; color: #666;">Est. ${remaining} min remaining</p>`;
                } else {
                    html += `<p style="text-align: center; color: #f44336; font-weight: bold;">⚠️ Over estimated time</p>`;
                }
            }
        }

        detailsDiv.innerHTML = html;
    }

    updateStats() {
        const total = this.tables.length;
        const available = this.tables.filter(t => t.status === 'available').length;
        const occupied = this.tables.filter(t => t.status === 'occupied').length;
        const reserved = this.tables.filter(t => t.status === 'reserved').length;

        document.getElementById('totalTables').textContent = total;
        document.getElementById('availableTables').textContent = available;
        document.getElementById('occupiedTables').textContent = occupied;
        document.getElementById('reservedTables').textContent = reserved;
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid
        this.drawGrid();
        
        // Draw tables
        this.tables.forEach(table => {
            const isSelected = this.selectedTable && table.id === this.selectedTable.id;
            table.draw(this.ctx, isSelected);
        });
    }

    drawGrid() {
        const gridSize = 50;
        this.ctx.strokeStyle = '#f0f0f0';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x < this.canvas.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y < this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    animate() {
        this.render();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize app when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new HostestApp();
});
