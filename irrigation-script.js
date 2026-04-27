// Irrigation Management System
class IrrigationSystem {
    constructor() {
        this.mode = 'manual';
        this.isWatering = false;
        this.wateringStartTime = null;
        this.wateringHistory = [];
        this.alerts = [];
        this.nextWateringTime = null;
        this.autoScheduleInterval = null;
        this.currentSensorData = {};
        
        this.storageKey = 'irrigationData';
        this.thresholdsKey = 'irrigationThresholds';
        
        this.initializeEventListeners();
        this.loadDataFromStorage();
        this.setupDefaultThresholds();
        this.setupSensorDataListener();
    }

    initializeEventListeners() {
        // Mode buttons
        document.getElementById('manual-mode-btn').addEventListener('click', () => this.setMode('manual'));
        document.getElementById('auto-mode-btn').addEventListener('click', () => this.setMode('auto'));

        // Manual controls
        document.getElementById('start-watering-btn').addEventListener('click', () => this.startWatering());
        document.getElementById('stop-watering-btn').addEventListener('click', () => this.stopWatering());

        // Automatic controls
        document.getElementById('apply-schedule-btn').addEventListener('click', () => this.applyAutoSchedule());

        // Thresholds
        document.getElementById('save-thresholds-btn').addEventListener('click', () => this.saveThresholds());
    }

    setMode(newMode) {
        this.mode = newMode;
        const manualBtn = document.getElementById('manual-mode-btn');
        const autoBtn = document.getElementById('auto-mode-btn');
        const manualControls = document.getElementById('manual-controls');
        const autoControls = document.getElementById('auto-controls');

        if (newMode === 'manual') {
            manualBtn.classList.add('active');
            autoBtn.classList.remove('active');
            manualControls.classList.add('active');
            autoControls.classList.remove('active');

            // Stop auto schedule if it's running
            if (this.autoScheduleInterval) {
                clearInterval(this.autoScheduleInterval);
                this.autoScheduleInterval = null;
            }
        } else {
            manualBtn.classList.remove('active');
            autoBtn.classList.add('active');
            manualControls.classList.remove('active');
            autoControls.classList.add('active');

            this.startAutoSchedule();
        }

        localStorage.setItem('irrigationMode', newMode);
    }

    startWatering() {
        if (!this.isWatering) {
            this.isWatering = true;
            this.wateringStartTime = new Date();
            
            // Update UI
            const statusDiv = document.querySelector('.watering-status');
            statusDiv.classList.add('active');
            document.querySelector('.status-text').textContent = 'Active';
            document.getElementById('start-watering-btn').disabled = true;
            document.getElementById('stop-watering-btn').disabled = false;

            // Update session display
            this.updateCurrentSession();

            console.log('✓ Watering started at', this.wateringStartTime.toLocaleTimeString());
        }
    }

    stopWatering() {
        if (this.isWatering) {
            const duration = Math.round((new Date() - this.wateringStartTime) / 60000); // in minutes

            // Add to history
            const historyItem = {
                date: this.wateringStartTime.toLocaleString(),
                duration: duration,
                method: this.mode === 'manual' ? '🎮 Manual' : '🤖 Automatic',
                timestamp: this.wateringStartTime.getTime()
            };

            this.wateringHistory.unshift(historyItem);
            if (this.wateringHistory.length > 50) {
                this.wateringHistory.pop();
            }

            // Reset watering state
            this.isWatering = false;
            this.wateringStartTime = null;

            // Update UI
            const statusDiv = document.querySelector('.watering-status');
            statusDiv.classList.remove('active');
            document.querySelector('.status-text').textContent = 'Idle';
            document.getElementById('start-watering-btn').disabled = false;
            document.getElementById('stop-watering-btn').disabled = true;

            // Update displays
            this.updateCurrentSession();
            this.displayWateringHistory();
            this.saveDataToStorage();

            console.log(`✓ Watering stopped. Duration: ${duration} minutes`);
        }
    }

    applyAutoSchedule() {
        const interval = parseInt(document.getElementById('watering-interval').value);
        const duration = parseInt(document.getElementById('watering-duration').value);
        
        if (interval < 1 || duration < 1) {
            this.showAlert('Please enter valid values', 'error');
            return;
        }

        // Calculate next watering time
        this.nextWateringTime = new Date(Date.now() + interval * 60 * 60 * 1000);
        
        // Save settings
        const autoSettings = { interval, duration, nextWateringTime: this.nextWateringTime };
        localStorage.setItem('irrigationAutoSettings', JSON.stringify(autoSettings));

        this.updateNextWateringDisplay();
        this.showAlert('✓ Auto schedule applied successfully', 'info');

        console.log(`✓ Auto schedule applied: Every ${interval} hours for ${duration} minutes`);
    }

