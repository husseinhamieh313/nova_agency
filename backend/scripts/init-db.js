const mysql = require('mysql2/promise');
require('dotenv').config();
const { getAdminPassword, printAdminLogin } = require('./admin-password');

async function initDatabase() {
  try {
    // Checked first, so a rejected password stops before anything is dropped
    const admin = getAdminPassword();

    // First connection without database to create it
    let connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    await connection.execute('DROP DATABASE IF EXISTS nova_agency');
    await connection.execute('CREATE DATABASE IF NOT EXISTS nova_agency CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('✅ Database created');
    
    await connection.end();
    
    // Reconnect with database selected
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'nova_agency'
    });

    // Create tables
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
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
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS services (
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
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS projects (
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
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS project_comments (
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
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        subject VARCHAR(200),
        message TEXT NOT NULL,
        status ENUM('new', 'read', 'replied', 'archived') DEFAULT 'new',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS service_requests (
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
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS portfolio (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        category VARCHAR(50),
        image VARCHAR(255),
        client_name VARCHAR(100),
        project_url VARCHAR(255),
        is_featured BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS team_assignments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        team_member_id INT NOT NULL,
        project_id INT NOT NULL,
        assigned_by INT NOT NULL,
        assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (team_member_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
        FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_assignment (team_member_id, project_id)
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        action VARCHAR(100) NOT NULL,
        details TEXT,
        ip_address VARCHAR(45),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Insert default admin
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(admin.password, salt);

    await connection.execute(
      `INSERT INTO users (id, full_name, email, password, role, position, is_active) 
       VALUES (1, 'Admin User', 'admin@nova.com', ?, 'admin', 'CEO & Founder', TRUE)
       ON DUPLICATE KEY UPDATE
         full_name = VALUES(full_name),
         password = VALUES(password),
         role = VALUES(role),
         position = VALUES(position),
         is_active = VALUES(is_active)`,
      [hashedPassword]
    );

    // Update existing admin password if the row already exists and ensure the admin account remains active
    const services = [
      ['Social Media Management', 'social-media', 'Grow your brand across all platforms with strategic content and engagement.', 'We handle everything from content creation to community management. Our team creates engaging posts, manages your calendar, responds to comments, and analyzes performance metrics to ensure maximum growth.', 'share-2', JSON.stringify(["Content Strategy", "Daily Posting", "Community Management", "Analytics Reports", "Hashtag Research", "Influencer Outreach"]), '$500 - $2,000/mo'],
      ['Content Creation', 'content-creation', 'High-quality visual and written content that tells your brand story.', 'From blog posts to video production, we create content that resonates with your audience. Our creative team handles photography, videography, graphic design, and copywriting.', 'camera', JSON.stringify(["Photography", "Videography", "Graphic Design", "Copywriting", "Video Editing", "Animation"]), '$300 - $1,500/project'],
      ['Digital Marketing', 'digital-marketing', 'Data-driven marketing campaigns that convert visitors into customers.', 'Comprehensive digital marketing strategies including SEO, PPC, email marketing, and conversion optimization. We focus on ROI and measurable results.', 'trending-up', JSON.stringify(["SEO Optimization", "Google Ads", "Facebook Ads", "Email Campaigns", "Conversion Tracking", "A/B Testing"]), '$1,000 - $5,000/mo'],
      ['Web Development', 'web-development', 'Custom websites and web applications built for performance and scale.', 'From landing pages to complex web applications, we build digital experiences that drive results. Our developers specialize in React, Node.js, and modern web technologies.', 'code', JSON.stringify(["Custom Websites", "E-commerce", "Web Applications", "API Integration", "Performance Optimization", "Maintenance"]), '$2,000 - $10,000/project'],
      ['Brand Strategy', 'brand-strategy', 'Build a memorable brand identity that stands out in the market.', 'We help you define your brand voice, visual identity, and market positioning. From logo design to brand guidelines, we create cohesive brand experiences.', 'target', JSON.stringify(["Brand Identity", "Logo Design", "Brand Guidelines", "Market Research", "Competitor Analysis", "Brand Voice"]), '$1,500 - $5,000/project'],
      ['Photography', 'photography', 'Professional photography services for products, events, and portraits.', 'Our photographers capture stunning visuals that elevate your brand. We specialize in product photography, corporate events, headshots, and lifestyle shoots.', 'aperture', JSON.stringify(["Product Photography", "Event Coverage", "Corporate Headshots", "Lifestyle Shoots", "Photo Editing", "Drone Photography"]), '$400 - $2,000/session']
    ];

    for (const s of services) {
      await connection.execute(
        `INSERT IGNORE INTO services (title, slug, description, long_description, icon, features, price_range) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        s
      );
    }

    console.log('✅ Tables and default data created');
    printAdminLogin(admin);
    console.log('📊 Database ready!');

    await connection.end();
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    process.exit(1);
  }
}

initDatabase();