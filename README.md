# 🍽️ Hostest - Restaurant Seating Management System

A modern, intuitive hostess restaurant system that allows you to manage tables, seating assignments, and reservations with a visual canvas-based interface.

## ✨ Features

### 🎨 Visual Canvas Interface
- Interactive canvas-based floor plan designer
- Drag and drop table positioning in Edit Mode
- Color-coded table states for quick status identification
- Grid-based layout for precise table placement
- Support for multiple table shapes (Circle, Square, Rectangle)

### 🪑 Table Management
- Create custom tables with:
  - Custom names (e.g., T1, A5, VIP1)
  - Configurable capacity (1-20 seats)
  - Different shapes (Circle, Square, Rectangle)
- Edit mode for repositioning tables
- Delete individual tables or clear all
- Real-time visual feedback

### 👥 Seating & Guest Management
- Assign guests to tables with:
  - Guest name tracking
  - Party size validation
  - Estimated dining duration
- Automatic capacity checking
- Clear tables when guests leave

### 📅 Reservation System
- Create reservations with:
  - Guest name
  - Party size
  - Time slot
- Assign reservations to available tables
- Track assigned vs pending reservations
- Visual reservation list

### ⏱️ Timer Functionality
- Start timers for occupied tables
- Real-time elapsed time display
- Estimated remaining time calculation
- Visual timer indicators on canvas
- Automatic turnover time tracking

### 🎨 Color Coding System
- 🟢 **Green** - Available tables
- 🔴 **Red** - Occupied tables
- 🟠 **Orange** - Reserved tables
- 🟣 **Purple** - Selected table highlight

### 📊 Real-time Statistics
- Total table count
- Available tables
- Occupied tables
- Reserved tables

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, or Edge)
- No server or build tools required!

### Installation

1. Clone the repository:
```bash
git clone https://github.com/cdapayne/Hostest.git
cd Hostest
```

2. Open `index.html` in your web browser:
```bash
# On macOS
open index.html

# On Linux
xdg-open index.html

# On Windows
start index.html
```

Or simply double-click the `index.html` file.

## 📖 How to Use

### Setting Up Your Restaurant

1. **Add Tables**
   - Fill in the "Add New Table" form in the left sidebar
   - Enter table name, capacity, and select shape
   - Click "Create Table" to add it to the floor plan
   - Tables appear in the center of the canvas

2. **Arrange Your Layout**
   - Click "Edit Mode" button to enable table repositioning
   - Drag tables to desired positions
   - Click "Edit Mode" again to disable and return to normal mode

### Managing Seating

1. **Seat Guests**
   - Click on an available table to select it
   - Click "Seat Guests" button or right-click for quick menu
   - Enter guest name, party size, and estimated duration
   - Timer starts automatically

2. **View Table Status**
   - Click any table to see detailed information
   - Table Details panel shows:
     - Table name and capacity
     - Current status
     - Guest information (if occupied)
     - Active timer (if running)

### Handling Reservations

1. **Create Reservation**
   - Use "Reservations" form in the left sidebar
   - Enter guest name, party size, and time
   - Click "Add Reservation"

2. **Assign Reservation to Table**
   - Select a table on the canvas
   - Click "Assign to Table" button on the reservation
   - System validates capacity automatically

### Using Timers

- **Start Timer**: Click on an occupied table and select "Start Timer"
- **View Timer**: Active timers display on the table and in details panel
- **Monitor Progress**: See elapsed time and estimated remaining time
- **Clear Table**: Click "Clear Table" to mark as available and stop timer

### Quick Actions

**Right-Click Context Menu** (on any table):
- 👥 Seat Guests
- 📅 Reserve
- ⏱️ Start Timer
- ✅ Clear Table
- 🗑️ Delete

## 🎮 Keyboard & Mouse Controls

- **Left Click**: Select table
- **Right Click**: Open context menu
- **Drag** (Edit Mode): Move tables
- **🔍+ / 🔍-**: Zoom in/out (future feature)

## 🏗️ Project Structure

```
Hostest/
├── index.html      # Main HTML structure
├── style.css       # Styles and responsive design
├── app.js          # Application logic and canvas rendering
└── README.md       # Documentation
```

## 🛠️ Technical Details

### Technologies Used
- **HTML5 Canvas** - For interactive floor plan visualization
- **Vanilla JavaScript** - No frameworks, pure performance
- **CSS3** - Modern styling with gradients and animations
- **ES6 Classes** - Clean, object-oriented architecture

### Key Components

1. **Table Class** - Represents individual tables with properties and methods
2. **Reservation Class** - Manages reservation data
3. **HostestApp Class** - Main application controller handling:
   - Canvas rendering
   - Event handling
   - State management
   - UI updates

## 🎨 Customization

### Changing Colors

Edit `style.css` to customize the color scheme:
```css
/* Available: Green */
case 'available': return '#4CAF50';

/* Occupied: Red */
case 'occupied': return '#f44336';

/* Reserved: Orange */
case 'reserved': return '#FF9800';
```

### Adding Table Shapes

Add new shapes in `app.js` by extending the `Table.draw()` method.

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile devices (with touch support)

## 🔮 Future Enhancements

Potential features for future versions:
- Save/Load floor plan configurations
- Export data to JSON
- Print floor plan
- Multiple floor support
- Staff assignment tracking
- Historical data and analytics
- Integration with POS systems

## 🤝 Contributing

Contributions are welcome! Feel free to:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 👥 Author

Created by the Hostest team

## 🙏 Acknowledgments

- Inspired by modern restaurant management systems
- Canvas visualization inspired by story flow projects
- Built with ❤️ for the hospitality industry

---

**Happy Hosting! 🎉**