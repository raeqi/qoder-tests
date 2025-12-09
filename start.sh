#!/bin/bash

# Quick Start Script for Modern UI Application
# This script helps you quickly open and test the application

echo "🚀 Modern UI Application - Quick Start"
echo "======================================"
echo ""

# Check if Python 3 is installed
if command -v python3 &> /dev/null; then
    echo "✓ Python 3 detected"
    echo ""
    echo "Starting local server on http://localhost:8000"
    echo "Press Ctrl+C to stop the server"
    echo ""
    
    # Start Python HTTP server
    python3 -m http.server 8000
else
    echo "⚠ Python 3 not found"
    echo ""
    echo "Alternative methods to open the application:"
    echo "1. Simply open index.html in your browser"
    echo "2. Use another HTTP server (e.g., 'npx http-server')"
    echo ""
fi
