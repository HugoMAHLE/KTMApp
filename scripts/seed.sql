-- Seed data for KTM Web Application
-- This script populates the database with test data for all tables.
-- Run this after creating the schema.

-- Insert organizations
INSERT INTO organization (name) VALUES
('Tech Innovations Inc.'),
('Global Solutions Ltd.'),
('StartupXYZ');

-- Insert users (passwords are plain text for testing; in production, use hashed passwords)
INSERT INTO "user" (email, password, role, "organizationId") VALUES
('admin@tech.com', 'adminpass', 'admin', 1),
('manager@tech.com', 'mgrpass', 'manager', 1),
('dev1@tech.com', 'devpass', 'developer', 1),
('dev2@tech.com', 'devpass', 'developer', 1),
('viewer@tech.com', 'viewpass', 'viewer', 1),
('admin@global.com', 'adminpass', 'admin', 2),
('manager@global.com', 'mgrpass', 'manager', 2),
('dev@global.com', 'devpass', 'developer', 2),
('viewer@global.com', 'viewpass', 'viewer', 2),
('guest@startup.com', 'guestpass', 'guest', 3),
('dev@startup.com', 'devpass', 'developer', 3);

-- Insert projects
INSERT INTO project (name, description, "organizationId") VALUES
('Project Alpha', 'A cutting-edge web application for task management.', 1),
('Project Beta', 'Mobile app development for e-commerce.', 1),
('Project Gamma', 'AI-powered analytics platform.', 2),
('Project Delta', 'Open-source collaboration tool.', 3);

-- Insert sprints
INSERT INTO sprint (name, "startDate", "endDate", "projectId") VALUES
('Sprint 1', '2023-01-01', '2023-01-14', 1),
('Sprint 2', '2023-01-15', '2023-01-28', 1),
('Sprint 1', '2023-02-01', '2023-02-14', 2),
('Sprint 1', '2023-03-01', '2023-03-14', 3),
('Sprint 1', '2023-04-01', '2023-04-14', 4);

-- Insert tasks
INSERT INTO task (title, description, status, priority, "assigneeId", "projectId", "sprintId", impact, effort) VALUES
('Design user interface', 'Create wireframes and mockups for the main dashboard.', 'done', 'high', 3, 1, 1, 8, 5),
('Implement authentication', 'Set up login and registration functionality.', 'in_progress', 'high', 4, 1, 1, 9, 7),
('Write unit tests', 'Add comprehensive unit tests for core modules.', 'todo', 'medium', 3, 1, 2, 6, 4),
('Optimize database queries', 'Improve performance of slow queries.', 'todo', 'low', NULL, 1, NULL, 5, 3),
('Mobile app UI design', 'Design responsive UI for mobile application.', 'in_progress', 'high', 5, 2, 3, 7, 6),
('Integrate payment gateway', 'Implement secure payment processing.', 'todo', 'high', NULL, 2, 3, 10, 8),
('Develop AI model', 'Build and train machine learning model for predictions.', 'done', 'high', 8, 3, 4, 9, 10),
('Create analytics dashboard', 'Design and implement data visualization dashboard.', 'in_progress', 'medium', 8, 3, 4, 7, 5),
('Set up CI/CD pipeline', 'Configure automated testing and deployment.', 'todo', 'medium', NULL, 3, NULL, 6, 4),
('Collaborative editing feature', 'Implement real-time collaborative document editing.', 'todo', 'high', 11, 4, 5, 8, 9),
('Bug fixes and maintenance', 'Address reported bugs and perform maintenance tasks.', 'in_progress', 'low', 11, 4, 5, 4, 2),
('User feedback integration', 'Incorporate user feedback into product roadmap.', 'todo', 'medium', NULL, 4, NULL, 5, 3),
('API documentation', 'Write comprehensive API documentation.', 'done', 'low', 4, 1, 2, 3, 2),
('Security audit', 'Conduct thorough security assessment.', 'todo', 'high', NULL, 2, NULL, 10, 6),
('Performance monitoring', 'Set up monitoring tools for application performance.', 'in_progress', 'medium', 3, 1, NULL, 6, 4);