// ============================================
// CONVERSION DATA STRUCTURES AND BASE UNITS
// ============================================

// Base units for each category
const BASE_UNITS = {
    length: 'meter',
    mass: 'kilogram',
    time: 'second',
    temperature: 'celsius',
    speed: 'meter/second'
};

// Conversion factors: each unit mapped to its conversion factor relative to base unit
const CONVERSION_FACTORS = {
    // Length units (base: meter)
    'meter': { factor: 1, base: 'meter', category: 'length', display: 'Meter' },
    'kilometer': { factor: 1000, base: 'meter', category: 'length', display: 'Kilometer' },
    'centimeter': { factor: 0.01, base: 'meter', category: 'length', display: 'Centimeter' },
    'millimeter': { factor: 0.001, base: 'meter', category: 'length', display: 'Millimeter' },
    'mile': { factor: 1609.34, base: 'meter', category: 'length', display: 'Mile' },
    'yard': { factor: 0.9144, base: 'meter', category: 'length', display: 'Yard' },
    'foot': { factor: 0.3048, base: 'meter', category: 'length', display: 'Foot' },
    'inch': { factor: 0.0254, base: 'meter', category: 'length', display: 'Inch' },
    
    // Mass units (base: kilogram)
    'kilogram': { factor: 1, base: 'kilogram', category: 'mass', display: 'Kilogram' },
    'gram': { factor: 0.001, base: 'kilogram', category: 'mass', display: 'Gram' },
    'milligram': { factor: 0.000001, base: 'kilogram', category: 'mass', display: 'Milligram' },
    'pound': { factor: 0.453592, base: 'kilogram', category: 'mass', display: 'Pound' },
    'ounce': { factor: 0.0283495, base: 'kilogram', category: 'mass', display: 'Ounce' },
    'ton': { factor: 1000, base: 'kilogram', category: 'mass', display: 'Metric Ton' },
    
    // Time units (base: second)
    'second': { factor: 1, base: 'second', category: 'time', display: 'Second' },
    'minute': { factor: 60, base: 'second', category: 'time', display: 'Minute' },
    'hour': { factor: 3600, base: 'second', category: 'time', display: 'Hour' },
    'day': { factor: 86400, base: 'second', category: 'time', display: 'Day' },
    'week': { factor: 604800, base: 'second', category: 'time', display: 'Week' },
    
    // Temperature units (base: celsius) - special handling required
    'celsius': { base: 'celsius', category: 'temperature', display: 'Celsius', special: true },
    'fahrenheit': { base: 'celsius', category: 'temperature', display: 'Fahrenheit', special: true },
    'kelvin': { base: 'celsius', category: 'temperature', display: 'Kelvin', special: true },
    
    // Speed units (base: meter/second)
    'meter/second': { factor: 1, base: 'meter/second', category: 'speed', display: 'Meter/Second' },
    'kilometer/hour': { factor: 0.277778, base: 'meter/second', category: 'speed', display: 'Kilometer/Hour' },
    'mile/hour': { factor: 0.44704, base: 'meter/second', category: 'speed', display: 'Mile/Hour' },
    'knot': { factor: 0.514444, base: 'meter/second', category: 'speed', display: 'Knot' }
};

// Category display names
const CATEGORY_NAMES = {
    length: 'Length',
    mass: 'Mass',
    time: 'Time',
    temperature: 'Temperature',
    speed: 'Speed'
};


// ============================================
// CONVERSION ENGINE
// ============================================

