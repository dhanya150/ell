// Sensor Data Management
class SensorDashboard {
    constructor() {
        this.ws = null;
        this.dataPoints = [];
        this.maxDataPoints = 50;
        this.isConnected = false;
        this.defaultUrl = 'ws://localhost:8080';
        
        this.initializeEventListeners();
        this.loadMockData();
    }

    initializeEventListeners() {
        const connectBtn = document.getElementById('connect-btn');
        const clearLogBtn = document.getElementById('clear-log');
        const serverUrlInput = document.getElementById('server-url');

        connectBtn.addEventListener('click', () => this.toggleConnection());
        clearLogBtn.addEventListener('click', () => this.clearLog());

        // Allow Enter key to connect
        serverUrlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.toggleConnection();
            }
        });
    }

    toggleConnection() {
        if (this.isConnected) {
            this.disconnect();
        } else {
            this.connect();
        }
    }

    connect() {
        const serverUrl = document.getElementById('server-url').value || this.defaultUrl;
        
        try {
            this.ws = new WebSocket(serverUrl);

            this.ws.onopen = () => {
                this.setConnectionStatus(true);
                console.log('✓ Connected to microcontroller');
            };

            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.updateSensorData(data);
                    this.addDataLog(data);
                } catch (error) {
                    console.error('Error parsing sensor data:', error);
                }
            };

            this.ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                this.setConnectionStatus(false);
            };

            this.ws.onclose = () => {
                console.log('Disconnected from microcontroller');
                this.setConnectionStatus(false);
            };
        } catch (error) {
            console.error('Connection error:', error);
            this.setConnectionStatus(false);
            alert('Failed to connect. Please check the URL and try again.');
        }
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
        }
        this.setConnectionStatus(false);
    }

    setConnectionStatus(connected) {
        this.isConnected = connected;
        const statusLight = document.getElementById('status');
        const statusText = document.getElementById('status-text');
        const connectBtn = document.getElementById('connect-btn');

        if (connected) {
            statusLight.classList.remove('offline');
            statusLight.classList.add('online');
            statusText.textContent = 'Connected';
            connectBtn.textContent = 'Disconnect';
            connectBtn.style.background = '#e74c3c';
        } else {
            statusLight.classList.remove('online');
            statusLight.classList.add('offline');
            statusText.textContent = 'Disconnected';
            connectBtn.textContent = 'Connect';
            connectBtn.style.background = '#667eea';
        }
    }

    updateSensorData(data) {
        // Temperature
        if (data.temperature !== undefined) {
            const temp = parseFloat(data.temperature);
            document.getElementById('temp').textContent = temp.toFixed(1) + ' °C';
            this.updateProgressBar('temp-progress', temp, 0, 50);
        }

        // Humidity
        if (data.humidity !== undefined) {
            const humidity = parseFloat(data.humidity);
            document.getElementById('humidity').textContent = humidity.toFixed(1) + ' %';
            this.updateProgressBar('humidity-progress', humidity, 0, 100);
        }

        // pH
        if (data.ph !== undefined) {
            const ph = parseFloat(data.ph);
            document.getElementById('ph').textContent = ph.toFixed(1);
            this.updateProgressBar('ph-progress', ph, 0, 14);
        }

        // Rainfall
        if (data.rainfall !== undefined) {
            const rainfall = parseFloat(data.rainfall);
            document.getElementById('rainfall').textContent = rainfall.toFixed(2) + ' mm';
            this.updateProgressBar('rainfall-progress', rainfall, 0, 100);
        }

        // NPK Values
        if (data.npk) {
            if (data.npk.n !== undefined) {
                const n = parseFloat(data.npk.n);
                document.getElementById('nitrogen').textContent = n.toFixed(0) + ' mg/kg';
                this.updateProgressBar('nitrogen-progress', n, 0, 200);
            }
            if (data.npk.p !== undefined) {
                const p = parseFloat(data.npk.p);
                document.getElementById('phosphorus').textContent = p.toFixed(0) + ' mg/kg';
                this.updateProgressBar('phosphorus-progress', p, 0, 150);
            }
            if (data.npk.k !== undefined) {
                const k = parseFloat(data.npk.k);
                document.getElementById('potassium').textContent = k.toFixed(0) + ' mg/kg';
                this.updateProgressBar('potassium-progress', k, 0, 200);
            }
        }

        // Update timestamp
        const now = new Date();
        document.getElementById('timestamp').textContent = now.toLocaleTimeString();
    }

    updateProgressBar(elementId, value, min, max) {
        const percentage = ((value - min) / (max - min)) * 100;
        const clampedPercentage = Math.min(Math.max(percentage, 0), 100);
        document.getElementById(elementId).style.width = clampedPercentage + '%';
    }

    addDataLog(data) {
        // Keep only the last 50 data points
        this.dataPoints.unshift({
            time: new Date().toLocaleTimeString(),
            temperature: parseFloat(data.temperature || 0).toFixed(1),
            humidity: parseFloat(data.humidity || 0).toFixed(1),
            ph: parseFloat(data.ph || 0).toFixed(1),
            rainfall: parseFloat(data.rainfall || 0).toFixed(2),
            n: parseFloat(data.npk?.n || 0).toFixed(0),
            p: parseFloat(data.npk?.p || 0).toFixed(0),
            k: parseFloat(data.npk?.k || 0).toFixed(0)
        });

        if (this.dataPoints.length > this.maxDataPoints) {
            this.dataPoints.pop();
        }

        this.renderDataLog();
        this.updateDataCount();
    }

    renderDataLog() {
        const logBody = document.getElementById('log-body');
        logBody.innerHTML = '';

        this.dataPoints.forEach((point) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${point.time}</td>
                <td>${point.temperature}</td>
                <td>${point.humidity}</td>
                <td>${point.ph}</td>
                <td>${point.rainfall}</td>
                <td>${point.n}</td>
                <td>${point.p}</td>
                <td>${point.k}</td>
            `;
            logBody.appendChild(row);
        });
    }

    updateDataCount() {
        document.getElementById('data-count').textContent = this.dataPoints.length;
    }

    clearLog() {
        if (confirm('Are you sure you want to clear the data log?')) {
            this.dataPoints = [];
            this.renderDataLog();
            this.updateDataCount();
        }
    }

    loadMockData() {
        // Load mock data for testing without real microcontroller
        console.log('Starting mock data generation. To use real data, connect via WebSocket.');
        
        this.mockInterval = setInterval(() => {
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

            // Only update with mock data if not connected to real data
            if (!this.isConnected) {
                this.updateSensorData(mockData);
                this.addDataLog(mockData);
            }
        }, 2000);
    }

    stopMockData() {
        if (this.mockInterval) {
            clearInterval(this.mockInterval);
        }
    }
}

// Initialize Dashboard on page load
let dashboard;

window.addEventListener('load', () => {
    dashboard = new SensorDashboard();
    displayCurrentCrop();
});

// Display current crop information
function displayCurrentCrop() {
    const currentCropData = localStorage.getItem('currentCrop');
    const displayDiv = document.getElementById('current-crop-display');

    if (currentCropData) {
        try {
            const crop = JSON.parse(currentCropData);
            const area = (crop.dimensions.length * crop.dimensions.width).toFixed(2);
            
            displayDiv.innerHTML = `
                <div class="crop-info">
                    <div class="crop-info-left">
                        <span class="crop-info-label">📍 Current Crop Bed</span>
                        <span class="crop-info-value">${escapeHtml(crop.bedName)}</span>
                    </div>
                    <div>
                        <span class="crop-info-label">Type</span>
                        <span class="crop-info-value">${getCropEmoji(crop.cropType)} ${formatCropType(crop.cropType)}</span>
                    </div>
                    <div>
                        <span class="crop-info-label">Dimensions</span>
                        <span class="crop-info-value">${crop.dimensions.length}m × ${crop.dimensions.width}m × ${crop.dimensions.depth}m</span>
                    </div>
                    <div>
                        <span class="crop-info-label">Area</span>
                        <span class="crop-info-value">${area} m²</span>
                    </div>
                    <div class="crop-info-right">
                        <a href="setup.html" style="color: white; text-decoration: underline;">Change Crop →</a>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error displaying current crop:', error);
        }
    } else {
        displayDiv.innerHTML = `
            <div class="crop-info">
                <div class="crop-info-left">
                    <span class="crop-info-label">📍 No Crop Selected</span>
                    <span class="crop-info-value">Configure a crop bed to start monitoring</span>
                </div>
                <div class="crop-info-right">
                    <a href="setup.html" style="color: white; text-decoration: underline;">Setup Crop →</a>
                </div>
            </div>
        `;
    }
}

// Helper functions
function getCropEmoji(type) {
    const emojis = {
        tomato: '🍅',
        cucumber: '🥒',
        pepper: '🌶️',
        lettuce: '🥬',
        spinach: '🥬',
        carrot: '🥕',
        onion: '🧅',
        cabbage: '🥬',
        strawberry: '🍓',
        melon: '🍈',
        watermelon: '🍉',
        grape: '🍇',
        wheat: '🌾',
        rice: '🍚',
        maize: '🌽',
        barley: '🌾',
        basil: '🌿',
        mint: '🌿',
        parsley: '🌿',
        thyme: '🌿',
        other: '🌱'
    };
    return emojis[type] || '🌱';
}

function formatCropType(type) {
    return type.charAt(0).toUpperCase() + type.slice(1);
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Expected JSON format from microcontroller:
/*
{
    "temperature": 25.5,
    "humidity": 65.3,
    "ph": 6.8,
    "rainfall": 12.5,
    "npk": {
        "n": 120,
        "p": 45,
        "k": 150
    }
}
*/
