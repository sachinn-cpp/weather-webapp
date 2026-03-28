# Weather App 🌤️

A modern, feature-rich weather application built with React and Vite, featuring smart locality search and a beautiful user interface.

## ✨ Features

### 🌍 Smart Location Search
- **200+ Indian Cities & Localities** including major cities and small towns
- **4-Step Fallback System**: Locality → Locality+State → Locality+Country → Detailed Mapping
- **Jamshedpur Areas**: Sonari, Adityapur, Kadma, Bistupur, Sidhgora, Baridih, Govindpur, Telco, Jugsalai, Sundarnagar, Jadugoda
- **Real Weather Data** for small towns when available
- **Graceful Fallback** to parent cities when needed

### 🎨 Modern UI/UX
- **Glassmorphism Design** with animated gradients
- **Smooth Animations** and micro-interactions
- **Responsive Layout** for all devices
- **Dynamic Backgrounds** based on weather conditions
- **Fullscreen Support** for Windows and macOS
- **Beautiful Typography** with gradient text effects

### 🌤️ Weather Features
- **Current Weather** with detailed information
- **5-Day Forecast** with smooth sliding navigation
- **Auto-Location Detection** with smart fallbacks
- **Real-time Updates** with auto-refresh option
- **Weather Icons** with floating animations
- **Interactive Elements** with hover states

## 🚀 Getting Started

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## 📁 Project Structure

```
weather-app/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── Weather.jsx      # Main weather component
│   │   └── Weather.css      # Enhanced UI styles
│   ├── App.jsx               # App root component
│   ├── index.css             # Global styles
│   └── main.jsx              # Application entry point
├── package.json
└── README.md
```

## 🌟 Supported Locations

### Major Indian Cities
Mumbai, Delhi, Bangalore, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad, Jaipur, Lucknow

### Jamshedpur Localities
Sonari, Adityapur, Kadma, Bistupur, Sidhgora, Baridih, Govindpur, Telco, Jugsalai, Sundarnagar, Jadugoda

### Major City Areas
- **Mumbai**: Bandra, Andheri, Dadar, Juhu, Goregaon, Powai
- **Delhi**: Connaught Place, Lajpat Nagar, Karol Bagh
- **Bangalore**: Indiranagar, Koramangala, Whitefield
- **And many more...**

## 🔧 Configuration

### API Setup
Update the API key in `Weather.jsx`:
```javascript
const API_KEY = 'your-api-key-here'
```

## 📱 Responsive Design

The app works seamlessly on:
- **Desktop** (1920px+)
- **Laptop** (1200px+)  
- **Tablet** (768px+)
- **Mobile** (480px+)

## 🌈 Dynamic Backgrounds

Background changes based on weather conditions:
- **Clear Sky**: Blue gradients
- **Clouds**: Gray gradients
- **Rain**: Dark blue gradients
- **Snow**: Light gray gradients
- **Thunderstorm**: Dark purple gradients

---

**Built with ❤️ using React, Vite, and OpenWeatherMap API**