const ConversionEngine = {
    /**
     * Convert value from one unit to base unit
     */
    toBaseUnit(value, unit) {
        const unitData = CONVERSION_FACTORS[unit];
        
        if (!unitData) {
            throw new Error(`Unknown unit: ${unit}`);
        }
        
        // Special handling for temperature
        if (unitData.special && unitData.category === 'temperature') {
            switch (unit) {
                case 'celsius':
                    return value;
                case 'fahrenheit':
                    return (value - 32) * 5 / 9;
                case 'kelvin':
                    return value - 273.15;
                default:
                    return value;
            }
        }
        
        // Standard conversion: multiply by factor
        return value * unitData.factor;
    },
    
    /**
     * Convert value from base unit to target unit
     */
    fromBaseUnit(value, unit) {
        const unitData = CONVERSION_FACTORS[unit];
        
        if (!unitData) {
            throw new Error(`Unknown unit: ${unit}`);
        }
        
        // Special handling for temperature
        if (unitData.special && unitData.category === 'temperature') {
            switch (unit) {
                case 'celsius':
                    return value;
                case 'fahrenheit':
                    return (value * 9 / 5) + 32;
                case 'kelvin':
                    return value + 273.15;
                default:
                    return value;
            }
        }
        
        // Standard conversion: divide by factor
        return value / unitData.factor;
    },
    
    /**
     * Main conversion function
     */
    convert(value, fromUnit, toUnit) {
        if (!fromUnit || !toUnit) {
            throw new Error('Both from and to units must be specified');
        }
        
        const fromData = CONVERSION_FACTORS[fromUnit];
        const toData = CONVERSION_FACTORS[toUnit];
        
        if (!fromData || !toData) {
            throw new Error('Invalid unit specified');
        }
        
        // Check if units are in the same category
        if (fromData.category !== toData.category) {
            throw new Error('Cannot convert between different categories');
        }
        
        // Convert to base unit, then to target unit
        const baseValue = this.toBaseUnit(value, fromUnit);
        const result = this.fromBaseUnit(baseValue, toUnit);
        
        // Generate formula
        const formula = this.generateFormula(value, fromUnit, toUnit, result);
        
        // Calculate conversion factor for display
        const factor = this.getConversionFactor(fromUnit, toUnit);
        
        return {
            result: result,
            formula: formula,
            factor: factor
        };
    },
    
    /**
     * Generate human-readable formula
     */
    generateFormula(value, fromUnit, toUnit, result) {
        const fromData = CONVERSION_FACTORS[fromUnit];
        const toData = CONVERSION_FACTORS[toUnit];
        
        // Special handling for temperature
        if (fromData.special && fromData.category === 'temperature') {
            if (fromUnit === 'celsius' && toUnit === 'fahrenheit') {
                return `(${value} × 9/5) + 32 = ${result.toFixed(6)}`;
            } else if (fromUnit === 'fahrenheit' && toUnit === 'celsius') {
                return `(${value} - 32) × 5/9 = ${result.toFixed(6)}`;
            } else if (fromUnit === 'celsius' && toUnit === 'kelvin') {
                return `${value} + 273.15 = ${result.toFixed(6)}`;
            } else if (fromUnit === 'kelvin' && toUnit === 'celsius') {
                return `${value} - 273.15 = ${result.toFixed(6)}`;
            } else if (fromUnit === 'fahrenheit' && toUnit === 'kelvin') {
                return `((${value} - 32) × 5/9) + 273.15 = ${result.toFixed(6)}`;
            } else if (fromUnit === 'kelvin' && toUnit === 'fahrenheit') {
                return `((${value} - 273.15) × 9/5) + 32 = ${result.toFixed(6)}`;
            }
        }
        
        // Standard formula
        const factor = this.getConversionFactor(fromUnit, toUnit);
        return `${value} × ${factor.toFixed(6)} = ${result.toFixed(6)}`;
    },
    
    /**
     * Get conversion factor between two units
     */
    getConversionFactor(fromUnit, toUnit) {
        const fromData = CONVERSION_FACTORS[fromUnit];
        const toData = CONVERSION_FACTORS[toUnit];
        
        // For temperature, return a descriptive factor
        if (fromData.special) {
            return 1; // Temperature conversions don't have simple factors
        }
        
        // Standard factor calculation
        return fromData.factor / toData.factor;
    },
    
    /**
     * Get category for a unit
     */
    getCategory(unit) {
        const unitData = CONVERSION_FACTORS[unit];
        return unitData ? unitData.category : null;
    }
};


// ============================================
// STATE MANAGEMENT AND LOCALSTORAGE
// ============================================

