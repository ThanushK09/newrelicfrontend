import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Dashboard from './components/Dashboard'
import LogsViewer from './components/LogsViewer'
import Documentation from './components/Documentation'
import ErrorBoundary from './components/ErrorBoundary'
import useNewRelicTracking from './hooks/useNewRelicTracking'
import NewRelicTab from './components/NewRelicTab'

function App() {
  const [count, setCount] = useState(0)
  const { trackClick } = useNewRelicTracking()

  const handleCountClick = () => {
    setCount((count) => count + 1)

    // Should return true
console.log('Agent available:', !!window.newrelic);

logEvent('DashboardLoaded', { 
    page: 'dashboard', 
    timestamp: new Date().toISOString() 
  });
// Should log an event
window.newrelic.addPageAction('TestEvent', {message: 'Testing setup'});
    // Track the button click in New Relic
    trackClick('counter-button', { currentCount: count })
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="app-container">
          <header className="app-header">
            <div className="logo-container">
              <a href="https://vitejs.dev" target="_blank" onClick={() => trackClick('vite-logo')}>
                <img src={viteLogo} className="logo" alt="Vite logo" />
              </a>
              <a href="https://react.dev" target="_blank" onClick={() => trackClick('react-logo')}>
                <img src={reactLogo} className="logo react" alt="React logo" />
              </a>
            </div>
            <h1>New Relic Dashboard</h1>
            <nav className="main-nav">
              <Link to="/" onClick={() => trackClick('nav-home')}>Home</Link>
              <Link to="/dashboard" onClick={() => trackClick('nav-dashboard')}>Dashboard</Link>
              <Link to="/logs" onClick={() => trackClick('nav-logs')}>Logs</Link>
              <Link to="/docs" onClick={() => trackClick('nav-docs')}>Documentation</Link>
                <Link to="/relic" onClick={() => trackClick('nav-relic')}>NewRelic</Link>
            </nav>
          </header>

          <main className="app-content">
            <Routes>
              <Route path="/" element={
                <div className="home-content">
                  <h2>Welcome to New Relic Integration Demo</h2>
                  <div className="card">
                    <button onClick={handleCountClick}>
                      count is {count}
                    </button>
                    <p>
                      This demo shows how to integrate New Relic monitoring with a React application.
                      Navigate to the Dashboard and Logs pages to see the integration in action.
                    </p>
                  </div>
                  <p className="read-the-docs">
                    All user interactions are being tracked and sent to New Relic for analysis.
                  </p>
                </div>
              } />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/logs" element={<LogsViewer />} />
              <Route path="/docs" element={<Documentation />} />
              <Route path="/relic" element={<NewRelicTab />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ErrorBoundary>
  )
}

export default App
