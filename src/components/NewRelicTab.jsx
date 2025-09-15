import React, { useState } from "react";
import { ExternalLink, Monitor, Layout } from "lucide-react";

const NewRelicTab = () => {
  const [showIframe, setShowIframe] = useState(false);

  const nrUrl =
    "https://one.newrelic.com/nr1-core/browser-entity-preview/browser-application-preview/Njk0NTQxMnxCUk9XU0VSfEFQUExJQ0FUSU9OfDYwMTU4NDMwOA?account=6945412&duration=1800000&filters=%28domain%20IN%20%28%27BROWSER%27%2C%20%27BROWSER%27%29%20AND%20type%20IN%20%28%27APPLICATION%27%2C%20%27MICRO_FRONTEND%27%29%29&state=9c6425e3-8a48-9025-b13c-aff6d26fa497";

  return (
    <div className="p-6 bg-white rounded-2xl shadow-md border border-gray-200 flex flex-col space-y-4">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
        <Monitor className="w-5 h-5 text-indigo-600" />
        Browser Insights Dashboard
      </h2>

      <p className="text-gray-600 text-sm">
        You can view your New Relic Browser Application either in this dashboard
        (iframe) or open it directly in a new tab.
      </p>

      <div className="flex gap-3">
        {/* Open in iframe */}
        <button
          onClick={() => setShowIframe(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow transition"
        >
          <Layout className="w-4 h-4" />
          Open in Dashboard
        </button>

        {/* Open in new tab */}
        <a
          href={nrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow transition"
        >
          <ExternalLink className="w-4 h-4" />
          Open in New Tab
        </a>
      </div>

      {showIframe && (
        <div className="w-full h-[600px] border rounded-lg overflow-hidden mt-4">
          <iframe
            src={nrUrl}
            title="New Relic Browser Preview"
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin allow-popups"
          ></iframe>

          {/* Fallback message if iframe fails */}
          <div className="text-center text-sm text-gray-500 mt-2">
            ⚠️ If the dashboard does not load here, please{" "}
            <a
              href={nrUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 underline"
            >
              open it in a new tab
            </a>
            .
          </div>
        </div>
      )}
    </div>
  );
};

export default NewRelicTab;