const AppState = {
    currentTheme: 'light',
    recentConversions: [],
    
    /**
     * Save theme preference to localStorage
     */
    saveTheme(theme) {
        try {
            localStorage.setItem('theme', theme);
            this.currentTheme = theme;
        } catch (e) {
            console.error('Failed to save theme to localStorage:', e);
        }
    },
    
    /**
     * Load theme preference from localStorage
     */
    loadTheme() {
        try {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme) {
                this.currentTheme = savedTheme;
                return savedTheme;
            }
            
            // Check system preference
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                this.currentTheme = 'dark';
                return 'dark';
            }
            
            return 'light';
        } catch (e) {
            console.error('Failed to load theme from localStorage:', e);
            return 'light';
        }
    },
    
    /**
     * Add a conversion to recently used list
     */
    addRecentConversion(fromUnit, toUnit) {
        const conversion = {
            from: fromUnit,
            to: toUnit,
            timestamp: Date.now()
        };
        
        // Remove duplicate if exists
        this.recentConversions = this.recentConversions.filter(
            c => !(c.from === fromUnit && c.to === toUnit)
        );
        
        // Add to beginning
        this.recentConversions.unshift(conversion);
        
        // Keep only last 3
        if (this.recentConversions.length > 3) {
            this.recentConversions = this.recentConversions.slice(0, 3);
        }
        
        // Save to localStorage
        this.saveRecentConversions();
    },
    
    /**
     * Get recent conversions
     */
    getRecentConversions() {
        return this.recentConversions;
    },
    
    /**
     * Save recent conversions to localStorage
     */
    saveRecentConversions() {
        try {
            localStorage.setItem('recentConversions', JSON.stringify(this.recentConversions));
        } catch (e) {
            console.error('Failed to save recent conversions to localStorage:', e);
        }
    },
    
    /**
     * Load recent conversions from localStorage
     */
    loadRecentConversions() {
        try {
            const saved = localStorage.getItem('recentConversions');
            if (saved) {
                const parsed = JSON.parse(saved);
                // Validate data structure
                if (Array.isArray(parsed)) {
                    this.recentConversions = parsed.slice(0, 3); // Ensure max 3
                    return this.recentConversions;
                }
            }
        } catch (e) {
            console.error('Failed to load recent conversions from localStorage:', e);
            // Reset to empty on corrupted data
            this.recentConversions = [];
            localStorage.removeItem('recentConversions');
        }
        return [];
    },
    
    /**
     * Initialize state
     */
    init() {
        this.loadTheme();
        this.loadRecentConversions();
    }
};


// ============================================
// API INTEGRATION
// ============================================

