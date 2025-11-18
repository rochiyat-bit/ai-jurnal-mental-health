import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize';

export type AlertType = 'depression_pattern' | 'anxiety_pattern' | 'red_flag' | 'sleep_issue' | 'declining_mood';
export type AlertSeverity = 'info' | 'warning' | 'critical';

interface AlertAttributes {
  id: number;
  userId: number;
  alertType: AlertType;
  severity: AlertSeverity;
  title: string;
  description: string;
  recommendations: string | null;
  detectedAt: Date;
  acknowledgedAt: Date | null;
  isAcknowledged: boolean;
}

interface AlertCreationAttributes extends Optional<AlertAttributes, 'id' | 'recommendations' | 'acknowledgedAt' | 'isAcknowledged'> {}

class Alert extends Model<AlertAttributes, AlertCreationAttributes> implements AlertAttributes {
  public id!: number;
  public userId!: number;
  public alertType!: AlertType;
  public severity!: AlertSeverity;
  public title!: string;
  public description!: string;
  public recommendations!: string | null;
  public detectedAt!: Date;
  public acknowledgedAt!: Date | null;
  public isAcknowledged!: boolean;
}

Alert.init(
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
    alertType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'alert_type',
      validate: {
        isIn: [['depression_pattern', 'anxiety_pattern', 'red_flag', 'sleep_issue', 'declining_mood']],
      },
    },
    severity: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        isIn: [['info', 'warning', 'critical']],
      },
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    recommendations: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    detectedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'detected_at',
    },
    acknowledgedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'acknowledged_at',
    },
    isAcknowledged: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_acknowledged',
    },
  },
  {
    sequelize,
    tableName: 'alerts',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        fields: ['user_id', 'detected_at'],
      },
    ],
  }
);

export default Alert;
