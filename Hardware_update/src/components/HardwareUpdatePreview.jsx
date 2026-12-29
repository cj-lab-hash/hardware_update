import { useState } from "react";
import "./HardwareUpdatePreview.css";

const socketSections = new Set([3, 6]);

export default function HardwareUpdatePreview({
  selectedHardware,
  onBack,
}) {
  const [records, setRecords] = useState(() =>
    selectedHardware.map((item) => ({
      ...item,
      operatorId: "",
      transferLocation: "",
      handlerId: "",
      cycleCount: "",
    }))
  );

  function updateField(index, field, value) {
    setRecords((previous) =>
      previous.map((item, i) =>
        i === index
          ? { ...item, value }
          : item
      )
    );
  }

  function handlePrint() {
    window.print();
  }

  async function prepareEmail() {
  const recipient = "mpocfthardwarecontrol@analog.com";

  const subject = `HARDWARE UPDATE - ${
    new Date().toLocaleDateString("en-CA")
  }`;

  const emailBody = `
    <div style="font-family:Arial,sans-serif;font-size:13px;color:#222;">

      <p>Hi HWC,</p>

      <p>Please help update below hardware.</p>

      <table
        cellpadding="0"
        cellspacing="0"
        style="
          border-collapse:collapse;
          width:750px;
          max-width:100%;
          font-family:Arial,sans-serif;
          font-size:12px;
        "
      >

        ${records.map((item, index) => {

          const cellStyle = `
            border:1px solid #777;
            padding:8px;
          `;

          const labelStyle = `
            ${cellStyle}
            background-color:#f1f5f9;
            font-weight:bold;
            width:180px;
          `;

          const valueStyle = `
            ${cellStyle}
            width:400px;
          `;

          const escapeHtml = (value) =>
            String(value ?? "")
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#39;");

          const row = (label, value) => `
            <tr>
              <td style="${labelStyle}">
                ${escapeHtml(label)}
              </td>

              <td style="${valueStyle}">
                ${escapeHtml(value)}
              </td>
            </tr>
          `;

          return `
            <tr>
              <td
                colspan="2"
                style="
                  background-color:#dbeafe;
                  border:1px solid #777;
                  padding:10px;
                  font-weight:bold;
                  font-size:13px;
                "
              >
                HARDWARE ${index + 1}
              </td>
            </tr>

            <tr>
              <td
                colspan="2"
                style="
                  background-color:#e2e8f0;
                  border:1px solid #777;
                  padding:8px;
                  font-weight:bold;
                "
              >
                HARDWARE
              </td>
            </tr>

            ${row("Name", item.name)}
            ${row("Barcode", item.barcode)}
            ${row("Hardware Type", item.hardwareType)}
            ${row("Location", item.location)}
            ${row("Status", item.status)}

            <tr>
              <td
                colspan="2"
                style="
                  background-color:#d1fae5;
                  border:1px solid #777;
                  padding:8px;
                  font-weight:bold;
                "
              >
                TRANSFER TO
              </td>
            </tr>

            ${row("Operator ID No.", item.operatorId)}
            ${row("Location", item.transferLocation)}

            ${
              item.handlerId || item.cycleCount
                ? `
                  ${row("Handler ID", item.handlerId)}
                  ${row("Cycle Count", item.cycleCount)}
                `
                : ""
            }

            <tr>
              <td
                colspan="2"
                style="
                  height:18px;
                  border:none;
                  background:white;
                "
              ></td>
            </tr>
          `;
        }).join("")}

      </table>

    </div>
  `;

  try {
    // Create both HTML and plain-text clipboard formats
    const htmlBlob = new Blob(
      [emailBody],
      { type: "text/html" }
    );

    const plainText = records.map((item) => `
Name: ${item.name}
Barcode: ${item.barcode}
Hardware Type: ${item.hardwareType}
Location: ${item.location}
Status: ${item.status}
Operator ID No.: ${item.operatorId}
Transfer Location: ${item.transferLocation}
Handler ID: ${item.handlerId}
Cycle Count: ${item.cycleCount}
    `).join("\n");

    const textBlob = new Blob(
      [plainText],
      { type: "text/plain" }
    );

    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": htmlBlob,
        "text/plain": textBlob,
      }),
    ]);

    // Open Outlook draft without a plain-text body
    const mailto =
      `mailto:${recipient}` +
      `?subject=${encodeURIComponent(subject)}`;

    window.location.href = mailto;

    alert(
      "Formatted Hardware Update copied!\n\n" +
      "When Outlook opens:\n" +
      "1. Click inside the email body.\n" +
      "2. Press Ctrl + V.\n\n" +
      "The formatted hardware table will be pasted."
    );

  } catch (error) {
    console.error("Email preparation failed:", error);

    alert(
      "Unable to copy the formatted email.\n\n" +
      "Clipboard access may be blocked by your browser."
    );
  }
}

  return (
    <div className="preview-page">
      <div className="preview-toolbar">
        <button
          className="preview-back"
          onClick={onBack}
        >
          ← Back to Selection
        </button>

        <div className="preview-actions">
          <button onClick={handlePrint}>
            Print
          </button>

          <button
            className="preview-email"
            onClick={prepareEmail}
          >
            Prepare Email
          </button>
        </div>
      </div>

      <div className="excel-document">
        <div className="document-heading">
          <h1>HARDWARE UPDATE</h1>
          <p>Hardware Control Update Form</p>
        </div>

        <div className="document-info">
          <span>
            Date: {new Date().toLocaleDateString()}
          </span>

          <span>
            Total Hardware: {records.length}
          </span>
        </div>

        {records.map((item, index) => (
          <div className="excel-section" key={item.id}>
            <div className="excel-section-title">
              HARDWARE {index + 1}
            </div>

            <div className="excel-grid">
              <div className="excel-category">
                HARDWARE
              </div>

              <div className="excel-fields">
                <div className="excel-row">
                  <label>Name</label>
                  <div className="excel-value">
                    {item.name}
                  </div>
                </div>

                <div className="excel-row">
                  <label>Barcode</label>
                  <div className="excel-value">
                    {item.barcode}
                  </div>
                </div>

                <div className="excel-row">
                  <label>Hardware Type</label>
                  <div className="excel-value">
                    {item.hardwareType}
                  </div>
                </div>

                <div className="excel-row">
                  <label>Location</label>
                  <div className="excel-value">
                    {item.location}
                  </div>
                </div>

                <div className="excel-row">
                  <label>Status</label>
                  <div className="excel-value">
                    {item.status}
                  </div>
                </div>
              </div>
            </div>

            <div className="excel-grid">
              <div className="excel-category transfer">
                TRANSFER TO
              </div>

              <div className="excel-fields">
                <div className="excel-row">
                  <label>Operator ID No.</label>

                  <input
                    value={item.operatorId}
                    onChange={(e) =>
                      updateField(
                        index,
                        "operatorId",
                        e.target.value
                      )
                    }
                    placeholder="Enter Operator ID"
                  />
                </div>

                <div className="excel-row">
                  <label>Location</label>

                  <input
                    value={item.transferLocation}
                    onChange={(e) =>
                      updateField(
                        index,
                        "transferLocation",
                        e.target.value
                      )
                    }
                    placeholder="Enter transfer location"
                  />
                </div>

                {socketSections.has(index) && (
                  <>
                    <div className="excel-row">
                      <label>Handler ID</label>

                      <input
                        value={item.handlerId}
                        onChange={(e) =>
                          updateField(
                            index,
                            "handlerId",
                            e.target.value
                          )
                        }
                        placeholder="Enter Handler ID"
                      />
                    </div>

                    <div className="excel-row">
                      <label>Cycle Count</label>

                      <input
                        value={item.cycleCount}
                        onChange={(e) =>
                          updateField(
                            index,
                            "cycleCount",
                            e.target.value
                          )
                        }
                        placeholder="Enter cycle count"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}