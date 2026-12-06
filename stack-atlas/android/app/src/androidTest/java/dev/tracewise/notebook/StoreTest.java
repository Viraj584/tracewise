package dev.tracewise.notebook;

import android.test.AndroidTestCase;

public class StoreTest extends AndroidTestCase {
    public void testSurvivesReopen() {
        getContext().deleteDatabase("store-test.db");
        try (Store first = new Store(getContext(), "store-test.db")) { first.add("Learn SQL"); }
        try (Store reopened = new Store(getContext(), "store-test.db")) {
            assertEquals("Learn SQL", reopened.recent().get(0));
        } finally { getContext().deleteDatabase("store-test.db"); }
    }
}
