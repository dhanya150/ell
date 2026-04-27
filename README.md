# Agricultural IoT Sensor Dashboard

A modern, responsive web application for real-time monitoring of agricultural sensor data from a microcontroller.

## Features

✅ **Real-Time Sensor Monitoring**
- Temperature monitoring
- Humidity tracking
- pH level monitoring
- Rainfall measurement
- NPK (Nitrogen, Phosphorus, Potassium) values

✅ **User Interface**
- Responsive grid layout that works on desktop and mobile
- Real-time progress bars for each sensor
- Connection status indicator
- Beautiful gradient design with smooth animations

✅ **Data Logging**
- Records up to 50 most recent data points
- Sortable data table
- Clear log functionality
- Live timestamp updates

✅ **WebSocket Communication**
- Real-time data streaming from microcontroller
- Automatic reconnection on disconnect
- Connection status monitoring
- Configurable server URL

✅ **Testing Mode**
- Mock data generation for testing without real hardware
- Automatic switching between mock and real data

✅ **Crop Management System**
- Create and manage multiple crop beds
- Support for 20+ crop types with emoji indicators
- Standard preset sizes or custom dimensions
- Automatic area calculation
- Add notes for each crop bed
- Select active crop for monitoring
- Data persistence using browser localStorage

✅ **Irrigation Management System**
- Manual and Automatic watering modes
- Real-time watering session tracking
- Complete watering history with timestamps and duration
- Next scheduled watering display
- Parameter threshold monitoring and alerts
- Warning alerts for parameters outside safe ranges
- Data logging for troubleshooting
- Automatic mode with configurable intervals

✅ **AI Crop Assistant Chatbot**
- Intelligent question answering about crop management
- Comprehensive knowledge base covering:
  - Watering and irrigation guidance
  - Soil pH and nutrient management
  - Disease and pest prevention
  - Seasonal crop care
  - Temperature management
- Quick question buttons for common topics
- Real-time sensor data integration in sidebar
- Chat history persistence
- Future-ready for AI/API integration
- Context-aware responses based on crop type

## Project Files

```
el2/
├── index.html              # Main dashboard
├── setup.html              # Crop setup configuration page
├── irrigation.html         # Irrigation management system
├── chatbot.html            # AI Crop Assistant chatbot
├── style.css               # Main styling
├── setup-style.css         # Setup page styling
├── irrigation-style.css    # Irrigation page styling
├── chatbot-style.css       # Chatbot styling
├── script.js               # Dashboard logic
├── setup-script.js         # Setup page logic
├── irrigation-script.js    # Irrigation management logic
├── chatbot-script.js       # Chatbot logic and knowledge base
└── README.md               # This file
```

## Getting Started

### Option 1: Direct File Access
Simply open `index.html` in your web browser:
1. Navigate to the project folder
2. Double-click `index.html` or right-click → Open with → Browser

### Option 2: Local Server (Recommended)
For better WebSocket support, use a local server:

**Using Python:**
```bash
# Python 3.x
python -m http.server 8000

# Python 2.x
python -m SimpleHTTPServer 8000
```

**Using Node.js:**
```bash
# Install http-server if not already installed
npm install -g http-server

# Run the server
http-server
```

Then open `http://localhost:8000` in your browser.

## Crop Setup & Management

### Setting Up a New Crop

1. **Click the "⚙️ Crop Setup" button** on the main dashboard
2. **Enter crop bed information:**
   - **Bed Name**: Unique identifier (e.g., "North Field Bed 1")
   - **Crop Type**: Select from 20+ supported crops
   - **Dimensions**: Choose preset sizes or enter custom dimensions
   - **Notes**: Optional information about the crop

3. **Dimension Options:**
   - **Preset Sizes**: Small (2×1m), Medium (4×2m), Large (6×3m), Extra Large (10×5m)
   - **Custom Dimensions**: Enter length, width, and depth in meters
   - Area is calculated automatically

4. **Save** the crop bed configuration

### Managing Crop Beds

- **Active Crops Display**: Shows all configured crop beds on the setup page
- **Select for Monitoring**: Click to set a crop as the active bed
  - The dashboard displays the selected crop's information in the header
  - Sensor data is associated with the active crop
- **Delete Crop**: Remove a crop bed configuration
- **Local Storage**: All crops are saved in your browser (persists on page reload)

### Current Crop Display