const APIService = {
    baseURL: 'https://api.unitconvr.com/v1/convert',
    timeout: 5000, // 5 seconds
    
    /**
     * Build API URL with parameters
     */
    buildURL(from, to, value, category) {
        const params = new URLSearchParams({
            from: from,
            to: to,
            value: value.toString(),
            category: category
        });
        return `${this.baseURL}?${params.toString()}`;
    },
    
    /**
     * Fetch conversion from API with timeout
     */
    async fetchConversion(from, to, value, category) {
        const url = this.buildURL(from, to, value, category);
        
        try {
            // Create abort controller for timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);
            
            const response = await fetch(url, {
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                throw new Error(`API responded with status: ${response.status}`);
            }
            
            const data = await response.json();
            
            return {
                success: true,
                result: data.result,
                formula: data.formula
            };
        } catch (error) {
            console.error('API request failed:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * Perform conversion with API fallback to internal calculation
     */
    async convertWithFallback(value, fromUnit, toUnit) {
        const category = ConversionEngine.getCategory(fromUnit);
        
        // Try API first
        const apiResult = await this.fetchConversion(fromUnit, toUnit, value, category);
        
        if (apiResult.success) {
            return {
                result: apiResult.result,
                formula: apiResult.formula || '',
                source: 'api'
            };
        }
        
        // Fallback to internal calculation
        console.log('Falling back to internal calculation');
        const internalResult = ConversionEngine.convert(value, fromUnit, toUnit);
        
        return {
            result: internalResult.result,
            formula: internalResult.formula,
            source: 'internal'
        };
    }
};


// ============================================
// UI CONTROLLER
// ============================================

const UIController = {
    elements: {},
    
    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            fromUnit: document.getElementById('fromUnit'),
            toUnit: document.getElementById('toUnit'),
            valueInput: document.getElementById('valueInput'),
            swapButton: document.getElementById('swapButton'),
            themeToggle: document.getElementById('themeToggle'),
            resultValue: document.getElementById('resultValue'),
            formulaDisplay: document.getElementById('formulaDisplay'),
            recentList: document.getElementById('recentList'),
            errorMessage: document.getElementById('errorMessage')
        };
    },
    
    /**
     * Populate dropdowns with units grouped by category
     */
    populateDropdowns() {
        const categories = {};
        
        // Group units by category
        for (const [unit, data] of Object.entries(CONVERSION_FACTORS)) {
            if (!categories[data.category]) {
                categories[data.category] = [];
            }
            categories[data.category].push({ unit, display: data.display });
        }
        
        // Create optgroups for each dropdown
        [this.elements.fromUnit, this.elements.toUnit].forEach(dropdown => {
            // Clear existing options except first
            dropdown.innerHTML = '<option value="">Select unit...</option>';
            
            // Add optgroups
            for (const [category, units] of Object.entries(categories)) {
                const optgroup = document.createElement('optgroup');
                optgroup.label = CATEGORY_NAMES[category];
                
                units.forEach(({ unit, display }) => {
                    const option = document.createElement('option');
                    option.value = unit;
                    option.textContent = display;
                    optgroup.appendChild(option);
                });
                
                dropdown.appendChild(optgroup);
            }
        });
    },
    
    /**
     * Update result display
     */
    updateResultDisplay(result) {
        if (result !== null && result !== undefined) {
            // Format the result
            let formatted = result;
            if (typeof result === 'number') {
                // Handle very large or very small numbers
                if (Math.abs(result) > 1e6 || (Math.abs(result) < 1e-6 && result !== 0)) {
                    formatted = result.toExponential(6);
                } else {
                    formatted = result.toFixed(6).replace(/\.?0+$/, '');
                }
            }
            this.elements.resultValue.textContent = formatted;
        } else {
            this.elements.resultValue.textContent = '-';
        }
    },
    
    /**
     * Update formula display
     */
    updateFormulaDisplay(formula) {
        if (formula) {
            this.elements.formulaDisplay.textContent = formula;
            this.elements.formulaDisplay.style.display = 'block';
        } else {
            this.elements.formulaDisplay.textContent = '';
            this.elements.formulaDisplay.style.display = 'none';
        }
    },
    
    /**
     * Show error message
     */
    showError(message) {
        this.elements.errorMessage.textContent = message;
    },
    
    /**
     * Clear error message
     */
    clearError() {
        this.elements.errorMessage.textContent = '';
    },
    
    /**
     * Update recently used units list
     */
    updateRecentList() {
        const recent = AppState.getRecentConversions();
        
        if (recent.length === 0) {
            this.elements.recentList.innerHTML = '<p class="empty-message">No recent conversions</p>';
            return;
        }
        
        this.elements.recentList.innerHTML = '';
        
        recent.forEach(conversion => {
            const item = document.createElement('div');
            item.className = 'recent-item';
            item.tabIndex = 0;
            item.setAttribute('role', 'button');
            
            const fromDisplay = CONVERSION_FACTORS[conversion.from]?.display || conversion.from;
            const toDisplay = CONVERSION_FACTORS[conversion.to]?.display || conversion.to;
            
            item.innerHTML = `
                <span>${fromDisplay}</span>
                <span>→</span>
                <span>${toDisplay}</span>
            `;
            
            // Click handler
            item.addEventListener('click', () => {
                EventHandlers.onRecentUnitClick(conversion.from, conversion.to);
            });
            
            // Keyboard handler
            item.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    EventHandlers.onRecentUnitClick(conversion.from, conversion.to);
                }
            });
            
            this.elements.recentList.appendChild(item);
        });
    },
    
    /**
     * Apply theme
     */
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const icon = this.elements.themeToggle.querySelector('.theme-icon');
        icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
};


