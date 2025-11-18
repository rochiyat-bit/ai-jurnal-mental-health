import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';

export type TrendDirection = 'improving' | 'declining' | 'stable';

interface MoodAnalysisAttributes {
  id: number;
  userId: number;
  analysisDate: Date;
  avgMood7d: number | null;
  avgMood14d: number | null;
  avgMood30d: number | null;
  trend: TrendDirection;
  analysisData: Record<string, any>;
  createdAt?: Date;
}

interface MoodAnalysisCreationAttributes extends Optional<MoodAnalysisAttributes, 'id' | 'avgMood7d' | 'avgMood14d' | 'avgMood30d' | 'analysisData'> {}

class MoodAnalysis extends Model<MoodAnalysisAttributes, MoodAnalysisCreationAttributes> implements MoodAnalysisAttributes {
  public id!: number;
  public userId!: number;
  public analysisDate!: Date;
  public avgMood7d!: number | null;
  public avgMood14d!: number | null;
  public avgMood30d!: number | null;
  public trend!: TrendDirection;
  public analysisData!: Record<string, any>;

  public readonly createdAt!: Date;
}

MoodAnalysis.init(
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
    analysisDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'analysis_date',
    },
    avgMood7d: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'avg_mood_7d',
    },
    avgMood14d: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'avg_mood_14d',
    },
    avgMood30d: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'avg_mood_30d',
    },
    trend: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        isIn: [['improving', 'declining', 'stable']],
      },
    },
    analysisData: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
      field: 'analysis_data',
    },
  },
  {
    sequelize,
    tableName: 'mood_analysis',
    timestamps: true,
    updatedAt: false,
    underscored: true,
  }
);

export default MoodAnalysis;