The main dashboard header shows:
- **Bed Name** of the currently monitored crop
- **Crop Type** with emoji indicator
- **Dimensions** and calculated area
- Quick link to change the active crop

## Irrigation Management System

### Accessing Irrigation Control

1. **From any page**: Click the **"💧 Irrigation"** button in the header
2. The system provides comprehensive water management and monitoring

### Watering Modes

#### Manual Mode (🎮)
- **Start Watering**: Activate water supply manually
- **Stop Watering**: Turn off water supply
- **Real-time Tracking**: See active duration and session details
- **Instant Control**: Full control over when water flows
- **Use Case**: Spot watering, emergency situations, precise control

#### Automatic Mode (🤖)
- **Scheduled Intervals**: Set watering frequency (1-48 hours)
- **Duration Control**: Define how long each watering session lasts
- **Smart Scheduling**: Automatic triggering based on schedule
- **Threshold-Based**: Optional soil moisture threshold monitoring
- **Use Case**: Regular crop maintenance, consistent irrigation

### Water Scheduling

**Setting Up Automatic Watering:**

1. Switch to **Automatic Mode**
2. Configure:
   - **Watering Interval**: Hours between waterings (default: 24 hours)
   - **Duration**: Minutes each session lasts (default: 30 minutes)
   - **Soil Moisture Threshold**: Trigger point (optional)
3. Click **Apply Schedule**
4. System calculates and displays next watering time
5. Automatic watering executes at scheduled times

**Example Schedules:**
- Vegetables: Every 12-24 hours for 20-30 minutes
- Herbs: Every 12-18 hours for 15-20 minutes
- Fruits: Every 24-48 hours for 30-45 minutes

### Watering History

**Features:**
- Displays last 10 watering sessions
- Shows date, time, duration, and mode (manual/automatic)
- Persistent storage (saved in browser)
- Up to 50 records maintained for analysis
- Timestamps for all waterings

**Information Displayed:**
- Date and time of watering
- Duration in minutes
- Method used (Manual or Automatic)

### Parameter Monitoring & Alerts

**Real-Time Monitoring:**
The system continuously monitors 7 soil/environmental parameters:

1. **Temperature (°C)**
   - Default range: 10-35°C
   - Status indicators: ✓ OK, ⚠️ Warning, ❌ Error

2. **Humidity (%)**
   - Default range: 30-85%
   - Critical for crop health

3. **pH Level**
   - Default range: 6.0-7.5
   - Indicates soil acidity/alkalinity

4. **Rainfall (mm)**
   - Monitors precipitation
   - Helps adjust irrigation schedule

5. **Nitrogen (N) (mg/kg)**
   - Critical plant nutrient
   - Affects leaf growth

6. **Phosphorus (P) (mg/kg)**
   - Root and flower development
   - Energy transfer

7. **Potassium (K) (mg/kg)**
   - Overall plant health
   - Disease resistance

### Alert System

**Alert Types:**

1. **Error Alerts (🔴 Red)**
   - Parameters severely outside range
   - Requires immediate attention
   - Example: Temperature below 10°C or above 35°C

2. **Warning Alerts (🟡 Yellow)**
   - Parameters slightly outside optimal range
   - Should be monitored closely
   - Example: Humidity below 30% or above 85%

3. **Info Alerts (🔵 Blue)**
   - General information
   - System messages and confirmations

**Alert Features:**
- Real-time detection (updates every 2 seconds)
- Clear descriptions of the issue
- Suggested threshold ranges
- Timestamp for each alert
- Auto-dismiss after 5 seconds
- Persistent display during active session

### Configuring Parameter Thresholds

**Customizable Thresholds:**

Access the **"⚠️ Parameter Thresholds"** panel to set safe ranges for:
- Temperature (Min/Max in °C)
- Humidity (Min/Max in %)
- pH Level (Min/Max)

**Steps:**
1. Scroll to Threshold Panel
2. Adjust min/max values for each parameter
3. Click **Save Thresholds**
4. System uses new ranges for alerts
5. Thresholds persist across sessions

**Default Recommended Thresholds:**
```
Temperature:    10°C - 35°C
Humidity:       30% - 85%
pH:             6.0 - 7.5
```

### Current Session Information

**Shows During Active Watering:**
- ✓ Status (🟢 Active)
- Start time
- Duration elapsed (updates in real-time)
- Watering mode (Manual/Automatic)

### Data Persistence

