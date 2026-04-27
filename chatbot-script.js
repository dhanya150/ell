// AI Crop Assistant Chatbot
class CropAssistant {
    constructor() {
        this.chatHistory = [];
        this.currentCrop = null;
        this.sensorData = {};
        this.storageKey = 'cropAssistantHistory';
        
        this.initializeEventListeners();
        this.loadChatHistory();
        this.setupSensorDataListener();
        this.loadCurrentCrop();
    }

    initializeEventListeners() {
        const chatForm = document.getElementById('chat-form');
        const chatInput = document.getElementById('chat-input');
        const quickButtons = document.querySelectorAll('.quick-btn');
        const clearHistoryBtn = document.getElementById('clear-history-btn');

        chatForm.addEventListener('submit', (e) => this.handleUserMessage(e));
        quickButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const question = btn.dataset.question;
                this.addUserMessage(question);
                this.generateBotResponse(question);
            });
        });
        clearHistoryBtn.addEventListener('click', () => this.clearHistory());
    }

    handleUserMessage(e) {
        e.preventDefault();
        const chatInput = document.getElementById('chat-input');
        const message = chatInput.value.trim();

        if (message) {
            this.addUserMessage(message);
            this.generateBotResponse(message);
            chatInput.value = '';
        }
    }

    addUserMessage(message) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user-message';
        messageDiv.innerHTML = `
            <div class="message-avatar">👤</div>
            <div class="message-content">${this.escapeHtml(message)}</div>
        `;
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();

        // Save to history
        this.chatHistory.push({
            type: 'user',
            message: message,
            timestamp: new Date()
        });
    }

    generateBotResponse(userMessage) {
        // Show typing indicator
        const messagesContainer = document.getElementById('chat-messages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();

        // Simulate API call delay
        setTimeout(() => {
            typingDiv.remove();
            const response = this.getResponses(userMessage);
            this.addBotMessage(response);
        }, 800);
    }

    getResponses(userMessage) {
        const message = userMessage.toLowerCase();

        // Knowledge Base - organized by category
        const knowledgeBase = {
            watering: [
                { keywords: ['water', 'watering', 'irrigation', 'how often'], response: this.getWateringAdvice() },
                { keywords: ['dry', 'drought', 'wilting'], response: this.getWateringAdvice(true) },
                { keywords: ['overwater', 'wet', 'soggy'], response: this.getOverwateringAdvice() },
            ],
            soil: [
                { keywords: ['ph', 'soil', 'acidity', 'alkaline'], response: this.getSoilAdvice() },
                { keywords: ['soil nutrient', 'nutrient', 'fertilizer'], response: this.getNutrientAdvice() },
                { keywords: ['npk', 'nitrogen', 'phosphorus', 'potassium'], response: this.getNPKAdvice() },
                { keywords: ['soil temperature', 'soil moisture'], response: this.getSoilMoistureAdvice() },
            ],
            diseases: [
                { keywords: ['disease', 'sick', 'problem', 'spot', 'blight'], response: this.getDiseaseAdvice() },
                { keywords: ['pest', 'insect', 'bug', 'aphid', 'mite'], response: this.getPestAdvice() },
                { keywords: ['fungal', 'mold', 'rust', 'powdery'], response: this.getFungalAdvice() },
            ],
            season: [
                { keywords: ['spring', 'summer', 'fall', 'winter', 'season'], response: this.getSeasonalAdvice() },
                { keywords: ['temperature', 'cold', 'hot', 'frost'], response: this.getTemperatureAdvice() },
            ],
            general: [
                { keywords: ['help', 'how', 'what', 'why', 'when'], response: this.getGeneralTips() },
            ]
        };

        // Search through knowledge base
        for (const category in knowledgeBase) {
            for (const item of knowledgeBase[category]) {
                if (item.keywords.some(keyword => message.includes(keyword))) {
                    return item.response;
                }
            }
        }

        // Default response if no match found
        return this.getDefaultResponse(userMessage);
    }

    getWateringAdvice(isDry = false) {
        if (isDry) {
            return `💧 <strong>Watering Guide for Dry Soil:</strong><br>
                • Check soil moisture 2-3 inches deep<br>
                • Water deeply until water drains from bottom<br>
                • Water early morning (5-9 AM) to reduce evaporation<br>
                • For most vegetables: water when top inch of soil is dry<br>
                • Clay soils: water less frequently but deeply<br>
                • Sandy soils: water more frequently<br>
                <strong>Current recommendation:</strong> Based on your current humidity level, consider increasing watering frequency if soil appears dry.`;
        }
        return `💧 <strong>Watering Schedule Guide:</strong><br>
            • Vegetables: 1-2 inches per week (daily or every other day)<br>
            • Herbs: 1 inch per week (less frequent)<br>
            • Fruits: 1-2 inches per week during fruiting<br>
            • Grains: 1 inch per week during growth<br>
            • Check soil moisture: stick finger 2 inches into soil<br>
            • Water when top inch is dry<br>
            • Early morning watering is best (reduces fungal issues)<br>
            • Avoid watering leaves directly (spray from base)`;
    }

    getOverwateringAdvice() {
        return `⚠️ <strong>Overwatering Issues:</strong><br>
            • Signs: Yellowing leaves, wilting despite wet soil, root rot<br>
            • Reduce watering frequency immediately<br>
            • Improve drainage in soil/containers<br>
            • Add 2-3 inches of mulch to regulate moisture<br>
            • Let soil dry out slightly between waterings<br>
            • Ensure containers have drainage holes<br>
            • In humid conditions, water less often<br>
            • Consider raised beds for better drainage`;
    }

    getSoilAdvice() {
        return `⚗️ <strong>Soil pH Management:</strong><br>
            • Ideal pH for most vegetables: 6.0-7.0<br>
            • Acidic soil (low pH): Add lime to raise pH<br>
            • Alkaline soil (high pH): Add sulfur to lower pH<br>
            • Test soil pH annually or before planting<br>
            • pH affects nutrient availability dramatically<br>
            • Different crops prefer different pH ranges<br>
            • Tomatoes: 6.0-6.8 | Beans: 6.0-7.5 | Brassicas: 6.0-7.5<br>
            <strong>Your current pH:</strong> Check the dashboard sidebar for real-time pH readings`;
    }

    getNutrientAdvice() {
        return `🌱 <strong>Fertilizer & Nutrient Guide:</strong><br>
            • Nitrogen (N): Leaf growth (greens, foliage crops)<br>
            • Phosphorus (P): Root development and flowering<br>
            • Potassium (K): Overall plant health and disease resistance<br>
            • Organic options: Compost, manure, bone meal, fish emulsion<br>
            • Apply balanced fertilizer (10-10-10) monthly<br>
            • Foliar spray for quick nutrient absorption<br>
            • Over-fertilizing causes salt buildup (leaf burn)<br>
            • Follow package directions carefully<br>
            <strong>Pro tip:</strong> Use organic matter to improve soil structure AND fertility`;
    }

    getNPKAdvice() {
        return `📊 <strong>NPK (Nitrogen-Phosphorus-Potassium) Balance:</strong><br>
            • N (Nitrogen): 100-150 mg/kg for most vegetables<br>
            • P (Phosphorus): 30-50 mg/kg for root crops and fruits<br>
            • K (Potassium): 100-150 mg/kg for overall health<br>
            • Use ratio 1-1-1 for general purpose (e.g., 10-10-10)<br>
            • Leafy greens need more N for green growth<br>
            • Fruiting crops need more P and K<br>
            • Regular soil testing helps maintain balance<br>
            <strong>Your NPK levels:</strong> Check the sidebar for current readings from your sensors`;
    }

    getSoilMoistureAdvice() {
        return `💧 <strong>Soil Moisture Management:</strong><br>
            • Ideal: 60-75% soil water-holding capacity<br>
            • Too wet: Increases disease risk and root rot<br>
            • Too dry: Stunts plant growth and nutrient uptake<br>
            • Clay: Holds more water, needs less frequent watering<br>
            • Sandy: Drains quickly, needs more frequent watering<br>
            • Loam: Ideal soil texture, balances water retention<br>
            • Add mulch (2-3 inches) to maintain consistent moisture<br>
            • Use drip irrigation for efficient water use<br>
            <strong>Monitor:</strong> Your humidity sensor helps track soil moisture indirectly`;
    }

    getDiseaseAdvice() {
        return `🛡️ <strong>Disease Prevention & Treatment:</strong><br>
            • Practice crop rotation (don't plant same family for 3 years)<br>
            • Remove infected leaves and plants immediately<br>
            • Avoid watering foliage (use drip irrigation)<br>
            • Improve air circulation with proper spacing<br>
            • Use disease-resistant varieties when possible<br>
            • Keep garden clean of debris and dead plants<br>
            • Sterilize tools between plants to prevent spread<br>
            • Apply organic fungicides early when signs appear<br>
            <strong>Common issues:</strong> Powdery mildew, early blight, late blight, leaf spot`;
    }

    getPestAdvice() {
        return `🐛 <strong>Organic Pest Management:</strong><br>
            • Inspect plants regularly (early detection saves crops)<br>
            • Hand-pick large pests when possible<br>
            • Use row covers for young plants<br>
            • Encourage beneficial insects (ladybugs, parasitic wasps)<br>
            • Plant companion plants that repel pests<br>
            • Use neem oil or insecticidal soap for infestations<br>
            • Spray in early morning or late evening<br>
            • Rotate pesticides to prevent resistance<br>
            <strong>Common pests:</strong> Aphids, spider mites, whiteflies, Japanese beetles`;
    }

    getFungalAdvice() {
        return `🍄 <strong>Fungal Disease Management:</strong><br>
            • Causes: High humidity, poor air circulation, wet foliage<br>
            • Prevention: Water at soil level, thin overcrowded plants<br>
            • Use sulfur or copper fungicides early<br>
            • Apply baking soda spray (1 tbsp per gallon water)<br>
            • Remove affected leaves and destroy (don't compost)<br>
            • Space plants 12-18 inches apart for air flow<br>
            • Mulch to prevent soil-borne spores from splashing<br>
            • Treat weekly for 2-3 weeks<br>
            <strong>Monitor:</strong> High humidity readings may indicate fungal risk`;
    }

    getSeasonalAdvice() {
        return `🌍 <strong>Seasonal Crop Management:</strong><br>
            • <strong>Spring:</strong> Plant warm-season crops, prepare soil, start seeds indoors<br>
            • <strong>Summer:</strong> Frequent watering, weed control, pest monitoring<br>
            • <strong>Fall:</strong> Cool-season crops, mulch heavily, reduce watering<br>
            • <strong>Winter:</strong> Dormant period, planning for spring, soil testing<br>
            • Succession planting: Sow seeds every 2-3 weeks for continuous harvest<br>
            • Temperature guides growth, so follow seasonal patterns<br>
            • Adjust watering with temperature and rainfall<br>
            • Use season-appropriate varieties for best results`;
    }

    getTemperatureAdvice() {
        return `🌡️ <strong>Temperature Management for Crops:</strong><br>
            • Most vegetables: 60-75°F optimal growing temperature<br>
            • Too cold: Slows growth, increases disease risk<br>
            • Too hot: Bolting (premature flowering), stress<br>
            • Cold-season crops: Spinach, lettuce, broccoli (50-65°F)<br>
            • Warm-season crops: Tomatoes, peppers, cucumber (70-85°F)<br>
            • Use row covers to protect from frost<br>
            • Shade cloth reduces heat in summer<br>
            • Mulch regulates soil temperature year-round<br>
            <strong>Your data:</strong> Check temperature sensor for real-time readings`;
    }

    getGeneralTips() {
        return `💡 <strong>General Crop Care Tips:</strong><br>
            • Keep detailed records of planting, watering, and harvesting<br>
            • Test soil annually for nutrient levels and pH<br>
            • Mulch 2-3 inches around plants (not touching stems)<br>
            • Water deeply but less frequently (encourages deep roots)<br>
            • Harvest regularly to encourage more production<br>
            • Learn your local frost dates for accurate planting<br>
            • Start with easy crops (tomatoes, zucchini, lettuce)<br>
            • Join local gardening groups for community support<br>
            • Read seed packets for variety-specific information`;
    }

    getDefaultResponse(userMessage) {
        const responses = [
            `I'm not sure about that specific question, but here are some general topics I can help with:<br>
            • <strong>Watering:</strong> Ask about irrigation schedules, drought stress, or overwatering<br>
            • <strong>Soil:</strong> Questions about pH, nutrients, NPK balance<br>
            • <strong>Diseases:</strong> Pest control, disease prevention, fungal issues<br>
            • <strong>Seasonal:</strong> Seasonal care, temperature management<br><br>
            Try asking: "How often should I water?" or "What nutrients does my crop need?"`,
            
            `That's an interesting question! While I might not have specific information on that topic, I can help with:<br>
            • Crop watering schedules and techniques<br>
            • Soil pH and nutrient management<br>
            • Common pests and disease prevention<br>
            • Temperature and seasonal considerations<br><br>
            Feel free to ask about any of these areas!`,
            
            `I don't have data on that specific query. However, I'm here to help with agricultural topics like:<br>
            • Optimizing your watering schedule<br>
            • Improving soil health and fertility<br>
            • Preventing crop diseases and pests<br>
            • Managing seasonal changes<br><br>
            What aspect of your crop management can I assist with?`
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    addBotMessage(message) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message';
        messageDiv.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">${message}</div>
        `;
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();

        // Save to history
        this.chatHistory.push({
            type: 'bot',
            message: message,
            timestamp: new Date()
        });

        this.saveChatHistory();
        this.hideQuickQuestions();
    }

    hideQuickQuestions() {
        const quickQuestions = document.getElementById('quick-questions');
        quickQuestions.style.display = 'none';
    }

    scrollToBottom() {
        const messagesContainer = document.getElementById('chat-messages');
        setTimeout(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 0);
    }

    setupSensorDataListener() {
        // Update sensor data every 2 seconds
        setInterval(() => {
            // Simulate getting sensor data (in real implementation, fetch from main dashboard)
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

            this.sensorData = mockData;
            this.updateSidebarParameters();
        }, 2000);
    }

    loadCurrentCrop() {
        const currentCropData = localStorage.getItem('currentCrop');
        if (currentCropData) {
            try {
                this.currentCrop = JSON.parse(currentCropData);
                this.updateSidebarCrop();
            } catch (error) {
                console.error('Error loading crop:', error);
            }
        }
    }

    updateSidebarCrop() {
        const cropInfo = document.getElementById('sidebar-crop-info');
        if (this.currentCrop) {
            const area = (this.currentCrop.dimensions.length * this.currentCrop.dimensions.width).toFixed(2);
            cropInfo.innerHTML = `
                <div class="sidebar-content" style="gap: 8px; font-size: 0.9em;">
                    <div style="font-weight: 600; color: var(--primary-color);">${this.escapeHtml(this.currentCrop.bedName)}</div>
                    <div>Type: ${this.formatCropType(this.currentCrop.cropType)}</div>
                    <div>Dimensions: ${this.currentCrop.dimensions.length}m × ${this.currentCrop.dimensions.width}m</div>
                    <div>Area: ${area} m²</div>
                </div>
            `;
        } else {
            cropInfo.innerHTML = '<p class="sidebar-placeholder">No crop selected</p>';
        }
    }

    updateSidebarParameters() {
        document.getElementById('mini-temp').textContent = this.sensorData.temperature + '°C';
        document.getElementById('mini-humidity').textContent = this.sensorData.humidity + '%';
        document.getElementById('mini-ph').textContent = this.sensorData.ph;
        document.getElementById('mini-n').textContent = this.sensorData.npk?.n + ' mg/kg';
        document.getElementById('mini-p').textContent = this.sensorData.npk?.p + ' mg/kg';
        document.getElementById('mini-k').textContent = this.sensorData.npk?.k + ' mg/kg';
    }

    saveChatHistory() {
        const historyToSave = this.chatHistory.map(item => ({
            ...item,
            timestamp: item.timestamp.toISOString()
        }));
        localStorage.setItem(this.storageKey, JSON.stringify(historyToSave));
    }

    loadChatHistory() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            try {
                this.chatHistory = JSON.parse(stored);
            } catch (error) {
                console.error('Error loading chat history:', error);
                this.chatHistory = [];
            }
        }
    }

    clearHistory() {
        if (confirm('Clear chat history? This cannot be undone.')) {
            this.chatHistory = [];
            localStorage.removeItem(this.storageKey);
            
            // Reset messages to welcome
            const messagesContainer = document.getElementById('chat-messages');
            messagesContainer.innerHTML = `
                <div class="message bot-message welcome-message">
                    <div class="message-avatar">🤖</div>
                    <div class="message-content">
                        <p>Hello! 👋 I'm your AI Crop Assistant. How can I help you today?</p>
                    </div>
                </div>
            `;
            
            // Show quick questions again
            document.getElementById('quick-questions').style.display = 'block';
        }
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    formatCropType(type) {
        return type.charAt(0).toUpperCase() + type.slice(1);
    }
}

// Initialize on page load
let cropAssistant;

window.addEventListener('load', () => {
    cropAssistant = new CropAssistant();
});