// ============================================
// EVENT HANDLERS
// ============================================

const EventHandlers = {
    debounceTimer: null,
    
    /**
     * Handle from unit change
     */
    onFromUnitChange() {
        EventHandlers.performConversion();
    },
    
    /**
     * Handle to unit change
     */
    onToUnitChange() {
        EventHandlers.performConversion();
    },
    
    /**
     * Handle value input with debouncing
     */
    onValueInput() {
        clearTimeout(EventHandlers.debounceTimer);
        EventHandlers.debounceTimer = setTimeout(() => {
            EventHandlers.performConversion();
        }, 100);
    },
    
    /**
     * Perform conversion
     */
    async performConversion() {
        const fromUnit = UIController.elements.fromUnit.value;
        const toUnit = UIController.elements.toUnit.value;
        const valueStr = UIController.elements.valueInput.value.trim();
        
        // Clear error
        UIController.clearError();
        
        // Check if input is empty
        if (!valueStr) {
            UIController.updateResultDisplay(null);
            UIController.updateFormulaDisplay('');
            return;
        }
        
        // Validate numeric input
        const value = parseFloat(valueStr);
        if (isNaN(value)) {
            UIController.showError('Please enter a valid number');
            UIController.updateResultDisplay(null);
            UIController.updateFormulaDisplay('');
            return;
        }
        
        // Check if both units are selected
        if (!fromUnit || !toUnit) {
            return;
        }
        
        try {
            // Perform conversion with API fallback
            const result = await APIService.convertWithFallback(value, fromUnit, toUnit);
            
            // Update display
            UIController.updateResultDisplay(result.result);
            UIController.updateFormulaDisplay(result.formula);
            
            // Add to recent conversions
            AppState.addRecentConversion(fromUnit, toUnit);
            UIController.updateRecentList();
            
        } catch (error) {
            UIController.showError(error.message);
            UIController.updateResultDisplay(null);
            UIController.updateFormulaDisplay('');
        }
    },
    
    /**
     * Handle swap button click
     */
    onSwapClick() {
        const fromUnit = UIController.elements.fromUnit.value;
        const toUnit = UIController.elements.toUnit.value;
        
        // Swap values
        UIController.elements.fromUnit.value = toUnit;
        UIController.elements.toUnit.value = fromUnit;
        
        // Trigger conversion if both units are selected
        if (fromUnit && toUnit) {
            EventHandlers.performConversion();
        }
    },
    
    /**
     * Handle theme toggle
     */
    onThemeToggle() {
        const currentTheme = AppState.currentTheme;
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        AppState.saveTheme(newTheme);
        UIController.applyTheme(newTheme);
    },
    
    /**
     * Handle recent unit click
     */
    onRecentUnitClick(fromUnit, toUnit) {
        UIController.elements.fromUnit.value = fromUnit;
        UIController.elements.toUnit.value = toUnit;
        
        // Trigger conversion if value exists
        if (UIController.elements.valueInput.value.trim()) {
            EventHandlers.performConversion();
        }
    },
    
    /**
     * Attach all event listeners
     */
    attachEventListeners() {
        UIController.elements.fromUnit.addEventListener('change', this.onFromUnitChange);
        UIController.elements.toUnit.addEventListener('change', this.onToUnitChange);
        UIController.elements.valueInput.addEventListener('input', this.onValueInput);
        UIController.elements.swapButton.addEventListener('click', this.onSwapClick);
        UIController.elements.themeToggle.addEventListener('click', this.onThemeToggle);
    }
};


// ============================================
// APPLICATION INITIALIZATION
// ============================================

function init() {
    // Initialize state
    AppState.init();
    
    // Cache DOM elements
    UIController.cacheElements();
    
    // Apply saved theme
    UIController.applyTheme(AppState.currentTheme);
    
    // Populate dropdowns
    UIController.populateDropdowns();
    
    // Update recent conversions list
    UIController.updateRecentList();
    
    // Attach event listeners
    EventHandlers.attachEventListeners();
    
    console.log('Unit Converter initialized successfully');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
