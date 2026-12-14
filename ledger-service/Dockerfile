FROM maven:3.9.9-eclipse-temurin-21 AS build
ARG SERVICE
WORKDIR /app
COPY pom.xml .
COPY ${SERVICE}/pom.xml ${SERVICE}/
COPY ${SERVICE}/src ${SERVICE}/src
RUN mvn -q -pl ${SERVICE} -am -DskipTests package
FROM eclipse-temurin:21-jre-alpine
ARG SERVICE
WORKDIR /app
COPY --from=build /app/${SERVICE}/target/*.jar app.jar
ENTRYPOINT ["java","-jar","app.jar"]