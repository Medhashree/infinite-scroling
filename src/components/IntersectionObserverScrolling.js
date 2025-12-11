import { useState, useEffect, useRef, useCallback } from "react";

function IntersectionObserverScrolling() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [result, setResult] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const fetchData = async () => {
    setLoading(true);

    const query =
      !input.trim() ||
      input.trim().toLowerCase() === "the" ||
      input.trim().length < 3
        ? "book"
        : input.trim();

    let data = await fetch(
      `http://openlibrary.org/search.json?q=${query}&page=${page}`
    );

    if (!data.ok) {
      throw new Error(`HTTP Error! ${data.status}`);
    }

    let json = await data.json();
    setResult((prev) => {
      return [...new Set([...prev, ...json?.docs?.map((b) => b.title)])];
    });
    setLoading(false);
    setHasMore(json?.docs.length > 0);
  };

  useEffect(() => {
    setResult([]);
    setPage(1);
  }, [input]);

  useEffect(() => {
    setLoading(true);
    let timer = setTimeout(fetchData, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [input, page]);

  const observer = useRef(); // This stores the same IntersectionObserver instance across renders.

  //   But it cannot be a normal useRef, because the last item changes every render.
  // Instead, we use a callback ref.
  // React calls this function automatically whenever:

  // The element is mounted

  // The element is removed

  // The element changes (like when the last book becomes different)

  // That is why we use a function instead of a static ref.
  const lastBookRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prev) => prev + 1);
        }
      });

      //     node is either

      // the DOM element (when mounted)

      // or null (when unmounted)
      // We only want to attach the observer when we have a real DOM element.

      // When the last element is removed from DOM, React will call:
      // lastBookElementRef(null)
      // We do not want to run:
      // observer.current.observe(null)
      if (node) observer.current.observe(node);
    },
    [loading, hasMore]
  );
  //   This callback is passed to ref={lastBookElementRef}.

  // If the function reference changes every render, React thinks:

  // “This is a new ref. I should call the old one with null and the new one with the node.”

  // That causes:

  // Observer disconnect → reconnect → reset

  // Unnecessary observer instances

  // Using useCallback ensures we keep the same function reference unless needed.

  return (
    <div className="App">
      <h1>Multi-Select Dropdown</h1>

      <div className="dropdown-container">
        <div className="dropdown-box" onClick={() => setOpen(!open)}>
          <div className="selected-chips-wrapper">
            {selectedOptions.length === 0 ? (
              <span>Select...</span>
            ) : (
              selectedOptions.map((o, i) => (
                <div key={i} className="selected-chips">
                  {o}
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOptions((prev) =>
                        prev.filter((opt) => opt !== o)
                      );
                    }}
                  >
                    ✘
                  </span>
                </div>
              ))
            )}
          </div>

          {/* ▼ icon that rotates */}
          <span className={`dropdown-icon ${open ? "rotate" : ""}`}>▼</span>
        </div>

        {open && (
          <div className="dropdown-menu">
            <div className="dropdown-options">
              {/* Search */}
              <div>
                <input
                  type="text"
                  className="search-data"
                  placeholder="Search..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
              </div>

              {/* Buttons */}
              <div className="button-container">
                <button
                  onClick={() =>
                    setSelectedOptions((prev) => [
                      ...prev,
                      ...result.map((r) => r.name),
                    ])
                  }
                >
                  Select All
                </button>
                <button onClick={() => setSelectedOptions([])}>
                  Clear All
                </button>
              </div>

              {/* Results */}
              <div className="result-container">
                {result.length === 0 && !loading ? (
                  <div className="dropdown-options">No options available </div>
                ) : (
                  result.map((r, i) => {
                    if (result.length === i + 1) {
                      return (
                        <div key={r} ref={lastBookRef} className="res">
                          <input
                            type="checkbox"
                            id={r}
                            value={r}
                            checked={selectedOptions.includes(r)}
                            onChange={(e) => {
                              let val = e.target.value;
                              let checked = e.target.checked;

                              setSelectedOptions((prev) =>
                                checked
                                  ? [...prev, val]
                                  : prev.filter((v) => v !== val)
                              );
                            }}
                          />
                          <label htmlFor={r}>{r}</label>
                        </div>
                      );
                    } else {
                      return (
                        <div key={r} className="res">
                          <input
                            type="checkbox"
                            id={r}
                            value={r}
                            checked={selectedOptions.includes(r)}
                            onChange={(e) => {
                              let val = e.target.value;
                              let checked = e.target.checked;

                              setSelectedOptions((prev) =>
                                checked
                                  ? [...prev, val]
                                  : prev.filter((v) => v !== val)
                              );
                            }}
                          />
                          <label htmlFor={r}>{r}</label>
                        </div>
                      );
                    }
                  })
                )}
                {loading && <div>Loading...</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default IntersectionObserverScrolling;
