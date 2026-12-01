#React
FROM node:22-alpine AS frontend-build

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

#Spring Boot
FROM maven:3.9-eclipse-temurin-25 AS backend-build

WORKDIR /backend

COPY backend/pom.xml ./
COPY backend/src ./src

# Добавляем React в ресурсы Spring Boot
COPY --from=frontend-build /frontend/dist/ ./src/main/resources/static/

RUN mvn -B -DskipTests package


#Запуск
FROM eclipse-temurin:25-jre-noble

WORKDIR /app

COPY --from=backend-build /backend/target/*.jar app.jar

EXPOSE 10000

CMD ["sh", "-c", "exec java -Xms64m -Xmx256m -XX:ActiveProcessorCount=2 -jar app.jar --server.address=0.0.0.0 --server.port=${PORT:-10000}"]
