#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
mvn -B -f dynamo-pom.xml org.apache.maven.plugins:maven-dependency-plugin:3.8.1:copy-dependencies
exec java -Dsqlite4java.library.path=target/dependency -cp 'target/dependency/*' software.amazon.dynamodb.services.local.main.ServerRunner -inMemory -sharedDb -port 8027 -disableTelemetry
