# Road Safety Intelligence Dashboard

A professional, AI-powered road safety analytics and risk assessment platform built for government authorities. This dashboard provides real-time monitoring, predictive analytics, and actionable insights to reduce road accidents and improve traffic safety.

## Features

### 🗺️ Live Risk Map
- Real-time visualization of high-risk areas across the city
- Interactive heat map overlay showing risk density
- Clickable location pins with detailed risk metrics
- Risk severity indicators (Critical, High, Medium, Low)

### 📊 Analytics Dashboard
- **Accident Trend Analysis**: Line charts tracking incidents over time
- **Severity Distribution**: Pie chart showing risk level breakdown
- **Weather Impact Assessment**: Bar charts analyzing weather-related risk increases
- **Junction Risk Analysis**: Scatter plots identifying dangerous intersections
- **Density Clusters**: Ranking high-risk areas by concentration

### ⚡ Infrastructure Analyzer
- Interactive infrastructure parameter adjustment
- Real-time risk score calculation based on:
  - Lighting conditions
  - Road surface condition
  - Junction complexity
  - Speed limit appropriateness
  - Environmental visibility
- Detailed risk breakdown visualization
- AI-powered recommendations for improvements

### 🧠 AI Insights Panel
- Machine learning-powered risk predictions with confidence scores
- Multi-factor analysis explaining why areas are risky
- Actionable recommendations for immediate intervention
- Correlation analysis showing weather-risk relationships
- Downloadable detailed reports and action plans

## Technology Stack

- **Framework**: Next.js 16 with React 19
- **Styling**: Tailwind CSS v4 with OKLch color system
- **Charts**: Recharts for interactive data visualizations
- **UI Components**: shadcn/ui + Radix UI
- **Icons**: Lucide React
- **Animations**: CSS3 with smooth transitions

## Getting Started

### Installation

1. **Clone or Download the Project**
   ```bash
   git clone <repo-url>
   cd road-safety-dashboard
   ```

2. **Install Dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

4. **Open in Browser**
   Navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
app/
├── page.tsx (home redirect)
├── layout.tsx (root layout with metadata)
├── globals.css (global styles and design tokens)
└── dashboard/
    ├── page.tsx (Live Risk Map)
    ├── analytics/page.tsx (Analytics Dashboard)
    ├── analyzer/page.tsx (Infrastructure Analyzer)
    └── insights/page.tsx (AI Insights)

components/
├── layout/
│   ├── MainNav.tsx (navigation bar)
│   ├── DistrictSelector.tsx (district filter)
│   └── RiskThresholdSlider.tsx (risk threshold control)
├── dashboard/
│   ├── LiveRiskMap.tsx
│   ├── MapContainer.tsx (SVG map visualization)
│   ├── RiskScoreCard.tsx (location risk card)
│   ├── SeverityGauge.tsx (circular gauge)
│   └── RiskPin.tsx (map pins)
├── analytics/
│   ├── AccidentTrendChart.tsx
│   ├── SeverityDistributionChart.tsx
│   ├── WeatherImpactChart.tsx
│   ├── JunctionRiskChart.tsx
│   └── ClusterDensityPanel.tsx
├── analyzer/
│   ├── InfrastructureInputPanel.tsx
│   ├── RiskBreakdownViz.tsx
│   └── AIRecommendations.tsx
├── insights/
│   ├── ExplanationCard.tsx
│   ├── ActionsSection.tsx
│   └── ReportDownloader.tsx
└── shared/
    ├── RiskCard.tsx (reusable risk component)
    ├── DataCard.tsx (metric card)
    └── LoadingSpinner.tsx

