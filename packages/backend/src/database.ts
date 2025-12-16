import { DataSource } from 'typeorm';
import { User } from './entities/User';
import { Organization } from './entities/Organization';
import { Project } from './entities/Project';
import { Task } from './entities/Task';
import { Sprint } from './entities/Sprint';

let _appDataSource: DataSource | null = null;

export const getAppDataSource = () => {
  if (!_appDataSource) {
    _appDataSource = new DataSource({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      synchronize: false, // Set to false in production
      logging: false,
      entities: [User, Organization, Project, Task, Sprint],
      migrations: ['src/migrations/**/*.ts'],
      subscribers: ['src/subscribers/**/*.ts'],
    });
  }
  return _appDataSource;
};

export const AppDataSource = getAppDataSource();