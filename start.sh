#!/bin/bash

echo "Starting SIMA BPJS Application..."
echo

echo "Starting Backend API..."
cd sima_Bpjs_api && dotnet run &
BACKEND_PID=$!

echo "Waiting for backend to start..."
sleep 5

echo "Starting Frontend..."
cd .. && npm run dev &
FRONTEND_PID=$!

echo
echo "Both applications are starting..."
echo "Backend API: http://localhost:5189"
echo "Frontend: http://localhost:5173"
echo
echo "Press Ctrl+C to stop both applications"

# Function to cleanup on exit
cleanup() {
    echo "Stopping applications..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Trap Ctrl+C
trap cleanup SIGINT

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
