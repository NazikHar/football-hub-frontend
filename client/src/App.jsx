import { StadiumWeather } from "./components/StadiumWeather";
import "./App.css";

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="brand-title">FOOTBALL HUB • React</span>
      </header>
      <main className="app-main">
        <StadiumWeather />
      </main>
    </div>
  );
}

export default App;