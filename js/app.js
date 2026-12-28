
/* =========================================
   CHASE FX CALCULATOR
   COMPLETE MAIN APPLICATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);

    let currentCalculator = "";

    const instruments = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "XAUUSD", "XAGUSD",
        "US30", "NAS100", "SPX500", "BTCUSD",
        "ETHUSD", "USOIL", "UKOIL"
    ];

    const calculatorInfo = {
        "lot-size": ["Lot Size Calculator", "Calculate position size using account risk and stop loss."],
        "profit": ["Profit Calculator", "Estimate potential trading profit."],
        "loss": ["Loss Calculator", "Estimate potential trading loss."],
        "pip-value": ["Pip Value Calculator", "Calculate pip or point value using broker specifications."],
        "risk": ["Risk Amount Calculator", "Calculate the amount you are risking."],
        "risk-reward": ["Risk-to-Reward Calculator", "Compare potential reward against risk."],
        "margin": ["Margin Calculator", "Estimate the margin required for a position."],
        "break-even": ["Break-even Calculator", "Calculate your adjusted break-even price."],
        "compounding": ["Compounding Calculator", "Estimate account growth through repeated returns."]
    };

    function settings() {
        return ChaseStorage.getSettings();
    }

    function currency() {
        return settings().currency || "USD";
    }

    function money(amount) {
        return new Intl.NumberFormat("en", {
            style: "currency",
            currency: currency(),
            maximumFractionDigits: 2
        }).format(amount);
    }

    function updateCurrency() {
        $("currencyDisplay").textContent = currency();
        $("accountCurrency").value = currency();
    }

    function updateTheme(theme) {
        document.body.classList.toggle("light-mode", theme === "light");
        $("themeToggle").textContent = theme === "light" ? "☀" : "☾";
        ChaseStorage.saveSettings({ theme });
    }

    function initializeSetup() {
        const saved = settings();

        updateCurrency();
        updateTheme(saved.theme || "dark");

        $("setupCurrency").value = saved.currency || "USD";
        $("setupTheme").value = saved.theme || "dark";

        $("setupModal").classList.toggle(
            "active",
            !saved.setupComplete
        );
    }

    $("completeSetup").addEventListener("click", () => {
        const selectedCurrency = $("setupCurrency").value;
        const selectedTheme = $("setupTheme").value;

        ChaseStorage.saveSettings({
            currency: selectedCurrency,
            theme: selectedTheme,
            setupComplete: true
        });

        updateCurrency();
        updateTheme(selectedTheme);
        $("setupModal").classList.remove("active");
    });

    $("themeToggle").addEventListener("click", () => {
        const next = settings().theme === "dark" ? "light" : "dark";
        updateTheme(next);
    });

    $("saveSettings").addEventListener("click", () => {
        ChaseStorage.saveSettings({
            currency: $("accountCurrency").value
        });
        updateCurrency();
        alert("Settings saved successfully.");
    });

    /* NAVIGATION */

    function showPage(name) {
        document.querySelectorAll(".page").forEach(page => {
            page.classList.remove("active");
        });

        const page = $(name + "Page");
        if (page) page.classList.add("active");

        const titles = {
            dashboard: "Dashboard",
            calculators: "Calculators",
            calculator: "Calculator",
            journal: "Trading Journal",
            history: "Calculation History",
            settings: "Settings"
        };

        $("pageTitle").textContent = titles[name] || "Chase FX";

        document.querySelectorAll(".nav-link").forEach(button => {
            button.classList.toggle("active", button.dataset.page === name);
        });

        $("sidebar").classList.remove("open");

        if (name === "calculators") renderAllCalculators();
        if (name === "history") renderHistory();
        if (name === "journal") renderJournal();
    }

    document.querySelectorAll(".nav-link").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.page);
        });
    });

    $("menuToggle").addEventListener("click", () => {
        $("sidebar").classList.toggle("open");
    });

    /* CALCULATOR NAVIGATION */

    function openCalculator(type) {
        if (!calculatorInfo[type]) return;

        currentCalculator = type;

        $("calculatorTitle").textContent = calculatorInfo[type][0];
        $("calculatorDescription").textContent = calculatorInfo[type][1];
        $("calculatorResult").innerHTML = "";

        renderCalculatorForm(type);
        showPage("calculator");
    }

    document.querySelectorAll(".calculator-card").forEach(card => {
        card.addEventListener("click", () => {
            openCalculator(card.dataset.calculator);
        });
    });

    $("backToCalculators").addEventListener("click", () => {
        showPage("calculators");
    });

    function renderAllCalculators() {
        $("allCalculators").innerHTML =
            Object.keys(calculatorInfo).map(type => `
                <button class="calculator-card" data-calculator="${type}">
                    <span class="calculator-icon">▦</span>
                    <h3>${calculatorInfo[type][0]}</h3>
                    <p>${calculatorInfo[type][1]}</p>
                </button>
            `).join("");

        $("allCalculators").querySelectorAll(".calculator-card").forEach(card => {
            card.addEventListener("click", () => {
                openCalculator(card.dataset.calculator);
            });
        });
    }

    /* FORM HELPERS */

    function field(label, id, placeholder) {
        return `
            <label for="${id}">${label}</label>
            <input type="number" id="${id}" placeholder="${placeholder}" step="any" required>
        `;
    }

    function instrumentField() {
        return `
            <label for="instrument">Trading Instrument</label>
            <select id="instrument">
                ${instruments.map(item => `<option value="${item}">${item}</option>`).join("")}
            </select>
        `;
    }

    function pipValueField() {
        return field(
            "Pip/point value per 1.00 lot (account currency)",
            "pipValue",
            "Enter your broker's value"
        );
    }

    function renderCalculatorForm(type) {
        let html = "";

        switch (type) {
            case "lot-size":
                html = `
                    ${instrumentField()}
                    ${field("Account Balance", "balance", "e.g. 300")}
                    ${field("Risk Percentage (%)", "riskPercent", "e.g. 2")}
                    ${field("Stop Loss (pips or points)", "stopLoss", "e.g. 30")}
                    ${pipValueField()}
                `;
                break;

            case "profit":
            case "loss":
                html = `
                    ${instrumentField()}
                    ${field("Lot Size", "lots", "e.g. 0.01")}
                    ${field("Price Movement (pips or points)", "movement", "e.g. 50")}
                    ${pipValueField()}
                `;
                break;

            case "pip-value":
                html = `
                    ${instrumentField()}
                    ${field("Lot Size", "lots", "e.g. 0.10")}
                    ${pipValueField()}
                `;
                break;

            case "risk":
                html = `
                    ${field("Account Balance", "balance", "e.g. 300")}
                    ${field("Risk Percentage (%)", "riskPercent", "e.g. 2")}
                `;
                break;

            case "risk-reward":
                html = `
                    ${field("Risk Amount", "riskAmount", "e.g. 10")}
                    ${field("Potential Reward", "rewardAmount", "e.g. 30")}
                `;
                break;

            case "margin":
                html = `
                    ${instrumentField()}
                    ${field("Lot Size", "lots", "e.g. 0.10")}
                    ${field("Contract Size per Lot", "contractSize", "Enter broker contract size")}
                    ${field("Market Price", "price", "Enter market price")}
                    ${field("Leverage (e.g. 100 for 1:100)", "leverage", "e.g. 100")}
                `;
                break;

            case "break-even":
                html = `
                    <label for="direction">Trade Direction</label>
                    <select id="direction">
                        <option value="buy">Buy / Long</option>
                        <option value="sell">Sell / Short</option>
                    </select>
                    ${field("Entry Price", "entryPrice", "e.g. 2350.00")}
                    ${field("Spread and Costs in Price Units", "costs", "e.g. 0.30")}
                `;
                break;

            case "compounding":
                html = `
                    ${field("Starting Balance", "balance", "e.g. 300")}
                    ${field("Return per Period (%)", "returnPercent", "e.g. 5")}
                    ${field("Number of Periods", "periods", "e.g. 12")}
                `;
                break;
        }

        $("calculatorForm").innerHTML = `
            <div class="form-card">
                ${html}
                <button class="primary-button" id="calculateButton">
                    Calculate
                </button>
            </div>
        `;

        $("calculateButton").addEventListener("click", calculateCurrent);
    }

    function number(id) {
        const element = $(id);

        if (!element || element.value.trim() === "") {
            throw new Error("Please fill in all required fields.");
        }

        const value = Number(element.value);

        if (!Number.isFinite(value)) {
            throw new Error("Please enter valid numbers.");
        }

        return value;
    }

    function positive(value, name, allowZero = false) {
        if (allowZero ? value < 0 : value <= 0) {
            throw new Error(name + (allowZero
                ? " cannot be negative."
                : " must be greater than zero."));
        }
        return value;
    }

    function displayResult(title, value, explanation) {
        $("calculatorResult").innerHTML = `
            <div class="info-section">
                <p style="color:var(--muted);font-size:12px;">CALCULATION RESULT</p>
                <h2 style="color:var(--accent);font-size:25px;">${title}</h2>
                <h3 style="font-size:24px;">${value}</h3>
                <p style="color:var(--muted);font-size:13px;line-height:1.7;">
                    ${explanation}
                </p>
            </div>
        `;
    }

    function saveResult(result, details) {
        const saved = ChaseStorage.saveCalculation({
            calculator: currentCalculator,
            result,
            details,
            currency: currency()
        });

        if (!saved) {
            alert("Calculation completed, but saving failed.");
        }
    }

    /* CALCULATION ENGINE */

    function calculateCurrent() {
        try {
            let result;
            let details = {};

            switch (currentCalculator) {
                case "lot-size": {
                    const balance = positive(number("balance"), "Balance");
                    const riskPercent = positive(number("riskPercent"), "Risk percentage");
                    const stopLoss = positive(number("stopLoss"), "Stop loss");
                    const pipValue = positive(number("pipValue"), "Pip value");

                    if (riskPercent > 100) throw new Error("Risk cannot exceed 100%.");

                    const riskAmount = balance * riskPercent / 100;
                    const lots = riskAmount / (stopLoss * pipValue);

                    result = lots.toFixed(4) + " lots";
                    details = { instrument: $("instrument").value, balance, riskPercent, stopLoss, pipValue, riskAmount, lots };

                    displayResult("Recommended Lot Size", result,
                        "Risk amount: " + money(riskAmount) +
                        ". Uses your manually entered broker pip/point value.");
                    break;
                }

                case "profit":
                case "loss": {
                    const lots = positive(number("lots"), "Lot size");
                    const movement = positive(number("movement"), "Movement");
                    const pipValue = positive(number("pipValue"), "Pip value");

                    const amount = lots * movement * pipValue;
                    const finalAmount = currentCalculator === "loss" ? -amount : amount;

                    result = money(finalAmount);
                    details = { instrument: $("instrument").value, lots, movement, pipValue, amount: finalAmount };

                    displayResult(
                        currentCalculator === "profit" ? "Estimated Profit" : "Estimated Loss",
                        result,
                        "Spread, commissions, swaps and other charges are not included."
                    );
                    break;
                }

                case "pip-value": {
                    const lots = positive(number("lots"), "Lot size");
                    const pipValue = positive(number("pipValue"), "Pip value");
                    const amount = lots * pipValue;

                    result = money(amount);
                    details = { instrument: $("instrument").value, lots, pipValue, amount };

                    displayResult("Pip/Point Value", result,
                        "Estimated value for one pip or point at your selected lot size.");
                    break;
                }

                case "risk": {
                    const balance = positive(number("balance"), "Balance");
                    const percent = positive(number("riskPercent"), "Risk percentage");

                    if (percent > 100) throw new Error("Risk cannot exceed 100%.");

                    const amount = balance * percent / 100;

                    result = money(amount);
                    details = { balance, percent, amount };

                    displayResult("Risk Amount", result, percent + "% of your account balance.");
                    break;
                }

                case "risk-reward": {
                    const risk = positive(number("riskAmount"), "Risk amount");
                    const reward = positive(number("rewardAmount"), "Reward");
                    const ratio = reward / risk;

                    result = "1 : " + ratio.toFixed(2);
                    details = { risk, reward, ratio };

                    displayResult("Risk-to-Reward Ratio", result,
                        "Your potential reward compared with your risk.");
                    break;
                }

                case "margin": {
                    const lots = positive(number("lots"), "Lot size");
                    const contract = positive(number("contractSize"), "Contract size");
                    const price = positive(number("price"), "Market price");
                    const leverage = positive(number("leverage"), "Leverage");

                    const margin = lots * contract * price / leverage;

                    result = margin.toLocaleString("en", { maximumFractionDigits: 2 });
                    details = { instrument: $("instrument").value, lots, contract, price, leverage, margin };

                    displayResult("Estimated Margin", result,
                        "Calculated in the instrument's price/contract currency. Account-currency conversion is not included.");
                    break;
                }

                case "break-even": {
                    const entry = positive(number("entryPrice"), "Entry price");
                    const costs = positive(number("costs"), "Costs", true);
                    const direction = $("direction").value;

                    const breakeven = direction === "buy"
                        ? entry + costs
                        : entry - costs;

                    result = breakeven.toFixed(5);
                    details = { entry, costs, direction, breakeven };

                    displayResult("Break-even Price", result,
                        "Estimated using your entered spread and costs in price units.");
                    break;
                }

                case "compounding": {
                    const balance = positive(number("balance"), "Starting balance");
                    const percent = number("returnPercent");
                    const periods = positive(number("periods"), "Periods");

                    if (!Number.isInteger(periods) || periods > 10000) {
                        throw new Error("Periods must be a whole number up to 10,000.");
                    }

                    const finalBalance = balance * Math.pow(1 + percent / 100, periods);

                    result = money(finalBalance);
                    details = { balance, percent, periods, finalBalance };

                    displayResult("Projected Balance", result,
                        "Estimated growth after " + periods + " periods. This assumes the same return each period.");
                    break;
                }
            }

            if (result !== undefined) {
                saveResult(result, details);
            }

        } catch (error) {
            alert(error.message || "Unable to calculate. Please check your entries.");
        }
    }

    /* CALCULATION HISTORY */

    function renderHistory() {
        const records = ChaseStorage.getCalculations();
        const container = $("historyContent");

        if (!records.length) {
            container.innerHTML = `<div class="info-section">No calculations saved yet.</div>`;
            return;
        }

        container.innerHTML = `
            <div class="info-section">
                <button class="primary-button" id="clearHistory">Clear History</button>
                ${records.map(item => `
                    <div class="history-item" style="padding:14px 0;border-bottom:1px solid var(--border);">
                        <strong>${calculatorInfo[item.calculator]?.[0] || item.calculator}</strong>
                        <p>${item.result}</p>
                        <small>${new Date(item.date).toLocaleString()}</small>
                        <button class="secondary-button" data-delete-history="${item.id}">Delete</button>
                    </div>
                `).join("")}
            </div>
        `;

        $("clearHistory").addEventListener("click", () => {
            if (confirm("Delete all calculation history?")) {
                ChaseStorage.clearCalculations();
                renderHistory();
            }
        });

        container.querySelectorAll("[data-delete-history]").forEach(button => {
            button.addEventListener("click", () => {
                ChaseStorage.deleteCalculation(button.dataset.deleteHistory);
                renderHistory();
            });
        });
    }

    /* TRADING JOURNAL */

    function renderJournal() {
        const container = $("journalContent");
        const records = ChaseStorage.getJournal();

        container.innerHTML = `
            <div class="settings-card">
                <h3>Add Trade Record</h3>
                <label for="journalInstrument">Instrument</label>
                <select id="journalInstrument">
                    ${instruments.map(item => `<option>${item}</option>`).join("")}
                    
                </select>

                <label for="journalDirection">Direction</label>
                <select id="journalDirection">
                    <option value="Buy">Buy</option>
                    <option value="Sell">Sell</option>
                </select>

                <label for="journalEntry">Entry Price</label>
                <input id="journalEntry" type="number" step="any" placeholder="Entry price">

                <label for="journalExit">Exit Price</label>
                <input id="journalExit" type="number" step="any" placeholder="Exit price">

                <label for="journalResult">Profit / Loss</label>
                <input id="journalResult" type="number" step="any" placeholder="e.g. 15 or -5">

                <label for="journalNotes">Trade Notes</label>
                <textarea id="journalNotes" placeholder="Why did you take this trade?"></textarea>

                <button class="primary-button" id="saveJournal">Save Trade</button>
            </div>

            <div class="info-section">
                <h3>Saved Trades (${records.length})</h3>
                ${records.length ? records.map(trade => `
                    <div style="padding:14px 0;border-bottom:1px solid var(--border);">
                        <strong>${trade.instrument} — ${trade.direction}</strong>
                        <p>Entry: ${trade.entry} | Exit: ${trade.exit}</p>
                        <p>${money(Number(trade.result))}</p>
                        <p>${escapeHTML(trade.notes || "")}</p>
                        <small>${new Date(trade.createdAt).toLocaleString()}</small>
                        <button class="secondary-button" data-delete-trade="${trade.id}">Delete</button>
                    </div>
                `).join("") : "<p>No trades recorded yet.</p>"}
            </div>
        `;

        $("saveJournal").addEventListener("click", () => {
            const entry = $("journalEntry").value;
            const exit = $("journalExit").value;
            const result = $("journalResult").value;

            if (entry === "" || exit === "" || result === "") {
                alert("Please enter entry, exit and profit/loss.");
                return;
            }

            const saved = ChaseStorage.saveJournalTrade({
                instrument: $("journalInstrument").value,
                direction: $("journalDirection").value,
                entry: Number(entry),
                exit: Number(exit),
                result: Number(result),
                currency: currency(),
                notes: $("journalNotes").value
            });

            if (saved) {
                alert("Trade saved successfully.");
                renderJournal();
            } else {
                alert("Could not save this trade.");
            }
        });

        container.querySelectorAll("[data-delete-trade]").forEach(button => {
            button.addEventListener("click", () => {
                if (confirm("Delete this trade record?")) {
                    ChaseStorage.deleteJournalTrade(button.dataset.deleteTrade);
                    renderJournal();
                }
            });
        });
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    /* INITIALIZE APP */

    $("currentYear").textContent = new Date().getFullYear();

    initializeSetup();
    renderAllCalculators();

});

     
