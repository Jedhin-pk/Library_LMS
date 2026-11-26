import React from "react";

const Settings: React.FC = () => (
  <div className="container-fluid">
    <h4 className="mb-3">Settings</h4>
    <div className="card shadow-sm"><div className="card-body">
      <h5>Application configuration</h5>
      <p className="mb-2">Database provider and connection are managed by the API configuration and are not editable from this page.</p>
      <p className="text-muted mb-0">Update the API's appsettings configuration and restart the API to apply database configuration changes. Secrets and connection details are not displayed here.</p>
    </div></div>
  </div>
);

export default Settings;
