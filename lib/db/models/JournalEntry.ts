import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';

export type EmotionCategory = 'happy' | 'sad' | 'anxious' | 'angry' | 'neutral' | 'stressed' | 'energetic';
export type Activity = 'work' | 'exercise' | 'social' | 'relaxation' | 'hobby' | 'sleep';
export type EntryStatus = 'draft' | 'published';

interface JournalEntryAttributes {
  id: number;
  userId: number;
  entryDate: Date;
  moodRating: number;
  emotionCategory: EmotionCategory;
  content: string;
  activities: Activity[];
  sleepQuality: number | null;
  energyLevel: number | null;
  tags: string[];
  status: EntryStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

interface JournalEntryCreationAttributes extends Optional<JournalEntryAttributes, 'id' | 'sleepQuality' | 'energyLevel' | 'tags' | 'status'> {}

class JournalEntry extends Model<JournalEntryAttributes, JournalEntryCreationAttributes> implements JournalEntryAttributes {
  public id!: number;
  public userId!: number;
  public entryDate!: Date;
  public moodRating!: number;
  public emotionCategory!: EmotionCategory;
  public content!: string;
  public activities!: Activity[];
  public sleepQuality!: number | null;
  public energyLevel!: number | null;
  public tags!: string[];
  public status!: EntryStatus;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

JournalEntry.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    entryDate: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'entry_date',
    },
    moodRating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'mood_rating',
      validate: {
        min: 1,
        max: 10,
      },
    },
    emotionCategory: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'emotion_category',
      validate: {
        isIn: [['happy', 'sad', 'anxious', 'angry', 'neutral', 'stressed', 'energetic']],
      },
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    activities: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    sleepQuality: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'sleep_quality',
      validate: {
        min: 1,
        max: 5,
      },
    },
    energyLevel: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'energy_level',
      validate: {
        min: 1,
        max: 5,
      },
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'published',
      validate: {
        isIn: [['draft', 'published']],
      },
    },
  },
  {
    sequelize,
    tableName: 'journal_entries',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['user_id', 'entry_date'],
      },
    ],
  }
);

export default JournalEntry;
