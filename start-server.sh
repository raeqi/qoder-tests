#!/bin/bash

# Simple HTTP server script for testing the Tomato Timer application

echo "Starting Tomato Timer Web Server..."
echo "Open your browser and navigate to: http://localhost:8080"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Try to find an available HTTP server
if command -v python3 &> /dev/null; then
    python3 -m http.server 8080
elif command -v python &> /dev/null; then
    python -m http.server 8080
elif command -v php &> /dev/null; then
    php -S localhost:8080
else
    echo "Error: No suitable HTTP server found."
    echo "Please install Python or PHP to run the server."
    echo ""
    echo "Alternatively, you can:"
    echo "1. Open index.html directly in your browser"
    echo "2. Use any other HTTP server of your choice"
    exit 1
fi
