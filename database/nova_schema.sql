-- NOVA Agency Database Schema
-- Run this in phpMyAdmin (XAMPP)

CREATE DATABASE IF NOT EXISTS nova_agency CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nova_agency;

-- Users Table (All roles: admin, team_member, client)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'team_member', 'client') DEFAULT 'client',
    avatar VARCHAR(255) DEFAULT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    bio TEXT DEFAULT NULL,
    position VARCHAR(100) DEFAULT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Services Table
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    long_description TEXT,
    icon VARCHAR(50) DEFAULT 'briefcase',
    features JSON,
    price_range VARCHAR(50),
    image VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects Table
CREATE TABLE projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    client_id INT NOT NULL,
    assigned_to INT,
    service_id INT,
    status ENUM('pending', 'in_progress', 'review', 'completed', 'cancelled') DEFAULT 'pending',
    progress INT DEFAULT 0,
    start_date DATE,
    deadline DATE,
    budget DECIMAL(10,2),
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL
);

-- Project Comments/Messages
CREATE TABLE project_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    sender_id INT NOT NULL,
    receiver_id INT,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Contact Messages (Website Contact Form)
CREATE TABLE contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    subject VARCHAR(200),
    message TEXT NOT NULL,
    status ENUM('new', 'read', 'replied', 'archived') DEFAULT 'new',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service Requests (Clients requesting services)
CREATE TABLE service_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT NOT NULL,
    service_id INT NOT NULL,
    project_id INT,
    requirements TEXT,
    budget DECIMAL(10,2),
    timeline VARCHAR(100),
    status ENUM('pending', 'approved', 'rejected', 'in_progress') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- Portfolio/Work Showcase
CREATE TABLE portfolio (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    image VARCHAR(255),
    client_name VARCHAR(100),
    project_url VARCHAR(255),
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Team Assignments (Admin assigns projects to team members)
CREATE TABLE team_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    team_member_id INT NOT NULL,
    project_id INT NOT NULL,
    assigned_by INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (team_member_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_assignment (team_member_id, project_id)
);

-- Activity Logs
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Insert Default Admin
INSERT INTO users (full_name, email, password, role, position) VALUES 
('Admin User', 'admin@nova.com', '$2b$10$YourHashedPasswordHere', 'admin', 'CEO & Founder');

-- Insert Default Services
INSERT INTO services (title, slug, description, long_description, icon, features, price_range) VALUES
('Social Media Management', 'social-media', 'Grow your brand across all platforms with strategic content and engagement.', 'We handle everything from content creation to community management. Our team creates engaging posts, manages your calendar, responds to comments, and analyzes performance metrics to ensure maximum growth.', 'share-2', '["Content Strategy", "Daily Posting", "Community Management", "Analytics Reports", "Hashtag Research", "Influencer Outreach"]', '$500 - $2,000/mo'),
('Content Creation', 'content-creation', 'High-quality visual and written content that tells your brand story.', 'From blog posts to video production, we create content that resonates with your audience. Our creative team handles photography, videography, graphic design, and copywriting.', 'camera', '["Photography", "Videography", "Graphic Design", "Copywriting", "Video Editing", "Animation"]', '$300 - $1,500/project'),
('Digital Marketing', 'digital-marketing', 'Data-driven marketing campaigns that convert visitors into customers.', 'Comprehensive digital marketing strategies including SEO, PPC, email marketing, and conversion optimization. We focus on ROI and measurable results.', 'trending-up', '["SEO Optimization", "Google Ads", "Facebook Ads", "Email Campaigns", "Conversion Tracking", "A/B Testing"]', '$1,000 - $5,000/mo'),
('Web Development', 'web-development', 'Custom websites and web applications built for performance and scale.', 'From landing pages to complex web applications, we build digital experiences that drive results. Our developers specialize in React, Node.js, and modern web technologies.', 'code', '["Custom Websites", "E-commerce", "Web Applications", "API Integration", "Performance Optimization", "Maintenance"]', '$2,000 - $10,000/project'),
('Brand Strategy', 'brand-strategy', 'Build a memorable brand identity that stands out in the market.', 'We help you define your brand voice, visual identity, and market positioning. From logo design to brand guidelines, we create cohesive brand experiences.', 'target', '["Brand Identity", "Logo Design", "Brand Guidelines", "Market Research", "Competitor Analysis", "Brand Voice"]', '$1,500 - $5,000/project'),
('Photography', 'photography', 'Professional photography services for products, events, and portraits.', 'Our photographers capture stunning visuals that elevate your brand. We specialize in product photography, corporate events, headshots, and lifestyle shoots.', 'aperture', '["Product Photography", "Event Coverage", "Corporate Headshots", "Lifestyle Shoots", "Photo Editing", "Drone Photography"]', '$400 - $2,000/session');

-- Insert sample portfolio (made-up clients; the site labels them as concepts)
INSERT INTO portfolio (title, description, category, client_name, is_featured) VALUES
('Luxury Brand Launch', 'A name, a bag and a look for a fashion house that wants to be recognised from across the street.', 'branding', 'Luxe Fashion', TRUE),
('Tech Startup Growth', 'One bold post format a small team could repeat every day without it getting old.', 'social-media', 'TechFlow', TRUE),
('E-commerce Platform', 'A shop built around a single question per page, so the next step is always obvious.', 'web-dev', 'ShopMax', TRUE),
('Restaurant Campaign', 'A dark street, one lit sign and nothing else to read.', 'marketing', 'Gourmet Bites', FALSE);
