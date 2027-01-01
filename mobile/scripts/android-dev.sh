# npm run android:dev. The variables are only for this command.
set -e
cd "$(dirname "$0")/.."
export APP_VARIANT=dev # see app.config.ts
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17}"
export ANDROID_HOME="${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"
# So that the Mac stays usable: 10 minutes after the last build, Gradle gives its memory back.
# With less Metaspace, the second or third build in a row fails.
export GRADLE_OPTS="-Dorg.gradle.workers.max=4 -Dorg.gradle.daemon.idletimeout=600000 \
  '-Dorg.gradle.jvmargs=-Xmx2g -XX:MaxMetaspaceSize=1g'"

npx expo prebuild --platform android --no-install --no-clean # takes over a new app.config.ts
npx expo run:android --port 8098 "$@"