- ✅ Watering history saved locally
- ✅ Parameter thresholds retained
- ✅ Auto schedule settings stored
- ✅ Watering mode preference saved
- ✅ All data syncs across page reloads

### Integration with Dashboard

The irrigation system works alongside the main sensor dashboard:
- Real-time sensor data feeds parameter monitoring
- Watering history correlates with sensor readings
- Crop information available from setup page
- Seamless navigation between all systems

## AI Crop Assistant Chatbot

### Overview

The AI Crop Assistant is an intelligent chatbot that provides agricultural guidance and crop management advice. It's designed with future AI/API integration in mind, allowing you to connect to advanced NLP models or cloud-based AI services.

### Features

**Current Capabilities:**
- 📚 Comprehensive knowledge base with 50+ pre-built responses
- 🎯 Quick-answer buttons for common questions
- 💬 Full conversation history saved locally
- 📊 Real-time sensor data display in sidebar
- 🌱 Context-aware crop information
- 🔄 Persistent chat history using localStorage

### How to Use

1. **Access the Chatbot**: Click **"🤖 AI Assistant"** button from any page
2. **Ask Questions**: Type any question in the input field
3. **Get Answers**: Receive detailed agricultural guidance
4. **Use Quick Buttons**: Click preset questions for instant answers
5. **Monitor Sidebar**: Check current crop and real-time sensor data

### Knowledge Base Topics

#### 1. **Watering & Irrigation (💧)**
- Watering schedules for different crops
- Signs of underwatering and overwatering
- Best practices for water conservation
- Irrigation system recommendations

#### 2. **Soil Management (⚗️)**
- pH level optimization
- Nutrient balance and fertilization
- NPK (Nitrogen-Phosphorus-Potassium) ratios
- Soil moisture management
- Soil types and their characteristics

#### 3. **Disease & Pest Control (🛡️)**
- Disease prevention strategies
- Common crop diseases and treatments
- Organic pest management
- Fungal disease control
- Beneficial insect encouragement

#### 4. **Seasonal & Temperature (🌡️)**
- Seasonal crop care guidance
- Temperature management
- Frost protection
- Heat stress prevention
- Crop rotation schedules

#### 5. **General Tips (💡)**
- Record-keeping recommendations
- Soil testing guidelines
- Mulching best practices
- Harvesting techniques
- Beginner-friendly crop choices

### Example Questions

Try asking:
- "How often should I water my tomatoes?"
- "What is the ideal soil pH for vegetables?"
- "How do I prevent common crop diseases?"
- "What nutrients does my crop need?"
- "Why is my plant wilting despite wet soil?"
- "How do I improve nitrogen in my soil?"
- "What temperature range is best for peppers?"

### Sidebar Information

**Current Crop Display:**
- Selected crop bed name
- Crop type
- Dimensions and area
- Quick link to change crop

**Real-Time Parameters:**
- Temperature (°C)
- Humidity (%)
- pH Level
- Nitrogen (mg/kg)
- Phosphorus (mg/kg)
- Potassium (mg/kg)

**Help Section:**
- List of available topics
- Quick reference guide

**Conversation Control:**
- Clear chat history button
- Message count tracker

### Data Persistence

- ✅ Chat history saved locally
- ✅ Conversation recovers on page reload
- ✅ Up to 100 messages stored
- ✅ Optional history clearing

### Future AI Integration

The chatbot is designed for easy AI service integration:

**To connect to OpenAI/GPT:**
```javascript
// Example integration point
async function getAIResponse(message) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer YOUR_API_KEY',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [{role: 'user', content: message}]
        })
    });
    return response.json();
}
```

**To connect to other AI services:**
- Replace `getResponses()` method with API call
- Use knowledge base as fallback
- Add system prompts for agricultural context
- Implement error handling and retry logic

### Privacy & Security

- All chat data stored locally in browser
- No data sent to external servers (current version)
- User can clear history anytime
- Sensitive information not logged

### Technical Implementation

**Knowledge Base Structure:**
- Organized by category (watering, soil, diseases, etc.)
- Keyword-based matching for relevant responses
- Fallback to general tips if no match found
- HTML-formatted responses for rich formatting

**Response Generation:**
- User message analyzed for keywords
- Relevant response fetched from knowledge base
- Real-time sensor data incorporated
- Conversation history maintained

### Troubleshooting

**Chatbot not responding:**
- Check browser console for errors (F12)
- Verify JavaScript is enabled
- Clear browser cache and reload

