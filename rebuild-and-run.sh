#!/bin/bash

# Car Rental System - Rebuild and Run Script

echo "========================================"
echo "Car Rental System - Rebuild Backend"
echo "========================================"

cd ~/carental-system-101/carrental-system

echo "\n1. Cleaning previous build..."
mvn clean

echo "\n2. Compiling all Java files..."
mvn compile

echo "\n3. Running Spring Boot application..."
echo "Backend will start on http://localhost:8080"
echo "Press Ctrl+C to stop"
echo "\n"

mvn spring-boot:run