    startAutoSchedule() {
        const settingsStr = localStorage.getItem('irrigationAutoSettings');
        if (!settingsStr) {
            this.showAlert('Please configure the auto schedule first', 'warning');
            return;
        }

        const settings = JSON.parse(settingsStr);
        const interval = settings.interval * 60 * 60 * 1000; // Convert to milliseconds

        // Start the first watering
        this.nextWateringTime = new Date();
        
        this.autoScheduleInterval = setInterval(() => {
            if (!this.isWatering && this.mode === 'auto') {
                this.startWatering();
                
                // Stop watering after duration
                setTimeout(() => {
                    if (this.isWatering) {
                        this.stopWatering();
                    }
                }, settings.duration * 60 * 1000);

                // Schedule next watering
                this.nextWateringTime = new Date(Date.now() + interval);
                this.updateNextWateringDisplay();
            }
        }, interval);
    }

    setupDefaultThresholds() {
        const stored = localStorage.getItem(this.thresholdsKey);
        if (!stored) {
            const defaults = {
                temperature: { min: 10, max: 35 },
                humidity: { min: 30, max: 85 },
                ph: { min: 6.0, max: 7.5 },
                rainfall: { min: 0, max: 100 },
                npk: { n: { min: 50, max: 200 }, p: { min: 10, max: 150 }, k: { min: 50, max: 200 } }
            };
            localStorage.setItem(this.thresholdsKey, JSON.stringify(defaults));
            this.loadThresholdsToUI(defaults);
        } else {
            this.loadThresholdsToUI(JSON.parse(stored));
        }
    }

    loadThresholdsToUI(thresholds) {
        document.getElementById('temp-threshold-min').value = thresholds.temperature.min;
        document.getElementById('temp-threshold-max').value = thresholds.temperature.max;
        document.getElementById('humidity-threshold-min').value = thresholds.humidity.min;
        document.getElementById('humidity-threshold-max').value = thresholds.humidity.max;
        document.getElementById('ph-threshold-min').value = thresholds.ph.min;
        document.getElementById('ph-threshold-max').value = thresholds.ph.max;
    }

    saveThresholds() {
        const thresholds = {
            temperature: {
                min: parseFloat(document.getElementById('temp-threshold-min').value),
                max: parseFloat(document.getElementById('temp-threshold-max').value)
            },
            humidity: {
                min: parseFloat(document.getElementById('humidity-threshold-min').value),
                max: parseFloat(document.getElementById('humidity-threshold-max').value)
            },
            ph: {
                min: parseFloat(document.getElementById('ph-threshold-min').value),
                max: parseFloat(document.getElementById('ph-threshold-max').value)
            }
        };

        localStorage.setItem(this.thresholdsKey, JSON.stringify(thresholds));
        this.showAlert('✓ Thresholds saved successfully', 'info');
    }

    setupSensorDataListener() {
        // Update sensor data every 2 seconds
        setInterval(() => {
            this.updateSensorDisplay();
            this.checkParameterThresholds();
        }, 2000);
    }

    updateSensorDisplay() {
        // Simulate getting sensor data (in real implementation, connect to main dashboard)
        // For now, show mock data similar to dashboard
        const mockData = {
            temperature: (20 + Math.random() * 15).toFixed(1),
            humidity: (40 + Math.random() * 45).toFixed(1),
            ph: (6.0 + Math.random() * 2.0).toFixed(2),
            rainfall: (Math.random() * 50).toFixed(2),
            npk: {
                n: Math.floor(50 + Math.random() * 150),
                p: Math.floor(20 + Math.random() * 100),
                k: Math.floor(80 + Math.random() * 150)
            }
        };

        this.currentSensorData = mockData;

        // Update display
        document.getElementById('param-temp').textContent = mockData.temperature + ' °C';
        document.getElementById('param-humidity').textContent = mockData.humidity + ' %';
        document.getElementById('param-ph').textContent = mockData.ph;
        document.getElementById('param-rainfall').textContent = mockData.rainfall + ' mm';
        document.getElementById('param-n').textContent = mockData.npk.n + ' mg/kg';
        document.getElementById('param-p').textContent = mockData.npk.p + ' mg/kg';
        document.getElementById('param-k').textContent = mockData.npk.k + ' mg/kg';
    }