**Missing sensor data:**
- Ensure chatbot.html is loaded from main dashboard
- Check localStorage is enabled
- Verify current crop is selected

**Chat history not saving:**
- Check browser storage limit (usually 5-10MB)
- Clear old data if storage full
- Try different browser if issue persists

## Connecting to Your Microcontroller

### WebSocket Setup

Your microcontroller should send JSON data via WebSocket in this format:

```json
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
```

### Steps to Connect:

1. **Set up WebSocket server on your microcontroller** (Arduino, ESP32, etc.)
2. **Configure the connection URL:**
   - Enter your microcontroller's IP and port in the dashboard
   - Example: `ws://192.168.1.100:8080`
3. **Click the "Connect" button**
4. The status indicator will show green when connected

### Example Arduino/ESP32 WebSocket Server Code:

```cpp
#include <WebSocketsServer.h>

WebSocketsServer webSocket = WebSocketsServer(8080);

void setup() {
    webSocket.begin();
    webSocket.onEvent(webSocketEvent);
}

void webSocketEvent(uint8_t num, WStype_t type, uint8_t * payload, size_t length) {
    if (type == WStype_CONNECTED) {
        Serial.println("Client connected");
    }
}

void loop() {
    webSocket.loop();
    
    // Read sensors and send data
    float temp = readTemperature();
    float humidity = readHumidity();
    float ph = readPH();
    float rainfall = readRainfall();
    int n = readNitrogen();
    int p = readPhosphorus();
    int k = readPotassium();
    
    String json = "{\"temperature\":" + String(temp) + 
                  ",\"humidity\":" + String(humidity) + 
                  ",\"ph\":" + String(ph) + 
                  ",\"rainfall\":" + String(rainfall) + 
                  ",\"npk\":{\"n\":" + String(n) + 
                  ",\"p\":" + String(p) + 
                  ",\"k\":" + String(k) + "}}";
    
    webSocket.broadcastTXT(json);
    delay(2000); // Send data every 2 seconds
}
```

## Testing with Mock Data

The dashboard automatically generates realistic mock data for testing purposes. This allows you to:
- Test the UI without connected hardware
- Verify the interface works correctly
- Test on different devices and browsers

Simply open the page, and mock data will start appearing automatically. When you connect to a real microcontroller, the mock data stops.

## Customization

### Adjust Sensor Ranges

Edit `script.js` in the `updateProgressBar()` calls to change the expected ranges:

```javascript
// Change temperature range from 0-50°C
this.updateProgressBar('temp-progress', temp, 0, 50);
```

### Modify Colors

Edit `style.css` for color customization:

```css
:root {
    --primary-color: #667eea;
    --secondary-color: #764ba2;
    /* ...more colors... */
}
```

### Update Data Logging Limit

In `script.js`:

```javascript
this.maxDataPoints = 50; // Change this value
```

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Modern mobile browsers

## Troubleshooting

### WebSocket Connection Issues

1. **"Disconnected" status:**
   - Verify microcontroller IP address
   - Check firewall settings
   - Ensure WebSocket server is running on microcontroller

2. **Data not updating:**
   - Check browser console for errors (F12)
   - Verify JSON format from microcontroller matches expected format
   - Check network connection

3. **CORS/Security errors:**
   - Use a proper domain (not localhost for production)
   - Add appropriate CORS headers on server side

### Display Issues

1. **Cards not showing properly:**
   - Clear browser cache (Ctrl+Shift+Delete)
   - Try a different browser
   - Check CSS file is loading (F12 → Network tab)

## Performance Notes

- Dashboard updates every 2 seconds by default
- Stores last 50 data points
- Optimized for modern browsers
- Smooth animations use GPU acceleration

## API Reference

### Data Update Event

The dashboard automatically updates when new data arrives:

```javascript
// Sensor data structure
{
    temperature: number,    // °C
    humidity: number,       // %
    ph: number,            // 0-14 scale
    rainfall: number,      // mm
    npk: {
        n: number,         // mg/kg
        p: number,         // mg/kg
        k: number          // mg/kg
    }
}
```

## License

Free to use and modify for personal and commercial projects.

## Support

For issues or questions:
1. Check the browser console (F12) for error messages
2. Verify your microcontroller is sending correct JSON
3. Test with mock data first to isolate issues
4. Ensure WebSocket connection URL is correct

---

Built for modern agriculture monitoring and IoT applications.
