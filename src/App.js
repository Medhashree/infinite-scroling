import "./App.css";
import WindowInfiniteScrolling from "./components/WindowInfiniteScrolling";
import IntersectionObserverScrolling from "./components/IntersectionObserverScrolling";

function App() {
  return <div className="App">
    {/* <WindowInfiniteScrolling /> */}
    <IntersectionObserverScrolling />
  </div>;
}

export default App;
