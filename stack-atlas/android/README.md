# Android lab: a pocket study notebook

Save a one-line learning note, close the app, then reopen it. It lists the newest 50 notes and keeps older rows on disk. No Internet permission, accounts, analytics, backend, or cloud credentials. Clearing app data or uninstalling deletes this notebook.

**Follow a write:** `Notebook.java` takes the input → a single background executor calls `Store.add()` → SQLite inserts a row in the app-private `study.db` → a query returns titles in descending ID order → the UI thread updates the list. The schema is [one SQL file](app/src/main/assets/schema.sql). Java, platform Views, and SQLiteOpenHelper are deliberate here: you can trace a complete write without a framework. For a larger Kotlin app, compare Compose + ViewModel + Room.

## Run it

Open this directory (not the Tracewise root) as an Android project. Use **Gradle 8.9**, Android Gradle Plugin **8.7.3**, **JDK 17**, Android SDK **35** and Build Tools **34.0.0**. With a local Gradle 8.9 installation on PATH and `ANDROID_HOME` pointing at your SDK:

```sh
gradle :app:assembleDebug
# With an Android 6+ emulator or development phone connected:
gradle :app:installDebug
adb shell am start -n dev.tracewise.notebook/.Notebook
gradle :app:connectedDebugAndroidTest
```

For an Android Studio run, select the `app` configuration and a device after Gradle sync. This source-only lab does not bundle Gradle or a signing key. The debug APK is generated under `app/build/outputs/apk/debug/`.

## Verify and extend

`python3 -m unittest -v` from this directory checks the exact bundled SQL schema, not Android UI behavior. The device instrumentation test opens the real store, saves a note, closes and reopens it, then reads the value back. To check the UI yourself, try a blank title, save two distinct notes, and force-stop/reopen: the newest note should still be first. **Exercise:** add a creation time without losing existing users' data. Introduce a v2 migration and test upgrading a database already containing notes; changing the v1 CREATE statement alone is not a migration.
