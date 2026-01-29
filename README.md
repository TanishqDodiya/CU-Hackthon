# COD Risk Decision Engine Frontend

A clean, minimal frontend for a Cash on Delivery (COD) Risk Decision Engine with three-role authentication and navigation, representing an operational workflow where COD risk is evaluated after delivery, ledger reconciliation, and policy decisions.

## Features

### 🔐 Common Login Interface
- Single login page for all users
- User ID/Email input field
- Role selector dropdown (Delivery Partner / Warehouse Manager / Company Manager)
- Mock authentication (no real backend required)
- Automatic redirection based on selected role

### 🚚 Delivery Partner Dashboard (Read-Only)
- **Status Section**: COD Status and Current Permission Level (ALLOWED/LIMITED/BLOCKED)
- **COD Limits**: Daily COD Limit with clear explanation
- **Exposure Information**: Current Exposure and Pending Collections
- **Explanation Section**: System-generated reason and Last Deposit Time
- **Footer Note**: Real-time performance metrics disclaimer
- Clean, non-technical interface with no risk scores or trends

### 🏭 Warehouse Manager Dashboard (Operational Focus)
- **Summary Cards**: Pending cash across agents, Total agents, Active COD agents
- **Agent Overview Table**: Agent ID/Name, COD Status, Exposure Amount, Amount Deposited
- **Recent Deposit Activity**: Timeline of recent agent deposits
- **COD Enforcement Status**: Count of agents by COD status
- **Agent Detail Modal**: Detailed operational information
- **No Risk Scores/Trends**: Intentionally removed from warehouse view

### 🏢 Company Manager Dashboard (Full Visibility)
- **System Metrics Cards**: Total COD Exposure, High-Risk Agents, Total Pending Cash, Areas Under Restriction
- **Agent Risk Overview Table**: Complete risk information including scores and trends
- **Area/Pincode Risk View**: Geographic risk assessment with color coding
- **Simulation Controls**: "Simulate Late Deposit" and "Simulate Increased Area Risk" buttons
- **Complete System Visibility**: All available information and decision justification

## Role-Based Information Architecture

### 📊 **Information Visibility by Role:**

| Information Type | Delivery Partner | Warehouse Manager | Company Manager |
|------------------|------------------|-------------------|-----------------|
| COD Status & Limits | ✅ | ✅ | ✅ |
| Exposure Amounts | ✅ | ✅ | ✅ |
| Risk Scores | ❌ | ❌ | ✅ |
| Risk Trends | ❌ | ❌ | ✅ |
| Deposit History | ✅ | ✅ | ✅ |
| Area Risk Analysis | ❌ | ❌ | ✅ |
| Simulation Controls | ❌ | ❌ | ✅ |

## Navigation & Security

### 🔒 Role-Based Access Control
- Users can only access their assigned dashboard
- Protected routes prevent unauthorized access
- Automatic logout and redirect to login screen
- Session management using localStorage

### 🧭 Navigation Flow
1. User opens application → Login screen
2. User enters credentials and selects role → Click Login
3. System redirects based on role:
   - **Delivery Partner** → `/delivery-dashboard`
   - **Warehouse Manager** → `/warehouse-dashboard`
   - **Company Manager** → `/company-dashboard`
4. User interacts only with their assigned panel
5. Logout returns to login screen

## Design Principles

- **Operational Workflow Focus**: Represents post-delivery risk evaluation
- **Role-Appropriate Information**: Each role sees only relevant data
- **Clean Layout**: Readable fonts, neutral colors, minimal styling
- **No Heavy Animations**: Focus on clarity and fast understanding
- **Clickable UI Elements**: All buttons provide visible feedback
- **Backend-Driven Logic**: Frontend only displays data, no business logic

## Technology Stack

- **React 18**: Modern React with functional components and hooks
- **React Router DOM**: Client-side routing and navigation
- **Vanilla CSS**: Clean, lightweight styling without external dependencies
- **Mock API Service**: Simulated backend responses for demo purposes
- **localStorage**: Session management for user authentication

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Open Browser**
   Navigate to `http://localhost:3000`

4. **Login & Test Roles**
   - Enter any User ID (e.g., "demo@example.com")
   - Test each role to see different information levels:
     - **Delivery Partner**: Simple COD status and limits
     - **Warehouse Manager**: Operational deposit tracking
     - **Company Manager**: Complete risk analysis and simulations

## Project Structure

```
src/
├── components/
│   ├── LoginPage.js                 # Common login interface
│   ├── ProtectedRoute.js            # Route protection component
│   ├── DashboardHeader.js           # Common dashboard header
│   ├── DeliveryAgentDashboard.js    # Delivery partner view
│   ├── WarehouseManagerDashboard.js # Warehouse manager view
│   ├── CompanyManagerDashboard.js   # Company manager view
│   └── AgentDetailModal.js          # Agent details popup
├── pages/
│   ├── DeliveryDashboardPage.js     # Delivery partner page wrapper
│   ├── WarehouseDashboardPage.js    # Warehouse manager page wrapper
│   └── CompanyDashboardPage.js      # Company manager page wrapper
├── services/
│   └── mockApi.js                   # Simulated API responses
├── App.js                           # Main application with routing
├── index.js                         # React entry point
└── index.css                        # Global styles
```

## Key Components

### LoginPage
- Clean, professional login form with gradient background
- Three-role selection dropdown
- Form validation and automatic redirection

### Role-Specific Dashboards
- **DeliveryAgentDashboard**: Card-based layout with status, limits, exposure, and explanations
- **WarehouseManagerDashboard**: Table-focused operational view without risk analytics
- **CompanyManagerDashboard**: Complete system visibility with simulation controls

### ProtectedRoute
- Route-level authentication and role-based access control
- Automatic redirects for unauthorized access

## Mock Data & Simulations

### Realistic Demo Data
- Multiple agents with varying COD statuses and exposure levels
- Recent deposit activity and enforcement statistics
- Geographic area risk assessments
- Performance metrics and operational indicators

### Simulation Features (Company Manager Only)
- **"Simulate Late Deposit"**: Updates risk scores, COD limits, and exposure calculations
- **"Simulate Increased Area Risk"**: Modifies geographic risk levels and policies
- Real-time data refresh demonstrating system responsiveness

## Demo Workflow

### 🎯 **Recommended Demo Sequence:**

1. **Start with Login**: Show professional, role-based entry point
2. **Delivery Partner View**: Demonstrate simple, clear operational guidance
3. **Warehouse Manager View**: Show operational focus without risk complexity
4. **Company Manager View**: Display complete system visibility and control
5. **Simulations**: Run both simulation types to show real-time updates
6. **Security Demo**: Try accessing wrong dashboards to show protection

### 🔍 **Key Demo Points:**
- **Information Hierarchy**: How visibility increases by role level
- **Operational Focus**: Post-delivery risk evaluation workflow
- **Real-time Updates**: Simulation impacts across all metrics
- **Clean UI**: Fast understanding within 5-10 seconds per screen

## Customization

### Adding New Roles
1. Update role options in `LoginPage.js`
2. Add new protected routes in `App.js`
3. Create corresponding dashboard components
4. Update `ProtectedRoute.js` for new role validation

### API Integration
Replace mock API calls in `mockApi.js` with actual backend endpoints maintaining the same data structure.

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Performance

- Lightweight bundle size optimized for demo presentations
- Fast loading times with minimal dependencies
- Client-side routing for instant navigation
- Efficient state management for real-time updates

The application perfectly demonstrates an operational COD risk system where decisions are enforced after delivery and ledger reconciliation, with appropriate information visibility for each organizational role.

test change
