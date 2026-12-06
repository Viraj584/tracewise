package dev.tracewise.notebook;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Scanner;

final class Store extends SQLiteOpenHelper {
    private final Context context;
    Store(Context context, String name) {
        super(context, name, null, 1);
        this.context = context.getApplicationContext();
    }
    @Override public void onCreate(SQLiteDatabase db) {
        try (InputStream input = context.getAssets().open("schema.sql");
             Scanner sql = new Scanner(input, "UTF-8").useDelimiter("\\A")) {
            db.execSQL(sql.next());
        } catch (IOException ex) { throw new IllegalStateException("Missing notebook schema", ex); }
    }
    @Override public void onUpgrade(SQLiteDatabase db, int from, int to) {
        throw new IllegalStateException("Define a migration before changing the database version");
    }
    void add(String title) {
        ContentValues row = new ContentValues();
        row.put("title", title.trim());
        getWritableDatabase().insertOrThrow("notes", null, row);
    }
    ArrayList<String> recent() {
        ArrayList<String> result = new ArrayList<>();
        try (Cursor cursor = getReadableDatabase().rawQuery("SELECT title FROM notes ORDER BY id DESC LIMIT 50", null)) {
            while (cursor.moveToNext()) result.add(cursor.getString(0));
        }
        return result;
    }
}
