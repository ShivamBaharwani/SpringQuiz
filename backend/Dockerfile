# ===============================
# Stage 1: Build the Spring Boot app
# ===============================
FROM maven:3.9.6-eclipse-temurin-21 AS builder

# Set working directory
WORKDIR /app

# Copy pom.xml and download dependencies first (better caching)
COPY ./pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code
COPY ./src ./src

# Package the application (skip tests for faster build, optional)
RUN mvn clean package -DskipTests

# ===============================
# Stage 2: Run the Spring Boot app
# ===============================
FROM eclipse-temurin:21-jre-alpine AS runner

WORKDIR /app

# Copy the built jar from builder stage
COPY --from=builder /app/target/*.jar app.jar

# Expose Spring Boot default port
EXPOSE 8080

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]