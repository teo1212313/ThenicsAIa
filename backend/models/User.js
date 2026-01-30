const fs = require('fs');
const path = require('path');

// Persistent storage location
const DATA_DIR = path.join(__dirname, '../database');
const DB_FILE = path.join(DATA_DIR, 'users.json');

// Ensure database file exists on startup
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
}

class User {
  constructor(data) {
    Object.assign(this, data);
    
    // Ensure Defaults
    this.waterIntake = this.waterIntake || 0;
    this.waterGoal = this.waterGoal || 3.0;
    this.workoutsCompleted = this.workoutsCompleted || 0;
    this.caloriesBurned = this.caloriesBurned || 0;
    this.minutesTrained = this.minutesTrained || 0;
    this.streak = this.streak || 0;
    this.history = this.history || {};
    this.savedWorkouts = this.savedWorkouts || [];
    this.notificationsEnabled = this.notificationsEnabled || false;
    this.defaultRestTime = this.defaultRestTime || 60;
  }

  // --- Helpers ---
  static readData() {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data) || [];
    } catch (err) {
      console.error("Database Read Error:", err);
      return [];
    }
  }

  static writeData(users) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
    } catch (err) {
      console.error("Database Write Error:", err);
    }
  }

  // --- Database Operations ---

  static async findOne(criteria) {
    const users = this.readData();
    // Find user where all criteria match
    const user = users.find(u => 
      Object.keys(criteria).every(key => u[key] === criteria[key])
    );
    return user ? new User(user) : null;
  }

  static async findOneAndUpdate(criteria, updates, options) {
    const users = this.readData();
    const index = users.findIndex(u => u.id === criteria.id);
    
    if (index === -1) return null;

    const currentUser = users[index];
    const updatedUser = { ...currentUser, ...updates };
    
    // Update timestamp
    updatedUser.updatedAt = new Date().toISOString();

    users[index] = updatedUser;
    this.writeData(users);
    
    return new User(updatedUser);
  }

  async save() {
    const users = User.readData();
    const existingIndex = users.findIndex(u => u.id === this.id);
    
    this.updatedAt = new Date().toISOString();
    
    if (existingIndex >= 0) {
      users[existingIndex] = this;
    } else {
      this.createdAt = new Date().toISOString();
      users.push(this);
    }
    
    User.writeData(users);
    return this;
  }
}

module.exports = User;
