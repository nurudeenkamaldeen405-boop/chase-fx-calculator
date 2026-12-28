
/* =====================================
   CHASE FX CALCULATOR
   LOCAL STORAGE SYSTEM
===================================== */

const ChaseStorage = (() => {

    const KEYS = {
        settings: "chaseFX_settings",
        calculations: "chaseFX_calculations",
        journal: "chaseFX_journal"
    };

    // Read saved data safely
    function read(key, fallback) {
        try {
            const saved = localStorage.getItem(key);

            if (saved === null) {
                return fallback;
            }

            return JSON.parse(saved);

        } catch (error) {
            console.error("Storage reading error:", error);
            return fallback;
        }
    }

    // Save data safely
    function write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;

        } catch (error) {
            console.error("Storage saving error:", error);
            return false;
        }
    }

    // Default settings
    function getSettings() {
        return read(KEYS.settings, {
            currency: "USD",
            theme: "dark",
            setupComplete: false
        });
    }

    // Save settings
    function saveSettings(settings) {
        const current = getSettings();

        return write(KEYS.settings, {
            ...current,
            ...settings
        });
    }

    // Get calculations
    function getCalculations() {
        const data = read(KEYS.calculations, []);
        return Array.isArray(data) ? data : [];
    }

    // Save a calculation
    function saveCalculation(calculation) {
        const calculations = getCalculations();

        const newCalculation = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            ...calculation
        };

        calculations.unshift(newCalculation);

        return write(KEYS.calculations, calculations);
    }

    // Delete one calculation
    function deleteCalculation(id) {
        const calculations = getCalculations()
            .filter(item => item.id !== id);

        return write(KEYS.calculations, calculations);
    }

    // Clear calculation history
    function clearCalculations() {
        return write(KEYS.calculations, []);
    }

    // Get trading journal records
    function getJournal() {
        const data = read(KEYS.journal, []);
        return Array.isArray(data) ? data : [];
    }

    // Save a journal trade
    function saveJournalTrade(trade) {
        const journal = getJournal();

        const newTrade = {
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            ...trade
        };

        journal.unshift(newTrade);

        return write(KEYS.journal, journal);
    }

    // Update journal trade
    function updateJournalTrade(id, updates) {
        const journal = getJournal();

        const updatedJournal = journal.map(trade => {
            if (trade.id === id) {
                return {
                    ...trade,
                    ...updates
                };
            }

            return trade;
        });

        return write(KEYS.journal, updatedJournal);
    }

    // Delete journal trade
    function deleteJournalTrade(id) {
        const journal = getJournal()
            .filter(trade => trade.id !== id);

        return write(KEYS.journal, journal);
    }

    // Clear journal
    function clearJournal() {
        return write(KEYS.journal, []);
    }

    // Export saved data as JSON backup
    function exportBackup() {
        return {
            settings: getSettings(),
            calculations: getCalculations(),
            journal: getJournal(),
            exportedAt: new Date().toISOString()
        };
    }

    // Restore saved data from a backup
    function importBackup(backup) {
        if (
            !backup ||
            typeof backup !== "object" ||
            !Array.isArray(backup.calculations) ||
            !Array.isArray(backup.journal) ||
            !backup.settings ||
            typeof backup.settings !== "object"
        ) {
            return false;
        }

        const settingsSaved = saveSettings(backup.settings);
        const calculationsSaved = write(
            KEYS.calculations,
            backup.calculations
        );
        const journalSaved = write(
            KEYS.journal,
            backup.journal
        );

        return settingsSaved && calculationsSaved && journalSaved;
    }

    // Public functions
    return {
        getSettings,
        saveSettings,

        getCalculations,
        saveCalculation,
        deleteCalculation,
        clearCalculations,

        getJournal,
        saveJournalTrade,
        updateJournalTrade,
        deleteJournalTrade,
        clearJournal,

        exportBackup,
        importBackup
    };

})();
