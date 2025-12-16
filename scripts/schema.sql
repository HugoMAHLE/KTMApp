-- PostgreSQL database schema for KTM Web Application
-- This script creates the 'ktm_web' database and all necessary tables based on TypeORM entities.

-- Create the database
CREATE DATABASE ktm_web;

-- Connect to the database
\c ktm_web;

-- Create custom types (enums)
CREATE TYPE user_role AS ENUM ('admin', 'manager', 'developer', 'viewer', 'guest');
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high');

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create organization table
CREATE TABLE organization (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger for organization updated_at
CREATE TRIGGER update_organization_updated_at BEFORE UPDATE ON organization
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create user table
CREATE TABLE "user" (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'guest',
    "organizationId" INTEGER REFERENCES organization(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger for user updated_at
CREATE TRIGGER update_user_updated_at BEFORE UPDATE ON "user"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create project table
CREATE TABLE project (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    "organizationId" INTEGER NOT NULL REFERENCES organization(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger for project updated_at
CREATE TRIGGER update_project_updated_at BEFORE UPDATE ON project
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create sprint table
CREATE TABLE sprint (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "projectId" INTEGER NOT NULL REFERENCES project(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger for sprint updated_at
CREATE TRIGGER update_sprint_updated_at BEFORE UPDATE ON sprint
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create task table
CREATE TABLE task (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status task_status DEFAULT 'todo',
    priority task_priority DEFAULT 'medium',
    "assigneeId" INTEGER REFERENCES "user"(id),
    "projectId" INTEGER NOT NULL REFERENCES project(id),
    "sprintId" INTEGER REFERENCES sprint(id),
    impact INTEGER,
    effort INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger for task updated_at
CREATE TRIGGER update_task_updated_at BEFORE UPDATE ON task
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for optimized queries
CREATE INDEX idx_user_organization_id ON "user"("organizationId");
CREATE INDEX idx_user_created_at ON "user"(created_at);

CREATE INDEX idx_organization_created_at ON organization(created_at);

CREATE INDEX idx_project_organization_id ON project("organizationId");
CREATE INDEX idx_project_created_at ON project(created_at);

CREATE INDEX idx_sprint_project_id ON sprint("projectId");
CREATE INDEX idx_sprint_created_at ON sprint(created_at);

CREATE INDEX idx_task_assignee_id ON task("assigneeId");
CREATE INDEX idx_task_project_id ON task("projectId");
CREATE INDEX idx_task_sprint_id ON task("sprintId");
CREATE INDEX idx_task_status ON task(status);
CREATE INDEX idx_task_created_at ON task(created_at);