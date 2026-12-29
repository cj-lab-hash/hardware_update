import { useMemo, useState } from "react";
import { parseHardwareExcel } from "./utils/excelParser";
import "./App.css";
import HardwareUpdatePreview from "./components/HardwareUpdatePreview";

function App() {
  const [hardware, setHardware] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState("selection");

  async function handleImport(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setLoading(true);
    setError("");

    try {
      const data = await parseHardwareExcel(file);

      setHardware(data);
      setFileName(file.name);
      setSearch("");
      setTypeFilter("ALL");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  }

  const hardwareTypes = useMemo(() => {
    return [
      "ALL",
      ...new Set(
        hardware
          .map((item) => item.hardwareType)
          .filter(Boolean)
      ),
    ];
  }, [hardware]);

  const filteredHardware = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return hardware.filter((item) => {
      const matchesSearch =
        item.barcode.toLowerCase().includes(keyword) ||
        item.name.toLowerCase().includes(keyword);

      const matchesType =
        typeFilter === "ALL" ||
        item.hardwareType === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [hardware, search, typeFilter]);

  const selectedHardware = hardware.filter(
    (item) => item.selected
  );

  const allVisibleSelected =
    filteredHardware.length > 0 &&
    filteredHardware.every((item) => item.selected);

  function toggleHardware(id) {
    setHardware((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, selected: !item.selected }
          : item
      )
    );
  }

  function toggleAllVisible() {
    const ids = new Set(
      filteredHardware.map((item) => item.id)
    );

    setHardware((previous) =>
      previous.map((item) =>
        ids.has(item.id)
          ? { ...item, selected: !allVisibleSelected }
          : item
      )
    );
  }

  function clearSelection() {
    setHardware((previous) =>
      previous.map((item) => ({
        ...item,
        selected: false,
      }))
    );
  }
if (currentPage === "preview") {
  return (
    <HardwareUpdatePreview
      selectedHardware={selectedHardware}
      onBack={() => setCurrentPage("selection")}
    />
  );
}
  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Hardware Update</h1>
          <p>Hardware Control Management</p>
        </div>

        <span className="version">Version 1.0</span>
      </header>

      <main className="container">
        <section className="panel">
          <div className="section-title">
            <h2>Hardware Database</h2>
            <span>Excel Import</span>
          </div>

          <div className="import-area">
            <label className="upload-button">
              Import Excel
              <input
                type="file"
                accept=".xls,.xlsx,.xlsm"
                onChange={handleImport}
                hidden
              />
            </label>

            <span className="filename">
              {loading
                ? "Importing..."
                : fileName || "No file selected"}
            </span>
          </div>

          {error && (
            <div className="error">{error}</div>
          )}
        </section>

        <section className="stats">
          <div className="stat-card">
            <span>Total Hardware</span>
            <strong>{hardware.length}</strong>
          </div>

          <div className="stat-card">
            <span>Displayed Records</span>
            <strong>{filteredHardware.length}</strong>
          </div>

          <div className="stat-card selected-stat">
            <span>Selected Hardware</span>
            <strong>{selectedHardware.length}</strong>
          </div>
        </section>

        <section className="panel">
          <div className="section-title">
            <h2>Hardware Selection</h2>
            <span>Select hardware to update</span>
          </div>

          <div className="toolbar">
            <input
              type="text"
              placeholder="Search barcode or hardware name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value)
              }
            >
              {hardwareTypes.map((type) => (
                <option key={type} value={type}>
                  {type === "ALL"
                    ? "All Hardware Types"
                    : type}
                </option>
              ))}
            </select>

            <button
              className="secondary-button"
              onClick={clearSelection}
              disabled={selectedHardware.length === 0}
            >
              Clear Selection
            </button>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleAllVisible}
                      disabled={
                        filteredHardware.length === 0
                      }
                      aria-label="Select all displayed hardware"
                    />
                  </th>
                  <th>Barcode</th>
                  <th>Hardware Name</th>
                  <th>Hardware Type</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Operator</th>
                </tr>
              </thead>

              <tbody>
                {filteredHardware.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty">
                      {hardware.length === 0
                        ? "Import an Excel file to begin."
                        : "No matching hardware found."}
                    </td>
                  </tr>
                ) : (
                  filteredHardware.map((item) => (
                    <tr
                      key={item.id}
                      className={
                        item.selected ? "selected-row" : ""
                      }
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={() =>
                            toggleHardware(item.id)
                          }
                          aria-label={`Select ${item.barcode}`}
                        />
                      </td>

                      <td>{item.barcode}</td>
                      <td>{item.name}</td>
                      <td>{item.hardwareType}</td>
                      <td>{item.location}</td>
                      <td>{item.status}</td>
                      <td>{item.operator}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="section-title">
            <h2>Selected Hardware</h2>
            <span>
              {selectedHardware.length} selected
            </span>
          </div>

          {selectedHardware.length === 0 ? (
            <p className="empty-message">
              No hardware selected.
            </p>
          ) : (
            <div className="selected-list">
              {selectedHardware.map((item) => (
                <div className="selected-item" key={item.id}>
                  <div>
                    <strong>{item.barcode}</strong>
                    <span>{item.name}</span>
                  </div>

                  <button
                    className="remove-button"
                    onClick={() =>
                      toggleHardware(item.id)
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="actions">
            <button
              className="primary-button"
              disabled={selectedHardware.length === 0}
              onClick={() => setCurrentPage("preview")}
            >
              Generate Hardware Update
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;