    checkParameterThresholds() {
        const thresholdsStr = localStorage.getItem(this.thresholdsKey);
        const thresholds = JSON.parse(thresholdsStr);
        const data = this.currentSensorData;

        // Clear existing alerts
        this.alerts = [];

        // Check temperature
        if (data.temperature < thresholds.temperature.min) {
            this.addAlert('Temperature too low', `Temperature is ${data.temperature}°C, below minimum ${thresholds.temperature.min}°C`, 'error');
            this.updateParameterStatus('temp-status', 'error');
        } else if (data.temperature > thresholds.temperature.max) {
            this.addAlert('Temperature too high', `Temperature is ${data.temperature}°C, above maximum ${thresholds.temperature.max}°C`, 'error');
            this.updateParameterStatus('temp-status', 'error');
        } else {
            this.updateParameterStatus('temp-status', 'ok');
        }

        // Check humidity
        if (data.humidity < thresholds.humidity.min) {
            this.addAlert('Humidity too low', `Humidity is ${data.humidity}%, below minimum ${thresholds.humidity.min}%`, 'warning');
            this.updateParameterStatus('humidity-status', 'warning');
        } else if (data.humidity > thresholds.humidity.max) {
            this.addAlert('Humidity too high', `Humidity is ${data.humidity}%, above maximum ${thresholds.humidity.max}%`, 'warning');
            this.updateParameterStatus('humidity-status', 'warning');
        } else {
            this.updateParameterStatus('humidity-status', 'ok');
        }

        // Check pH
        if (data.ph < thresholds.ph.min) {
            this.addAlert('Soil too acidic', `pH is ${data.ph}, below optimal range ${thresholds.ph.min}-${thresholds.ph.max}`, 'warning');
            this.updateParameterStatus('ph-status', 'warning');
        } else if (data.ph > thresholds.ph.max) {
            this.addAlert('Soil too alkaline', `pH is ${data.ph}, above optimal range ${thresholds.ph.min}-${thresholds.ph.max}`, 'warning');
            this.updateParameterStatus('ph-status', 'warning');
        } else {
            this.updateParameterStatus('ph-status', 'ok');
        }

        // Update parameter item styling
        this.updateParameterItemStyle('param-temp', data.temperature, thresholds.temperature.min, thresholds.temperature.max, 'temp-status');
        this.updateParameterItemStyle('param-humidity', data.humidity, thresholds.humidity.min, thresholds.humidity.max, 'humidity-status');
        this.updateParameterItemStyle('param-ph', data.ph, thresholds.ph.min, thresholds.ph.max, 'ph-status');

        this.displayAlerts();
    }

    updateParameterItemStyle(paramId, value, min, max, statusId) {
        const item = document.getElementById(paramId).closest('.parameter-item');
        
        if (value < min || value > max) {
            item.classList.remove('ok', 'warning');
            item.classList.add('error');
        } else {
            item.classList.remove('error', 'warning');
            item.classList.add('ok');
        }
    }

    updateParameterStatus(statusId, status) {
        const statusEl = document.getElementById(statusId);
        statusEl.className = `param-status ${status}`;
        statusEl.textContent = status.toUpperCase();
    }

    addAlert(title, message, type) {
        const alert = {
            title,
            message,
            type,
            timestamp: new Date().getTime()
        };
        this.alerts.push(alert);
    }

    displayAlerts() {
        const container = document.getElementById('alerts-container');

        if (this.alerts.length === 0) {
            container.innerHTML = '<div class="no-alerts">✓ No alerts at this time</div>';
            return;
        }

        container.innerHTML = '';
        this.alerts.forEach(alert => {
            const alertBox = document.createElement('div');
            alertBox.className = `alert-box ${alert.type}`;
            alertBox.innerHTML = `
                <div class="alert-title">${alert.title}</div>
                <div class="alert-message">${alert.message}</div>
                <div class="alert-time">${new Date(alert.timestamp).toLocaleTimeString()}</div>
            `;
            container.appendChild(alertBox);
        });
    }

