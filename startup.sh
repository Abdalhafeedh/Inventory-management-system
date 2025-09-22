#!/bin/bash

# Inventory Management System - GCE Startup Script
# This script sets up the application on a Google Compute Engine instance

set -e

echo "Starting Inventory Management System setup..."

# Update system packages
apt-get update
apt-get install -y nodejs npm git

# Clone the repository (replace with your actual repository URL)
# git clone https://github.com/yourusername/inventory-management-system.git /opt/inventory-system
# cd /opt/inventory-system

# For this demo, we'll assume the code is already in /opt/inventory-system
cd /opt/inventory-system

# Install dependencies
npm install

# Create systemd service
cat > /etc/systemd/system/inventory.service << EOF
[Unit]
Description=Inventory Management System
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/inventory-system
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=8080

[Install]
WantedBy=multi-user.target
EOF

# Set proper permissions
chown -R www-data:www-data /opt/inventory-system
chmod +x /opt/inventory-system/startup.sh

# Enable and start the service
systemctl daemon-reload
systemctl enable inventory.service
systemctl start inventory.service

# Check service status
systemctl status inventory.service

echo "Inventory Management System setup complete!"
echo "Service is running on port 8080"
echo "Check status with: systemctl status inventory.service"
echo "View logs with: journalctl -u inventory.service -f"
