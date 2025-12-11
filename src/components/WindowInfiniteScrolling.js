import { useState, useEffect, useRef } from "react";

function WindowInfiniteScrolling() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [result, setResult] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const searchDropdownRef = useRef(null);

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

  const handleScroll = () => {
    let el = searchDropdownRef.current;

    if(!el) return;

    // if (
    //     window.innerHeight + document.documentElement.scrollTop + 1 >=
    //     document.documentElement.scrollHeight
    //   )

    if(el.scrollTop + el.clientHeight + 1 >= el.scrollHeight){
      if(!hasMore) return;
      setPage(prev => prev + 1);
    }
  }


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
              <div ref={searchDropdownRef} className="result-container" onScroll={handleScroll}>
                {(result.length === 0 && !loading) ? (
                  <div className="dropdown-options">No options available </div>
                ) :  (
                  result.map((r) => (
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
                  ))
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

export default WindowInfiniteScrolling;
