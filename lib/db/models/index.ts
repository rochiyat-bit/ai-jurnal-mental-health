import sequelize from '../sequelize';
import User from './User';
import JournalEntry from './JournalEntry';
import Alert from './Alert';
import MoodAnalysis from './MoodAnalysis';

// Define associations
User.hasMany(JournalEntry, {
  foreignKey: 'userId',
  as: 'journalEntries',
});

JournalEntry.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

User.hasMany(Alert, {
  foreignKey: 'userId',
  as: 'alerts',
});

Alert.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

User.hasMany(MoodAnalysis, {
  foreignKey: 'userId',
  as: 'moodAnalyses',
});

MoodAnalysis.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// Sync database (creates tables if they don't exist)
export const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Sync all models
    await sequelize.sync({ alter: false });
    console.log('Database synchronized successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    throw error;
  }
};

export { sequelize, User, JournalEntry, Alert, MoodAnalysis };
