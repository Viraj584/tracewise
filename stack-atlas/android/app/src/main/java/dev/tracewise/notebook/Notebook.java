package dev.tracewise.notebook;

import android.app.Activity;
import android.os.Bundle;
import android.text.InputFilter;
import android.view.View;
import android.widget.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class Notebook extends Activity {
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private Store store;
    private ArrayAdapter<String> rows;
    private EditText title;
    private Button save;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        store = new Store(this, "study.db");
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setOnApplyWindowInsetsListener((v, insets) -> {
            v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        title = new EditText(this); title.setSingleLine(true); title.setHint("What did you learn?");
        title.setFilters(new InputFilter[]{new InputFilter.LengthFilter(160)});
        save = new Button(this); save.setText("Save note");
        ListView list = new ListView(this);
        rows = new ArrayAdapter<>(this, android.R.layout.simple_list_item_1); list.setAdapter(rows);
        page.addView(title); page.addView(save); page.addView(list); setContentView(page);
        save.setOnClickListener((View v) -> {
            String value = title.getText().toString().trim();
            if (value.isEmpty()) { title.setError("Write a title first"); return; }
            save.setEnabled(false); title.setEnabled(false); refresh(value);
        });
        refresh(null);
    }
    private void refresh(String newTitle) {
        io.execute(() -> {
            try {
                if (newTitle != null) store.add(newTitle);
                java.util.List<String> recent = store.recent();
                runOnUiThread(() -> {
                    if (isDestroyed()) return;
                    rows.clear(); rows.addAll(recent);
                    if (newTitle != null) { title.setText(""); title.setEnabled(true); save.setEnabled(true); }
                });
            } catch (android.database.SQLException problem) {
                runOnUiThread(() -> {
                    if (isDestroyed()) return;
                    Toast.makeText(this, "Could not access notebook", Toast.LENGTH_LONG).show();
                    title.setEnabled(true); save.setEnabled(true);
                });
            }
        });
    }
    @Override public void onDestroy() { io.execute(store::close); io.shutdown(); super.onDestroy(); }
}
