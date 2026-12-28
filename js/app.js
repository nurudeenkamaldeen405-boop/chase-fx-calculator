
/* =========================================
   CHASE FX CALCULATOR
   MAIN APPLICATION ENGINE
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    let currentCalculator = "";
    let currentPage = "dashboard";

    const instruments = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD",
        "XAUUSD", "XAGUSD",
        "US30", "NAS100", "SPX500",
        "BTCUSD", "ETHUSD", "USOIL", "UKOIL"
    ];

    const calculatorInfo = {
        "lot-size": {
            title: "Lot Size Calculator",
            description: "Calculate position size using your account risk and stop loss."
        },
        "profit": {
            title: "Profit Calculator",
            description: "Estimate your potential trading profit."
        },
        "loss": {
            title: "Loss Calculator",
            description: "Estimate your potential trading loss."
        },
        "pip-value": {
            title: "Pip Value Calculator",
            description: "Calculate the pip value using your broker's specifications."
        },
        "risk": {
            title: "Risk Amount Calculator",
            description: "Calculate the amount you are risking on a trade."
        },
        "risk-reward": {
            title: "Risk-to-Reward Calculator",
            description: "Compare your potential reward against your risk."
        },
        "margin": {
            title: "Margin Calculator",
            description: "Estimate the margin required for your position."
        },
        "break-even": {
            title: "Break-even Calculator",
            description: "Calculate your adjusted break-even price."
        },
        "compounding": {
            title: "Compounding Calculator",
            description: "Estimate account growth through repeated returns."
        }
    };

    /* =====================================
       SETTINGS AND THEME
    ===================================== */

    function getSettings() {
        return ChaseStorage.getSettings();
    }

    function updateTheme(theme) {
        document.body.classList.toggle(
            "light-mode",
            theme === "light"
        );

        $("themeToggle").textContent =
            theme === "light" ? "☀" : "☾";

        ChaseStorage.saveSettings({ theme });
    }

    function updateCurrencyDisplay() {
        $("currencyDisplay").textContent =
            getSettings().currency || "USD";
    }

    $("themeToggle").addEventListener("click", () => {
        const nextTheme =
            getSettings().theme === "dark" ? "light" : "dark";

        updateTheme(nextTheme);
    });

    $("saveSettings").addEventListener("click", () => {
        const currency = $("accountCurrency").value;

        ChaseStorage.saveSettings({ currency });

        updateCurrencyDisplay();

        alert("Settings saved successfully.");
    });

    /* =====================================
       FIRST-TIME SETUP
    ===================================== */

    function initializeSetup() {
        const settings = getSettings();

        $("accountCurrency").value = settings.currency || "USD";

        if (!settings.setupComplete) {
            $("setupModal").classList.add("active");
            $("setupCurrency").value = settings.currency || "USD";
            $("setupTheme").value = settings.theme || "dark";
        } else {
            $("setupModal").classList.remove("active");
        }
    }

    $("completeSetup").addEventListener("click", () => {
        const currency = $("setupCurrency").value;
        const theme = $("setupTheme").value;

        ChaseStorage.saveSettings({
            currency,
            theme,
            setupComplete: true
        });

        updateTheme(theme);
        updateCurrencyDisplay();

        $("accountCurrency").value = currency;
        $("setupModal").classList.remove("active");
    });

    /* =====================================
       PAGE NAVIGATION
    ===================================== */

    function showPage(pageName) {
        currentPage = pageName;

        document.querySelectorAll(".page").forEach(page => {
            page.classList.remove("active");
        });

        const target = $(pageName + "Page");

        if (target) {
            target.classList.add("active");
        }

        const titles = {
            dashboard: "Dashboard",
            calculators: "Calculators",
            calculator: "Calculator",
            journal: "Trading Journal",
            history: "Calculation History",
            settings: "Settings"
        };

        $("pageTitle").textContent = titles[pageName] || "Chase FX";

        document.querySelectorAll(".nav-link").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === pageName
            );
        });

        $("sidebar").classList.remove("open");

        if (pageName === "history") renderHistory();
        if (pageName === "journal") renderJournal();
        if (pageName === "calculators") renderAllCalculators();
    }

    document.querySelectorAll(".nav-link").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.page);
        });
    });

    $("menuToggle").addEventListener("click", () => {
        $("sidebar").classList.toggle("open");
    });

    /* =====================================
       CALCULATOR NAVIGATION
    ===================================== */

    function openCalculator(type) {
        if (!calculatorInfo[type]) return;

        currentCalculator = type;

        $("calculatorTitle").textContent =
            calculatorInfo[type].title;

        $("calculatorDescription").textContent =
            calculatorInfo[type].description;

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
        const container = $("allCalculators");

        container.innerHTML = Object.keys(calculatorInfo).map(type => `
            <button class="calculator-card" data-calculator="${type}">
                <span class="calculator-icon">▦</span>
                <h3>${calculatorInfo[type].title}</h3>
                <p>${calculatorInfo[type].description}</p>
            </button>
        `).join("");

        container.querySelectorAll(".calculator-card").forEach(card => {
            card.addEventListener("click", () => {
                openCalculator(card.dataset.calculator);
            });
        });
    }

    /* =====================================
       FORM BUILDING
    ===================================== */

    function field(label, name, placeholder, value = "") {
        return `
            <label for="${name}">${label}</label>
            <input
                type="number"
                id="${name}"
                name="${name}"
                placeholder="${placeholder}"
                value="${value}"
                step="any"
                required
            >
        `;
    }

    function instrumentField() {
        return `
            <label for="instrument">Trading Instrument</label>
            <select id="instrument">
                ${instruments.map(item =>
                    `<option value="${item}">${item}</option>`
                ).join("")}
            </select>
        `;
    }

    function pipValueField() {
        return field(
            "Pip value per 1.00 lot (account currency)",
            "pipValue",
            "Enter your broker's pip value"
        );
    }

    function renderCalculatorForm(type) {
        let html = "";

        switch (type) {

            case "lot-size":
                html = `
                    <div class="form-card">
                        ${instrumentField()}
                        ${field("Account Balance", "balance", "e.g. 300")}
                        ${field("Risk Percentage (%)", "riskPercent", "e.g. 2")}
                        ${field("Stop Loss (pips or points)", "stopLoss", "e.g. 30")}
                        ${pipValueField()}
                        <button class="primary-button" id="calculateButton">
                            Calculate Lot Size
                        </button>
                    </div>
                `;
                break;

            case "profit":
            case "loss":
                html = `
                    <div class="form-card">
                        ${instrumentField()}
                        ${field("Lot Size", "lots", "e.g. 0.01")}
                        ${field("Price Movement (pips or points)", "movement", "e.g. 50")}
                        ${pipValueField()}
                        <button class="primary-button" id="calculateButton">
                            Calculate ${type === "profit" ? "Profit" : "Loss"}
                        </button>
                    </div>
                `;
                break;

            case "pip-value":
                html = `
                    <div class="form-card">
                        ${instrumentField()}
                        ${field("Lot Size", "lots", "e.g. 0.10")}
                        ${pipValueField()}
                        <button class="primary-button" id="calculateButton">
                            Calculate Pip Value
                        </button>
                    </div>
                `;
                break;

            case "risk":
                html = `
                    <div class="form-card">
                        ${field("Account Balance", "balance", "e.g. 300")}
                        ${field("Risk Percentage (%)", "riskPercent", "e.g. 2")}
                        <button class="primary-button" id="calculateButton">
                            Calculate Risk
                        </button>
                    </div>
                `;
                break;

            case "risk-reward":
                html = `
                    <div class="form-card">
                        ${field("Risk Amount", "riskAmount", "e.g. 10")}
                        ${field("Potential Reward", "rewardAmount", "e.g. 30")}
                        <button class="primary-button" id="calculateButton">
                            Calculate Risk-to-Reward
                        </button>
                    </div>
                `;
                break;

            case "margin":
                html = `
                    <div class="form-card">
                        ${instrumentField()}
                        ${field("Lot Size", "lots", "e.g. 0.10")}
                        ${field("Contract Size per Lot", "contractSize", "e.g. 100000")}
                        ${field("Market Price", "price", "e.g. 1.1000")}
                        ${field("Leverage (e.g. 100 for 1:100)", "leverage", "e.g. 100")}
                        <button class="primary-button" id="calculateButton">
                            Calculate Margin
                        </button>
                    </div>
                `;
                break;

            case "break-even":
                html = `
                    <div class="form-card">
                        <label for="direction">Trade Direction</label>
                        <select id="direction">
                            <option value="buy">Buy / Long</option>
                            <option value="sell">Sell / Short</option>
                        </select>
                        ${field("Entry Price", "entryPrice", "e.g. 2350.00")}
                        ${field("Spread and Costs in Price Units", "costs", "e.g. 0.30")}
                        <button class="primary-button" id="calculateButton">
                            Calculate Break-even
                        </button>
                    </div>
                `;
                break;

            case "compounding":
                html = `
                    <div class="form-card">
                        ${field("Starting Balance", "balance", "e.g. 300")}
                        ${field("Return per Period (%)", "returnPercent", "e.g. 5")}
                        ${field("Number of Periods", "periods", "e.g. 12")}
                        <button class="primary-button" id="calculateButton">
                            Calculate Growth
                        </button>
                    </div>
                `;
                break;
        }

        $("calculatorForm").innerHTML = html;

        $("calculateButton").addEventListener("click", calculateCurrent);
    }

    /* =====================================
       VALIDATION AND FORM HELPERS
    ===================================== */

    function getNumber(id) {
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

    function positive(value, label, allowZero = false) {
        if (allowZero ? value < 0 : value <= 0) {
            throw new Error(label + " must be " +
                (allowZero ? "zero or greater." : "greater than zero."));
        }

        return value;
    }

    function money(value) {
        const currency = getSettings().currency || "USD";

        return new Intl.NumberFormat("en", {
            style: "currency",
            currency,
            maximumFractionDigits: 2
        }).format(value);
    }

    function displayResult(title, value, explanation = "") {
        $("calculatorResult").innerHTML = `
            <div class="info-section">
                <p style="color:var(--muted);font-size:12px;margin-bottom:10px;">
                    CALCULATION RESULT
                </p>

                <h2 style="color:var(--accent);font-size:27px;margin-bottom:10px;">
                    ${title}
                </h2>

                <h3 style="font-size:23px;margin-bottom:10px;">
                    ${value}
                </h3>

                <p style="color:var(--muted);font-size:12px;line-height:1.7;">
                    ${explanation}
                </p>
            </div>
        `;
    }

    function saveResult(type, result, details) {
        const saved = ChaseStorage.saveCalculation({
            calculator: type,
            result,
            details,
            currency: getSettings().currency
        });

        if (!saved) {
            alert("The result was calculated, but could not be saved. Check your browser storage.");
        }
    }

    /* =====================================
       CALCULATION ENGINE
    ===================================== */

    function calculateCurrent() {
        try {
            const currency = getSettings().currency;
            let result;
            let details;

            switch (currentCalculator) {

                case "lot-size": {
                    const balance = positive(getNumber("balance"), "Balance");
                    const riskPercent = positive(getNumber("riskPercent"), "Risk percentage");
                    const stopLoss = positive(getNumber("stopLoss"), "Stop loss");
                    const pipValue = positive(getNumber("pipValue"), "Pip value");

                    if (riskPercent > 100) {
                        throw new Error("Risk percentage cannot exceed 100%.");
                    }

                    const riskAmount = balance * riskPercent / 100;
                    const lots = riskAmount / (stopLoss * pipValue);

                    result = lots.toFixed(4) + " lots";

                    details = {
                        instrument: $("instrument").value,
                        balance,
                        riskPercent,
                        stopLoss,
                        pipValue,
                        riskAmount,
                        lots
                    };

                    displayResult(
                        "Recommended Lot Size",
                        result,
                        "Risk amount: " + money(riskAmount) +
                        ". This estimate uses your manually entered pip value per standard lot."
                    );
                    break;
                }

                case "profit":
                case "loss": {
                    const lots = positive(getNumber("lots"), "Lot size");
                    const movement = positive(getNumber("movement"), "Price movement");
                    const pipValue = positive(getNumber("pipValue"), "Pip value");

                    const amount = lots * movement * pipValue;
                    const finalAmount = currentCalculator === "loss"
                        ? -amount
                        : amount;

                    result = money(finalAmount);

                    details = {
                        instrument: $("instrument").value,
                        lots,
                        movement,
                        pipValue,
                        amount: finalAmount
                    };

                    displayResult(
                        currentCalculator === "profit"
                            ? "Estimated Profit"
                            : "Estimated Loss",
                        result,
                        "Based on your entered lot size, movement and pip value. Spread, commissions and other charges are not included."
                    );
                    break;
                }

                case "pip-value": {
                    const lots = positive(getNumber("lots"), "Lot size");
                    const pipValue = positive(getNumber("pipValue"), "Pip value");

                    const amount = lots * pipValue;

                    result = money(amount);

                    details = {
                        instrument: $("instrument").value,
                        lots,
                        pipValue,
                        amount
                    };

                    displayResult(
                        "Pip Value",
                        result,
                        "Estimated value of one pip or point for your selected position size."
                    );
                    break;
                }

                case "risk": {
                    const balance = positive(getNumber("balance"), "Balance");
                    const percent = positive(getNumber("riskPercent"), "Risk percentage");

                    if (percent > 100) {
                        throw new Error("Risk percentage cannot exceed 100%.");
                    }

                    const amount = balance * percent / 100;

                    result = money(amount);

                    details = { balance, percent, amount };

                    displayResult(
                        "Risk Amount",
                        result,
                        percent + "% of your account balance."
                    );
                    break;
                }

                case "risk-reward": {
                    const risk = positive(getNumber("riskAmount"), "Risk amount");
                    const reward = positive(getNumber("rewardAmount"), "Reward");

                    const ratio = reward / risk;

                    result = "1 : " + ratio.toFixed(2);

                    details = { risk, reward, ratio };

                    displayResult(
                        "Risk-to-Reward Ratio",
       