lib/
├── types.ts (TypeScript type definitions)
├── mockData.ts (sample data for development)
└── utils.ts (utility functions)
```

## Design System

### Color Palette

The dashboard uses a dark theme with risk-based color coding:

- **Critical Risk**: Red (#EF4444)
- **High Risk**: Orange (#F97316)
- **Medium Risk**: Yellow (#FBBF24)
- **Low Risk**: Green (#22C55E)
- **Background**: Slate-950 (#030712)
- **Glass Panels**: White with 5-10% opacity

### Typography

- **Headings**: Geist (default)
- **Body**: Geist (default)
- **Line Height**: 1.4-1.6 for readability

### Components

- **Glass Panels**: Backdrop blur with semi-transparent borders
- **Glow Effects**: Dynamic box-shadows based on risk severity
- **Animations**: Smooth transitions (300-500ms)
- **Hover States**: Subtle opacity and scale changes

## Data Structure

### Mock Data

All data in this project is mock/sample data for demonstration. In production, you would:

1. Replace mock data with API calls
2. Connect to a real database
3. Implement real-time data streaming for live updates
4. Integrate with traffic monitoring systems

### Key Data Types

```typescript
Location: {
  id: string
  lat: number
  lng: number
  name: string
  metrics: RiskMetrics
  accidents: number
  description: string
  lastUpdated: string
}

RiskMetrics: {
  score: number (0-100)
  severity: 'critical' | 'high' | 'medium' | 'low'
  mlProbability: number (0-100)
  infrastructureBreakdown: InfrastructureMetrics
  trendDirection: 'up' | 'down' | 'stable'
}
```

## Navigation

### Main Screens

| Screen | URL | Description |
|--------|-----|-------------|
| Live Risk Map | `/dashboard` | Real-time risk visualization and location details |
| Analytics | `/dashboard/analytics` | Trend analysis and statistical insights |
| Analyzer | `/dashboard/analyzer` | Infrastructure parameter analysis |
| AI Insights | `/dashboard/insights` | ML-powered predictions and recommendations |

## Features Highlights

### Real-Time Updates
- Last update timestamps on all cards
- Automatic data refresh capability
- Live risk score monitoring

### Interactivity
- Click locations on map to view details
- Sort risk areas by different metrics
- Adjust infrastructure parameters for scenario analysis
- Track action completion in insights

### Accessibility
- Semantic HTML structure
- ARIA labels for screen readers
- Keyboard navigation support
- High contrast colors for visibility

### Responsiveness
- Desktop-optimized layout
- Mobile-friendly navigation
- Adaptive grid layouts
- Touch-friendly buttons

## Customization

### Changing Colors

Edit `app/globals.css` to modify the color scheme:

```css
.dark {
  --risk-critical: oklch(...);
  --risk-high: oklch(...);
  --risk-medium: oklch(...);
  --risk-low: oklch(...);
}
```

### Adding New Locations

Edit `lib/mockData.ts` and add to the `mockLocations` array with proper `Location` type.

### Modifying Metrics

Update the `DataCard` and `RiskCard` components in `components/shared/` to display different metrics.

## Performance Optimizations

- Client-side filtering and sorting
- Memoized chart components
- Lazy loading for heavy visualizations
- CSS animations instead of JavaScript transitions

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari 14+, Chrome Mobile)

## Troubleshooting

### Charts Not Displaying
- Ensure Recharts is installed: `npm list recharts`
- Check browser console for errors
- Clear browser cache

### Styling Issues
- Verify Tailwind CSS is properly imported in `globals.css`
- Check that `dark` class is applied to HTML element
- Ensure custom CSS variables are defined in globals.css

### Navigation Not Working
- Verify Next.js routing is working with `npm run dev`
- Check browser console for routing errors
- Ensure all page.tsx files exist in correct directories

## Future Enhancements

- [ ] Real API integration
- [ ] User authentication and authorization
- [ ] Custom report generation with PDF export
- [ ] Real-time notifications and alerts
- [ ] Mobile app version
- [ ] Advanced ML model integration
- [ ] Data export to CSV/Excel
- [ ] Email notifications for critical alerts
- [ ] User activity logging
- [ ] Dark/Light theme toggle

## License

This project is created for demonstration purposes.

## Support

For issues or questions, refer to the component documentation in the code comments or create an issue in the repository.

---

**Built with ❤️ for safer roads**