    updateCurrentSession() {
        const sessionDiv = document.getElementById('current-session-info');

        if (this.isWatering && this.wateringStartTime) {
            const elapsed = Math.floor((Date.now() - this.wateringStartTime.getTime()) / 60000);
            sessionDiv.innerHTML = `
                <div class="session-info">
                    <div class="session-stat">
                        <span class="session-label">Status</span>
                        <span class="session-value">🟢 Active</span>
                    </div>
                    <div class="session-stat">
                        <span class="session-label">Started at</span>
                        <span class="session-value">${this.wateringStartTime.toLocaleTimeString()}</span>
                    </div>
                    <div class="session-stat">
                        <span class="session-label">Duration</span>
                        <span class="session-value">${elapsed} minutes</span>
                    </div>
                    <div class="session-stat">
                        <span class="session-label">Mode</span>
                        <span class="session-value">${this.mode === 'manual' ? '🎮 Manual' : '🤖 Automatic'}</span>
                    </div>
                </div>
            `;
        } else {
            sessionDiv.innerHTML = '<p class="info-placeholder">No active watering session</p>';
        }
    }

    updateNextWateringDisplay() {
        const nextDiv = document.getElementById('next-watering-info');

        if (this.nextWateringTime && this.mode === 'auto') {
            const timeUntil = this.nextWateringTime - Date.now();
            const hoursUntil = Math.floor(timeUntil / (1000 * 60 * 60));
            const minutesUntil = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60));

            nextDiv.innerHTML = `
                <div class="watering-info">
                    <div class="watering-detail">
                        <span class="watering-detail-label">Scheduled Time</span>
                        <span class="watering-detail-value">${this.nextWateringTime.toLocaleTimeString()}</span>
                    </div>
                    <div class="watering-detail">
                        <span class="watering-detail-label">Time Until</span>
                        <span class="watering-detail-value">${hoursUntil}h ${minutesUntil}m</span>
                    </div>
                    <div class="watering-detail">
                        <span class="watering-detail-label">Date</span>
                        <span class="watering-detail-value">${this.nextWateringTime.toLocaleDateString()}</span>
                    </div>
                </div>
            `;
        } else {
            nextDiv.innerHTML = '<p class="info-placeholder">Switch to Automatic Mode to schedule watering</p>';
        }
    }

    displayWateringHistory() {
        const historyDiv = document.getElementById('watering-history');

        if (this.wateringHistory.length === 0) {
            historyDiv.innerHTML = '<p class="no-history">No watering records yet</p>';
            return;
        }

        historyDiv.innerHTML = '';
        this.wateringHistory.slice(0, 10).forEach(item => {
            const historyElement = document.createElement('div');
            historyElement.className = 'history-item';
            historyElement.innerHTML = `
                <div class="history-item-info">
                    <div class="history-date">${item.date}</div>
                    <div class="history-duration">Duration: ${item.duration} minutes</div>
                </div>
                <span class="history-method">${item.method}</span>
            `;
            historyDiv.appendChild(historyElement);
        });
    }

    saveDataToStorage() {
        const data = {
            wateringHistory: this.wateringHistory,
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem(this.storageKey, JSON.stringify(data));
    }

    loadDataFromStorage() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            try {
                const data = JSON.parse(stored);
                this.wateringHistory = data.wateringHistory || [];
            } catch (error) {
                console.error('Error loading irrigation data:', error);
            }
        }

        // Load mode
        const savedMode = localStorage.getItem('irrigationMode') || 'manual';
        this.setMode(savedMode);

        // Load next watering time
        const settingsStr = localStorage.getItem('irrigationAutoSettings');
        if (settingsStr) {
            const settings = JSON.parse(settingsStr);
            this.nextWateringTime = new Date(settings.nextWateringTime);
        }

        // Display data
        this.displayWateringHistory();
        this.updateNextWateringDisplay();
    }

    showAlert(message, type) {
        // Create temporary alert
        const container = document.getElementById('alerts-container');
        const alertBox = document.createElement('div');
        alertBox.className = `alert-box ${type}`;
        alertBox.style.gridColumn = '1 / -1';
        alertBox.innerHTML = `
            <div class="alert-title">${message}</div>
        `;
        
        if (container.querySelector('.no-alerts')) {
            container.innerHTML = '';
        }
        
        container.insertBefore(alertBox, container.firstChild);

        // Remove after 5 seconds
        setTimeout(() => alertBox.remove(), 5000);
    }
}

// Initialize on page load
let irrigationSystem;

window.addEventListener('load', () => {
    irrigationSystem = new IrrigationSystem();
    irrigationSystem.updateCurrentSession();
    irrigationSystem.displayWateringHistory();
});
