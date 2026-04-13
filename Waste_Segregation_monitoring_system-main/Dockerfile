FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install dependencies
RUN cd backend && npm ci && cd ..
RUN cd frontend && npm ci && cd ..

# Copy source code
COPY backend ./backend
COPY frontend ./frontend

# Build frontend
WORKDIR /app/frontend
RUN npm run build

# Copy built frontend to backend public folder
RUN cp -r dist ../backend/public || true

# Expose ports
EXPOSE 3001 5173

# Start backend
WORKDIR /app/backend
CMD ["npm", "start"]
